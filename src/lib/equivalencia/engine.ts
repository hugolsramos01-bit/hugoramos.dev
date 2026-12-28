import { TAX_RULES_2026, type TaxRulesConfig } from './taxRules2026';
import type {
  AnnualEquivalentResult,
  BenefitBreakdown,
  BreakEvenResult,
  CltBenefitsConfig,
  CommissionedConfig,
  InssBracketBreakdown,
  InssResult,
  IrrfResult,
  MonthlyEquivalentResult,
  PayslipResult,
  ScenarioRow,
  SimulatorState,
} from './types';

function clampNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const sign = value < 0 ? -1 : 1;
  return (sign * Math.round(Math.abs(value) * 100 + 1e-9)) / 100;
}

/**
 * INSS progressivo 2026 (Portaria Interministerial MPS/MF nº 13/2026).
 * Cada alíquota incide apenas sobre a parcela salarial dentro da faixa.
 */
export function calculateINSS(
  grossSalary: number,
  rules: TaxRulesConfig = TAX_RULES_2026,
): InssResult {
  const safeGross = clampNonNegative(grossSalary);
  const contributionBase = Math.min(safeGross, rules.inssCeiling);
  const reachedCeiling = safeGross > rules.inssCeiling;

  const brackets: InssBracketBreakdown[] = [];
  let prevLimit = 0;
  let totalRaw = 0;

  for (const bracket of rules.inssBrackets) {
    if (contributionBase <= prevLimit) break;
    const upper = Math.min(contributionBase, bracket.limit);
    const taxableBase = Math.max(0, upper - prevLimit);
    const amountRaw = taxableBase * bracket.rate;
    totalRaw += amountRaw;

    brackets.push({
      from: prevLimit,
      to: bracket.limit,
      rate: bracket.rate,
      taxableBase: roundCurrency(taxableBase),
      amount: roundCurrency(amountRaw),
    });

    prevLimit = bracket.limit;
  }

  const total = roundCurrency(totalRaw);
  const effectiveRate = safeGross > 0 ? total / safeGross : 0;

  return {
    grossSalary: roundCurrency(safeGross),
    contributionBase: roundCurrency(contributionBase),
    total,
    effectiveRate,
    reachedCeiling,
    brackets,
  };
}

export interface IrrfDeductionsOptions {
  inss?: number;
  dependents?: number;
  otherLegalDeductions?: number;
  rules?: TaxRulesConfig;
}

/**
 * IRRF mensal 2026 com escolha automática entre desconto simplificado
 * e deduções legais + redução da Lei nº 15.270/2025.
 *
 * ATENÇÃO: A redução da Lei nº 15.270/2025 incide com base no
 * rendimento tributável mensal bruto (antes das deduções da base).
 */
