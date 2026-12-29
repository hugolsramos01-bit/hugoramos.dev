export type SalaryMode = 'net' | 'gross';
export type CalcDirection = 'clt_to_comm' | 'comm_to_clt';
export type PeriodView = 'monthly' | 'annual';
export type ComparisonBasis = 'cash' | 'expanded' | 'total';
export type ThemeMode = 'light' | 'dark';

export interface BenefitToggle {
  enabled: boolean;
  amount: number;
}

export interface CommissionedConfig {
  salaryMode?: SalaryMode;
  grossSalary?: number;
  netSalary: number;
  mealAllowance: number;
  healthAllowance: number;
  otherBenefits: number;
  hasThirteenth: boolean;
  thirteenthNetOverride: number | null;
  vacationBonusPercent: number;
  vacationBonusNetOverride: number | null;
}

export interface CltBenefitsConfig {
  mealAllowance: BenefitToggle; // VA/VR (restrito)
  healthAllowance: BenefitToggle; // Auxílio-saúde (economia estimada / subsídio)
  fgts: { enabled: boolean }; // Patrimônio acumulado (8% bruto)
  daycareAllowance: BenefitToggle; // Por dependente elegível
  daycareDependents: number;
  glassesAllowance: BenefitToggle; // Por semestre (diluído mensalmente)
  transportAllowance: BenefitToggle; // Economia estimada
  homeOfficeAllowance: BenefitToggle; // Pago em dinheiro
  internetAllowance: BenefitToggle; // Pago em dinheiro
  educationAllowance: BenefitToggle; // Economia estimada
  otherMonthlyCash: BenefitToggle; // Outros benefícios mensais em dinheiro
  annualPlrNet: number; // PLR líquida anual
  annualBonusNet: number; // Bonificações líquidas anuais
  medicalCopay: number; // Coparticipação médica mensal
  additionalPayrollDiscounts: number; // Outros descontos em folha
  additionalDiscountsIncludedInNet: boolean; // Se true, não desconta novamente
  irrfDependents: number; // Dependentes para dedução legal do IRRF
  otherLegalDeductions: number; // Pensão/previdência privada etc.
  hasThirteenth: boolean;
  vacationBonusPercent: number; // Ex: 40% conforme CCT TI PE
  benefitsMonthsPerYear: number; // Meses de concessão de VA/VR etc. (normalmente 12)
}

export interface SimulatorState {
  calcDirection: CalcDirection;
  salaryMode: SalaryMode;
  salaryValue: number; // Líquido ou bruto dependendo de salaryMode
  periodView: PeriodView;
  comparisonBasis: ComparisonBasis;
  compareEnabled: boolean;
  commissioned: CommissionedConfig;
  clt: CltBenefitsConfig;
}

export interface InssBracketBreakdown {
  from: number;
  to: number;
  rate: number;
  taxableBase: number;
  amount: number;
}

export interface InssResult {
  grossSalary: number;
  contributionBase: number;
  total: number;
  effectiveRate: number;
  reachedCeiling: boolean;
  brackets: InssBracketBreakdown[];
}

export interface IrrfResult {
  grossSalary: number;
  inssDeduction: number;
  dependentsDeduction: number;
  otherLegalDeductions: number;
  legalDeductionsTotal: number;
  simplifiedDiscount: number;
  usedMethod: 'simplified' | 'legal';
  appliedDeduction: number;
  taxableBase: number;
  bracketRate: number;
  parcelaADeduzir: number;
  irrfBeforeReduction: number;
  law15270Reduction: number;
  law15270Band: 'full' | 'partial' | 'none';
  irrfFinal: number;
  effectiveRate: number;
}

export interface PayslipResult {
  grossSalary: number;
  inss: InssResult;
  irrf: IrrfResult;
  otherDiscounts: number;
  otherDiscountsAppliedToNet: number;
  medicalCopay: number;
  totalDiscounts: number;
  netSalary: number; // Líquido em folha (sem benefícios externos)
  effectiveTaxRate: number; // (INSS + IRRF) / bruto
  fgtsMonthly: number; // Depósito empregador (não é desconto)
}

export interface BenefitBreakdown {
  cashBenefits: number; // Dinheiro pago diretamente (home office, internet, outros)
  restrictedBenefits: number; // VA/VR
  estimatedSavings: number; // Saúde, creche, óculos, VT, educação
  fgts: number; // Patrimônio acumulado
  totalWithoutFgts: number;
  totalWithFgts: number;
  // Itens detalhados
  mealAllowance: number;
  healthAllowance: number;
  daycareAllowance: number;
  glassesAllowance: number;
  transportAllowance: number;
  homeOfficeAllowance: number;
  internetAllowance: number;
  educationAllowance: number;
  otherMonthlyCash: number;
  medicalCopay: number;
  otherDiscountsPending: number; // Descontos adicionais ainda não incluídos no líquido informado
}

export interface MonthlyEquivalentResult {
  payslip: PayslipResult;
  benefits: BenefitBreakdown;
  clt: {
    dinheiroDisponivel: number;
    poderCompraAmpliado: number;
    equivalenciaTotal: number;
  };
  commissioned: {
    netSalary: number;
    mealAllowance: number;
    healthAllowance: number;
    otherBenefits: number;
    totalBenefits: number;
    equivalenciaTotal: number;
  };
  diffTotal: number;
  diffTotalPercent: number;
  diffWithoutFgts: number;
  diffWithoutFgtsPercent: number;
  diffCashOnly: number;
  winner: 'clt' | 'commissioned' | 'tie';
}

export interface AnnualEquivalentResult {
  clt: {
    regularSalariesNet: number;
    thirteenthGross: number;
    thirteenthNet: number;
    vacationBonusGross: number;
    vacationBonusNet: number;
    totalNetPayroll: number;
    annualBenefits: number;
    annualPlrAndBonuses: number;
    annualFgts: number;
    totalEconomic: number;
    monthlyAverageEconomic: number;
    monthlyAverageWithoutFgts: number;
  };
  commissioned: {
    regularSalariesNet: number;
    thirteenthNet: number;
    vacationBonusNet: number;
    totalNetPayroll: number;
    annualBenefits: number;
    totalEconomic: number;
    monthlyAverageEconomic: number;
    isEstimate: boolean;
  };
  diffAnnual: number;
  diffAnnualPercent: number;
  diffMonthlyAverage: number;
  winner: 'clt' | 'commissioned' | 'tie';
}

export interface BreakEvenResult {
  netNeededTotal: number;
  grossNeededTotal: number;
  netNeededWithoutFgts: number;
  grossNeededWithoutFgts: number;
  netNeededSalaryAndMealOnly: number;
  grossNeededSalaryAndMealOnly: number;
  annualNetNeeded: number;
  annualGrossNeeded: number;
}

export interface ScenarioRow {
  targetNet: number;
  grossSalary: number;
  inss: number;
  irrf: number;
  benefits: number;
  fgts: number;
  equivalentTotal: number;
  diffMonthly: number;
  diffPercent: number;
}

export const DEFAULT_STATE: SimulatorState = {
  calcDirection: 'clt_to_comm',
  salaryMode: 'net',
  salaryValue: 5350,
  periodView: 'monthly',
  comparisonBasis: 'total',
  compareEnabled: false,
  commissioned: {
    salaryMode: 'gross',
    grossSalary: 6753,
    netSalary: 5342.62,
    mealAllowance: 0,
    healthAllowance: 0,
    otherBenefits: 0,
    hasThirteenth: true,
    thirteenthNetOverride: null,
    vacationBonusPercent: 33.33,
    vacationBonusNetOverride: null,
  },
  clt: {
    mealAllowance: { enabled: true, amount: 924 },
    healthAllowance: { enabled: true, amount: 259 },
    fgts: { enabled: true },
    daycareAllowance: { enabled: false, amount: 378 },
    daycareDependents: 1,
    glassesAllowance: { enabled: false, amount: 236 },
    transportAllowance: { enabled: false, amount: 0 },
    homeOfficeAllowance: { enabled: false, amount: 0 },
    internetAllowance: { enabled: false, amount: 0 },
    educationAllowance: { enabled: false, amount: 0 },
    otherMonthlyCash: { enabled: false, amount: 0 },
    annualPlrNet: 0,
    annualBonusNet: 0,
    medicalCopay: 0,
    additionalPayrollDiscounts: 0,
    additionalDiscountsIncludedInNet: false,
    irrfDependents: 0,
    otherLegalDeductions: 0,
    hasThirteenth: true,
    vacationBonusPercent: 40,
    benefitsMonthsPerYear: 12,
  },
};