export function calculateIRRF(
  grossSalary: number,
  deductions: IrrfDeductionsOptions = {},
): IrrfResult {
  const rules = deductions.rules ?? TAX_RULES_2026;
  const safeGross = clampNonNegative(grossSalary);
  const inssDeduction =
    deductions.inss !== undefined
      ? clampNonNegative(deductions.inss)
      : calculateINSS(safeGross, rules).total;

  const safeDependents = Math.max(0, Math.floor(deductions.dependents ?? 0));
  const dependentsDeduction = roundCurrency(
    safeDependents * rules.irrfDependentDeduction,
  );
  const otherLegalDeductions = roundCurrency(
    clampNonNegative(deductions.otherLegalDeductions ?? 0),
  );

  const legalDeductionsTotal = roundCurrency(
    inssDeduction + dependentsDeduction + otherLegalDeductions,
  );
  const simplifiedDiscount = rules.irrfSimplifiedDiscount;

  const useLegal = legalDeductionsTotal >= simplifiedDiscount;
  const usedMethod: 'simplified' | 'legal' = useLegal ? 'legal' : 'simplified';
  const appliedDeduction = useLegal ? legalDeductionsTotal : simplifiedDiscount;

  const taxableBase = roundCurrency(Math.max(0, safeGross - appliedDeduction));

  let bracket = rules.irrfBrackets[rules.irrfBrackets.length - 1];
  for (const candidate of rules.irrfBrackets) {
    if (taxableBase <= candidate.limit) {
      bracket = candidate;
      break;
    }
  }

  const irrfBeforeReduction = roundCurrency(
    Math.max(0, taxableBase * bracket.rate - bracket.deduction),
  );

  const law = rules.irrfLaw15270;
  let law15270Band: 'full' | 'partial' | 'none' = 'none';
  let law15270Raw = 0;

  if (safeGross <= law.fullReductionLimit) {
    law15270Band = 'full';
    law15270Raw = Math.min(irrfBeforeReduction, law.maxFullReduction);
  } else if (safeGross <= law.partialReductionUpperLimit) {
    law15270Band = 'partial';
    const formulaReduction = Math.max(
      0,
      law.partialBase - law.partialSlope * safeGross,
    );
    law15270Raw = Math.min(irrfBeforeReduction, formulaReduction);
  }

  const law15270Reduction = roundCurrency(law15270Raw);
  const irrfFinal = roundCurrency(
    Math.max(0, irrfBeforeReduction - law15270Reduction),
  );
  const effectiveRate = safeGross > 0 ? irrfFinal / safeGross : 0;

  return {
    grossSalary: roundCurrency(safeGross),
    inssDeduction: roundCurrency(inssDeduction),
    dependentsDeduction,
    otherLegalDeductions,
    legalDeductionsTotal,
    simplifiedDiscount,
    usedMethod,
    appliedDeduction: roundCurrency(appliedDeduction),
    taxableBase,
    bracketRate: bracket.rate,
    parcelaADeduzir: bracket.deduction,
    irrfBeforeReduction,
    law15270Reduction,
    law15270Band,
    irrfFinal,
    effectiveRate,
  };
}

/**
 * FGTS mensal / sobre base de incidência (8% do salário bruto).
 * Nunca é descontado do trabalhador — é depósito do empregador.
 */
export function calculateFGTS(
  grossSalary: number,
  rules: TaxRulesConfig = TAX_RULES_2026,
): number {
  return roundCurrency(clampNonNegative(grossSalary) * rules.fgtsRate);
}

export interface GrossToNetOptions {
  irrfDependents?: number;
  otherLegalDeductions?: number;
  additionalPayrollDiscounts?: number;
  medicalCopay?: number;
  applyAdditionalDiscountsToNet?: boolean;
  rules?: TaxRulesConfig;
}

/**
 * Converte salário bruto CLT em demonstrativo completo de contracheque líquido.
 */
export function grossToNet(
  grossSalary: number,
  options: GrossToNetOptions = {},
): PayslipResult {
  const rules = options.rules ?? TAX_RULES_2026;
  const safeGross = roundCurrency(clampNonNegative(grossSalary));
  const inss = calculateINSS(safeGross, rules);
  const irrf = calculateIRRF(safeGross, {
    inss: inss.total,
    dependents: options.irrfDependents ?? 0,
    otherLegalDeductions: options.otherLegalDeductions ?? 0,
    rules,
  });

  const otherDiscounts = roundCurrency(
    clampNonNegative(options.additionalPayrollDiscounts ?? 0),
  );
  const medicalCopay = roundCurrency(clampNonNegative(options.medicalCopay ?? 0));
  const applyExtra = options.applyAdditionalDiscountsToNet ?? false;
  const otherDiscountsAppliedToNet = applyExtra
    ? roundCurrency(otherDiscounts + medicalCopay)
    : 0;

  const totalDiscounts = roundCurrency(
    inss.total + irrf.irrfFinal + otherDiscountsAppliedToNet,
  );
  const netSalary = roundCurrency(Math.max(0, safeGross - totalDiscounts));
  const effectiveTaxRate =
    safeGross > 0 ? (inss.total + irrf.irrfFinal) / safeGross : 0;
  const fgtsMonthly = calculateFGTS(safeGross, rules);

  return {
    grossSalary: safeGross,
    inss,
    irrf,
    otherDiscounts,
    otherDiscountsAppliedToNet,
    medicalCopay,
    totalDiscounts,
    netSalary,
    effectiveTaxRate,
    fgtsMonthly,
  };
}

/**
 * Converte salário líquido desejado em salário bruto CLT via busca binária
 * com precisão monetária de R$ 0,01.
 *
 * Nunca desconta INSS ou IRRF duas vezes.
 */
export function netToGross(
  targetNetSalary: number,
  options: GrossToNetOptions = {},
): number {
  const safeTarget = roundCurrency(clampNonNegative(targetNetSalary));
  if (safeTarget === 0) return 0;

  const taxOnlyOptions: GrossToNetOptions = {
    ...options,
    applyAdditionalDiscountsToNet: false,
  };

  let low = safeTarget;
  let high = Math.max(safeTarget * 1.65, safeTarget + 2000);

  while (grossToNet(high, taxOnlyOptions).netSalary < safeTarget) {
    high *= 1.5;
    if (high > 1_000_000) break;
  }

  // Busca binária até convergência inferior a meio centavo
  for (let i = 0; i < 64; i++) {
    const mid = (low + high) / 2;
    const net = grossToNet(mid, taxOnlyOptions).netSalary;
    if (Math.abs(net - safeTarget) < 0.005 || high - low < 0.005) {
      break;
    }
    if (net < safeTarget) {
      low = mid;
    } else {
      high = mid;
    }
  }

  // Ajuste fino para garantir o menor valor em centavos que atinge o líquido alvo
  const candidate = roundCurrency((low + high) / 2);
  let best = candidate;
  let bestDiff = Math.abs(
    grossToNet(candidate, taxOnlyOptions).netSalary - safeTarget,
  );

  for (let step = -3; step <= 3; step++) {
    const testGross = roundCurrency(Math.max(0, candidate + step * 0.01));
    const diff = Math.abs(
      grossToNet(testGross, taxOnlyOptions).netSalary - safeTarget,
    );
    if (
      diff < bestDiff ||
      (diff === bestDiff && testGross < best)
    ) {
      best = testGross;
      bestDiff = diff;
    }
  }

  return best;
}

export function calculateBenefitsBreakdown(
  clt: CltBenefitsConfig,
  grossSalary: number,
  rules: TaxRulesConfig = TAX_RULES_2026,
): BenefitBreakdown {
  const mealAllowance = clt.mealAllowance.enabled
    ? roundCurrency(clampNonNegative(clt.mealAllowance.amount))
    : 0;
  const healthAllowance = clt.healthAllowance.enabled
    ? roundCurrency(clampNonNegative(clt.healthAllowance.amount))
    : 0;
  const daycareAllowance = clt.daycareAllowance.enabled
    ? roundCurrency(
        clampNonNegative(clt.daycareAllowance.amount) *
          Math.max(0, Math.floor(clt.daycareDependents)),
      )
    : 0;
  // Lentes de óculos são semestrais -> equivalente mensal = valor / 6
  const glassesAllowance = clt.glassesAllowance.enabled
    ? roundCurrency(clampNonNegative(clt.glassesAllowance.amount) / 6)
    : 0;
  const transportAllowance = clt.transportAllowance.enabled
    ? roundCurrency(clampNonNegative(clt.transportAllowance.amount))
    : 0;
  const homeOfficeAllowance = clt.homeOfficeAllowance.enabled
    ? roundCurrency(clampNonNegative(clt.homeOfficeAllowance.amount))
    : 0;
  const internetAllowance = clt.internetAllowance.enabled
    ? roundCurrency(clampNonNegative(clt.internetAllowance.amount))
    : 0;
  const educationAllowance = clt.educationAllowance.enabled
    ? roundCurrency(clampNonNegative(clt.educationAllowance.amount))
    : 0;
  const otherMonthlyCash = clt.otherMonthlyCash.enabled
    ? roundCurrency(clampNonNegative(clt.otherMonthlyCash.amount))
    : 0;

  const fgts = clt.fgts.enabled ? calculateFGTS(grossSalary, rules) : 0;

  const cashBenefits = roundCurrency(
    homeOfficeAllowance + internetAllowance + otherMonthlyCash,
  );
  const restrictedBenefits = mealAllowance;
  const estimatedSavings = roundCurrency(
    healthAllowance +
      daycareAllowance +
      glassesAllowance +
      transportAllowance +
      educationAllowance,
  );

  const medicalCopay = roundCurrency(clampNonNegative(clt.medicalCopay));
  const otherDiscountsPending = clt.additionalDiscountsIncludedInNet
    ? 0
    : roundCurrency(clampNonNegative(clt.additionalPayrollDiscounts));

  const totalWithoutFgts = roundCurrency(
    cashBenefits + restrictedBenefits + estimatedSavings - medicalCopay,
  );
  const totalWithFgts = roundCurrency(totalWithoutFgts + fgts);

  return {
    cashBenefits,
    restrictedBenefits,
    estimatedSavings,
    fgts,
    totalWithoutFgts,
    totalWithFgts,
    mealAllowance,
    healthAllowance,
    daycareAllowance,
    glassesAllowance,
    transportAllowance,
    homeOfficeAllowance,
    internetAllowance,
    educationAllowance,
    otherMonthlyCash,
    medicalCopay,
    otherDiscountsPending,
  };
}

export function getCommissionedMonthlyTotal(commissioned: CommissionedConfig): {
  netSalary: number;
  mealAllowance: number;
  healthAllowance: number;
  otherBenefits: number;
  totalBenefits: number;
  equivalenciaTotal: number;
} {
  const netSalary = roundCurrency(clampNonNegative(commissioned.netSalary));
  const mealAllowance = roundCurrency(clampNonNegative(commissioned.mealAllowance));
  const healthAllowance = roundCurrency(
    clampNonNegative(commissioned.healthAllowance),
  );
  const otherBenefits = roundCurrency(clampNonNegative(commissioned.otherBenefits));
  const totalBenefits = roundCurrency(
    mealAllowance + healthAllowance + otherBenefits,
  );
  return {
    netSalary,
    mealAllowance,
    healthAllowance,
    otherBenefits,
    totalBenefits,
    equivalenciaTotal: roundCurrency(netSalary + totalBenefits),
  };
}

export function calculateMonthlyEquivalent(
  state: SimulatorState,
  override?: { salaryMode?: 'net' | 'gross'; salaryValue?: number },
  rules: TaxRulesConfig = TAX_RULES_2026,
): MonthlyEquivalentResult {
  const mode = override?.salaryMode ?? state.salaryMode;
  const inputVal = clampNonNegative(override?.salaryValue ?? state.salaryValue);

  const grossOptions: GrossToNetOptions = {
    irrfDependents: state.clt.irrfDependents,
    otherLegalDeductions: state.clt.otherLegalDeductions,
    additionalPayrollDiscounts: state.clt.additionalPayrollDiscounts,
    medicalCopay: state.clt.medicalCopay,
    applyAdditionalDiscountsToNet: false,
    rules,
  };

  const grossSalary =
    mode === 'gross' ? roundCurrency(inputVal) : netToGross(inputVal, grossOptions);

  const payslip = grossToNet(grossSalary, grossOptions);
  const benefits = calculateBenefitsBreakdown(state.clt, payslip.grossSalary, rules);

  // Líquido de referência: se usuário digitou no modo líquido, usa exatamente
  // o informado (para evitar oscilação de 1 centavo do arredondamento inverso).
  const effectiveNet =
    mode === 'net' ? roundCurrency(inputVal) : payslip.netSalary;

  const dinheiroDisponivel = roundCurrency(
    Math.max(
      0,
      effectiveNet +
        benefits.cashBenefits -
        benefits.otherDiscountsPending -
        benefits.medicalCopay,
    ),
  );
  const poderCompraAmpliado = roundCurrency(
    Math.max(
      0,
      dinheiroDisponivel +
        benefits.restrictedBenefits +
        benefits.estimatedSavings,
    ),
  );
  const equivalenciaTotal = roundCurrency(poderCompraAmpliado + benefits.fgts);

  const commissioned = getCommissionedMonthlyTotal(state.commissioned);
  const commTotal = commissioned.equivalenciaTotal;

  const diffTotal = roundCurrency(equivalenciaTotal - commTotal);
  const diffTotalPercent =
    commTotal > 0 ? roundCurrency((equivalenciaTotal / commTotal - 1) * 100) : 0;

  const diffWithoutFgts = roundCurrency(poderCompraAmpliado - commTotal);
  const diffWithoutFgtsPercent =
    commTotal > 0 ? roundCurrency((poderCompraAmpliado / commTotal - 1) * 100) : 0;

  const diffCashOnly = roundCurrency(dinheiroDisponivel - commTotal);

  const winner: 'clt' | 'commissioned' | 'tie' =
    Math.abs(diffTotal) < 0.01
      ? 'tie'
      : diffTotal > 0
        ? 'clt'
        : 'commissioned';

  return {
    payslip: {
      ...payslip,
      netSalary: effectiveNet,
    },
    benefits,
    clt: {
      dinheiroDisponivel,
      poderCompraAmpliado,
      equivalenciaTotal,
    },
    commissioned,
    diffTotal,
    diffTotalPercent,
    diffWithoutFgts,
    diffWithoutFgtsPercent,
    diffCashOnly,
    winner,
  };
}

/**
 * Calcula a comparação anual como projeção dos recebimentos líquidos em folha.
 * - 12 salários regulares
 * - 13º salário com tributação exclusiva/separada (não somado ao mês regular)
 * - Adicional de férias (apenas o adicional, sem duplicar o salário de férias)
 * - FGTS sobre 12 salários + 13º + adicional de férias
 * - Multa rescisória de 40%, aviso-prévio e seguro-desemprego NÃO entram
 */
export function calculateAnnualEquivalent(
  state: SimulatorState,
  override?: { salaryMode?: 'net' | 'gross'; salaryValue?: number },
  rules: TaxRulesConfig = TAX_RULES_2026,
): AnnualEquivalentResult {
  const monthly = calculateMonthlyEquivalent(state, override, rules);
  const gross = monthly.payslip.grossSalary;

  const taxOpts: GrossToNetOptions = {
    irrfDependents: state.clt.irrfDependents,
    otherLegalDeductions: state.clt.otherLegalDeductions,
    applyAdditionalDiscountsToNet: false,
    rules,
  };

  // 12 salários regulares (líquido mensal considerando descontos pendentes)
  const regularSalariesNet = roundCurrency(
    Math.max(
      0,
      monthly.payslip.netSalary -
        monthly.benefits.otherDiscountsPending -
        monthly.benefits.medicalCopay,
    ) * 12,
  );

  // 13º salário — tributação exclusiva separada
  const thirteenthGross = state.clt.hasThirteenth ? gross : 0;
  const thirteenthNet = state.clt.hasThirteenth
    ? grossToNet(thirteenthGross, taxOpts).netSalary
    : 0;

  // Adicional de férias (CCT TI PE: 40% inicial) — não duplica o salário regular!
  // Incide INSS e IRRF sobre o terço/adicional? Em folha, o adicional de férias integra
  // a remuneração de férias; aqui estimamos a parcela líquida marginal sobre o adicional
  // aplicando a alíquota efetiva marginal sem duplicar o salário mensal regular.
  const vacationRate = clampNonNegative(state.clt.vacationBonusPercent) / 100;
  const vacationBonusGross = roundCurrency(gross * vacationRate);
  let vacationBonusNet = 0;
  if (vacationBonusGross > 0) {
    const withVacation = grossToNet(gross + vacationBonusGross, taxOpts).netSalary;
    const withoutVacation = grossToNet(gross, taxOpts).netSalary;
    vacationBonusNet = roundCurrency(Math.max(0, withVacation - withoutVacation));
  }

  const totalNetPayroll = roundCurrency(
    regularSalariesNet + thirteenthNet + vacationBonusNet,
  );

  const benefitMonths = Math.min(
    12,
    Math.max(0, Math.round(state.clt.benefitsMonthsPerYear)),
  );
  const monthlyBenefitsRecurring = roundCurrency(
    monthly.benefits.cashBenefits +
      monthly.benefits.restrictedBenefits +
      monthly.benefits.estimatedSavings,
  );
  const annualBenefits = roundCurrency(monthlyBenefitsRecurring * benefitMonths);
  const annualPlrAndBonuses = roundCurrency(
    clampNonNegative(state.clt.annualPlrNet) +
      clampNonNegative(state.clt.annualBonusNet),
  );

  // FGTS anual: 8% sobre 12 salários + 13º + adicional de férias
  const annualFgtsBase = gross * 12 + thirteenthGross + vacationBonusGross;
  const annualFgts = state.clt.fgts.enabled
    ? calculateFGTS(annualFgtsBase, rules)
    : 0;

  const cltTotalEconomic = roundCurrency(
    totalNetPayroll + annualBenefits + annualPlrAndBonuses + annualFgts,
  );
  const cltMonthlyAvg = roundCurrency(cltTotalEconomic / 12);
  const cltMonthlyAvgWithoutFgts = roundCurrency(
    (totalNetPayroll + annualBenefits + annualPlrAndBonuses) / 12,
  );

  // Comissionado
  const commMonthlyNet = monthly.commissioned.netSalary;
  const commRegularNet = roundCurrency(commMonthlyNet * 12);

  const commHasOverride13 = state.commissioned.thirteenthNetOverride !== null;
  const commThirteenthNet = state.commissioned.hasThirteenth
    ? commHasOverride13
      ? roundCurrency(clampNonNegative(state.commissioned.thirteenthNetOverride ?? 0))
      : commMonthlyNet
    : 0;

  const commHasOverrideVac = state.commissioned.vacationBonusNetOverride !== null;
  const commVacRate = clampNonNegative(state.commissioned.vacationBonusPercent) / 100;
  const commVacationBonusNet = commHasOverrideVac
    ? roundCurrency(
        clampNonNegative(state.commissioned.vacationBonusNetOverride ?? 0),
      )
    : roundCurrency(commMonthlyNet * commVacRate);

  const commTotalNetPayroll = roundCurrency(
    commRegularNet + commThirteenthNet + commVacationBonusNet,
  );
  const commAnnualBenefits = roundCurrency(
    monthly.commissioned.totalBenefits * 12,
  );
  const commTotalEconomic = roundCurrency(
    commTotalNetPayroll + commAnnualBenefits,
  );
  const commMonthlyAvg = roundCurrency(commTotalEconomic / 12);

  const diffAnnual = roundCurrency(cltTotalEconomic - commTotalEconomic);
  const diffAnnualPercent =
    commTotalEconomic > 0
      ? roundCurrency((cltTotalEconomic / commTotalEconomic - 1) * 100)
      : 0;
  const diffMonthlyAverage = roundCurrency(cltMonthlyAvg - commMonthlyAvg);

  const winner: 'clt' | 'commissioned' | 'tie' =
    Math.abs(diffAnnual) < 0.01
      ? 'tie'
      : diffAnnual > 0
        ? 'clt'
        : 'commissioned';

  return {
    clt: {
      regularSalariesNet,
      thirteenthGross,
      thirteenthNet,
      vacationBonusGross,
      vacationBonusNet,
      totalNetPayroll,
      annualBenefits,
      annualPlrAndBonuses,
      annualFgts,
      totalEconomic: cltTotalEconomic,
      monthlyAverageEconomic: cltMonthlyAvg,
      monthlyAverageWithoutFgts: cltMonthlyAvgWithoutFgts,
    },
    commissioned: {
      regularSalariesNet: commRegularNet,
      thirteenthNet: commThirteenthNet,
      vacationBonusNet: commVacationBonusNet,
      totalNetPayroll: commTotalNetPayroll,
      annualBenefits: commAnnualBenefits,
      totalEconomic: commTotalEconomic,
      monthlyAverageEconomic: commMonthlyAvg,
      isEstimate:
        (state.commissioned.hasThirteenth && !commHasOverride13) ||
        !commHasOverrideVac,
    },
    diffAnnual,
    diffAnnualPercent,
    diffMonthlyAverage,
    winner,
  };
}

/**
 * Busca binária genérica para encontrar o menor salário líquido de TI
 * que iguala uma meta econômica.
 */
function findBreakEvenNet(
  target: number,
  evaluate: (candidateNet: number) => number,
): number {
  if (target <= 0) return 0;
  if (evaluate(0) >= target) return 0;

  let low = 0;
  let high = Math.max(target, 5000);

  while (evaluate(high) < target) {
    high *= 1.5;
    if (high > 1_000_000) break;
  }

  for (let i = 0; i < 64; i++) {
    const mid = (low + high) / 2;
    if (high - low < 0.005) break;
    if (evaluate(mid) < target) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return roundCurrency((low + high) / 2);
}

/**
 * Calcula os pontos de equilíbrio via busca binária (sem valores hardcoded):
 * - Total (com FGTS quando habilitado e todos os benefícios ativos)
 * - Sem FGTS
 * - Somente salário líquido + VA/VR
 * - Base anual (média econômica anualizada)
 */
export function calculateBreakEven(
  state: SimulatorState,
  rules: TaxRulesConfig = TAX_RULES_2026,
): BreakEvenResult {
  const commMonthlyTarget = getCommissionedMonthlyTotal(
    state.commissioned,
  ).equivalenciaTotal;

  const grossOpts: GrossToNetOptions = {
    irrfDependents: state.clt.irrfDependents,
    otherLegalDeductions: state.clt.otherLegalDeductions,
    applyAdditionalDiscountsToNet: false,
    rules,
  };

  // 1. Total com configurações atuais (inclui FGTS se habilitado)
  const netNeededTotal = findBreakEvenNet(
    commMonthlyTarget,
    (candidateNet) =>
      calculateMonthlyEquivalent(
        state,
        { salaryMode: 'net', salaryValue: candidateNet },
        rules,
      ).clt.equivalenciaTotal,
  );
  const grossNeededTotal = netToGross(netNeededTotal, grossOpts);

  // 2. Sem FGTS (mantém todos os outros benefícios ativos)
  const stateNoFgts: SimulatorState = {
    ...state,
    clt: { ...state.clt, fgts: { enabled: false } },
  };
  const netNeededWithoutFgts = findBreakEvenNet(
    commMonthlyTarget,
    (candidateNet) =>
      calculateMonthlyEquivalent(
        stateNoFgts,
        { salaryMode: 'net', salaryValue: candidateNet },
        rules,
      ).clt.poderCompraAmpliado,
  );
  const grossNeededWithoutFgts = netToGross(netNeededWithoutFgts, grossOpts);

  // 3. Apenas salário + VA/VR (sem FGTS e sem outros benefícios)
  const mealOnly = state.clt.mealAllowance.enabled
    ? roundCurrency(clampNonNegative(state.clt.mealAllowance.amount))
    : 0;
  const netNeededSalaryAndMealOnly = roundCurrency(
    Math.max(0, commMonthlyTarget - mealOnly),
  );
  const grossNeededSalaryAndMealOnly = netToGross(
    netNeededSalaryAndMealOnly,
    grossOpts,
  );

  // 4. Anual (considera 13º, férias, PLR, bônus e FGTS)
  const commAnnualTarget = calculateAnnualEquivalent(state, undefined, rules)
    .commissioned.totalEconomic;
  const annualNetNeeded = findBreakEvenNet(
    commAnnualTarget,
    (candidateNet) =>
      calculateAnnualEquivalent(
        state,
        { salaryMode: 'net', salaryValue: candidateNet },
        rules,
      ).clt.totalEconomic,
  );
  const annualGrossNeeded = netToGross(annualNetNeeded, grossOpts);

  return {
    netNeededTotal,
    grossNeededTotal,
    netNeededWithoutFgts,
    grossNeededWithoutFgts,
    netNeededSalaryAndMealOnly,
    grossNeededSalaryAndMealOnly,
    annualNetNeeded,
    annualGrossNeeded,
  };
}

export function buildScenarioRows(
  state: SimulatorState,
  netValues: readonly number[],
  rules: TaxRulesConfig = TAX_RULES_2026,
): ScenarioRow[] {
  return netValues.map((targetNet) => {
    const res = calculateMonthlyEquivalent(
      state,
      { salaryMode: 'net', salaryValue: targetNet },
      rules,
    );
    return {
      targetNet,
      grossSalary: res.payslip.grossSalary,
      inss: res.payslip.inss.total,
      irrf: res.payslip.irrf.irrfFinal,
      benefits: res.benefits.totalWithoutFgts,
      fgts: res.benefits.fgts,
      equivalentTotal: res.clt.equivalenciaTotal,
      diffMonthly: res.diffTotal,
      diffPercent: res.diffTotalPercent,
    };
  });
}

export function calculateNetForMultiplier(
  state: SimulatorState,
  multiplier: number,
  rules: TaxRulesConfig = TAX_RULES_2026,
): { netNeeded: number; grossNeeded: number } {
  const commMonthlyTarget =
    getCommissionedMonthlyTotal(state.commissioned).equivalenciaTotal * multiplier;
  const netNeeded = findBreakEvenNet(
    commMonthlyTarget,
    (candidateNet) =>
      calculateMonthlyEquivalent(
        state,
        { salaryMode: 'net', salaryValue: candidateNet },
        rules,
      ).clt.equivalenciaTotal,
  );
  const grossNeeded = netToGross(netNeeded, {
    irrfDependents: state.clt.irrfDependents,
    otherLegalDeductions: state.clt.otherLegalDeductions,
    applyAdditionalDiscountsToNet: false,
    rules,
  });
  return { netNeeded, grossNeeded };
}

export function buildContextualInsights(
  monthly: MonthlyEquivalentResult,
  annual: AnnualEquivalentResult,
  breakEven: BreakEvenResult,
  formatBRL: (v: number) => string,
  periodView: 'monthly' | 'annual' = 'monthly',
): string[] {
  const insights: string[] = [];

  if (periodView === 'annual') {
    if (annual.winner === 'clt') {
      insights.push(
        `No acumulado anual, TI supera o comissionado em ${formatBRL(annual.diffAnnual)} (${annual.diffAnnualPercent.toFixed(1).replace('.', ',')}%).`,
      );
    } else if (annual.winner === 'commissioned') {
      insights.push(
        `No acumulado anual, o comissionado fica ${formatBRL(Math.abs(annual.diffAnnual))} à frente. Empate anual em ${formatBRL(breakEven.annualNetNeeded)} líq./mês.`,
      );
    } else {
      insights.push(
        'Na projeção anual, esse salário está exatamente no ponto de equilíbrio econômico.',
      );
    }

    insights.push(
      `O FGTS anual estimado soma ${formatBRL(annual.clt.annualFgts)} (sem incluir multa rescisória de 40%).`,
    );
    insights.push(
      `Folha líquida anual em TI (12 salários + 13º + férias): ${formatBRL(annual.clt.totalNetPayroll)}.`,
    );
    const totalAnnualNonSalary =
      annual.clt.annualBenefits + annual.clt.annualPlrAndBonuses + annual.clt.annualFgts;
    const share =
      annual.clt.totalEconomic > 0
        ? (totalAnnualNonSalary / annual.clt.totalEconomic) * 100
        : 0;
    insights.push(
      `Benefícios, PLR e FGTS compõem ${share.toFixed(1).replace('.', ',')}% da remuneração anual em TI.`,
    );
    return insights;
  }

  // Modo mensal (exatamente 4 cards — sem órfão no grid 2x2)
  if (monthly.winner === 'clt') {
    insights.push(
      `No pacote mensal total, TI supera o comissionado em ${formatBRL(monthly.diffTotal)} (${monthly.diffTotalPercent.toFixed(1).replace('.', ',')}%).`,
    );
  } else if (monthly.winner === 'commissioned') {
    insights.push(
      `Você precisa de ${formatBRL(breakEven.netNeededTotal)} líq. (${formatBRL(breakEven.grossNeededTotal)} bruto) para empatar com os benefícios ativos.`,
    );
  } else {
    insights.push(
      'No comparativo mensal, esse salário está exatamente no ponto de equilíbrio econômico.',
    );
  }

  if (monthly.benefits.fgts > 0) {
    insights.push(
      `FGTS de ${formatBRL(monthly.benefits.fgts)}/mês entra como patrimônio (não disponível na conta). Sem ele: ${formatBRL(monthly.clt.poderCompraAmpliado)}.`,
    );
  } else {
    insights.push(
      `Com o FGTS desativado, a equivalência reflete apenas dinheiro disponível e benefícios de uso/economia (${formatBRL(monthly.clt.poderCompraAmpliado)}).`,
    );
  }

  const benefitShare =
    monthly.clt.equivalenciaTotal > 0
      ? (monthly.benefits.totalWithFgts / monthly.clt.equivalenciaTotal) * 100
      : 0;
  insights.push(
    `Benefícios${monthly.benefits.fgts > 0 ? ' e FGTS' : ''} representam ${benefitShare.toFixed(1).replace('.', ',')}% da remuneração econômica mensal em TI.`,
  );

  const annualSign = annual.diffAnnual >= 0 ? 'a mais' : 'a menos';
  insights.push(
    `Na projeção anual (13º, adicional de férias e benefícios), TI gera ${formatBRL(Math.abs(annual.diffAnnual))} ${annualSign}.`,
  );

  return insights;
}
