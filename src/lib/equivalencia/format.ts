import type {
  AnnualEquivalentResult,
  BreakEvenResult,
  MonthlyEquivalentResult,
  ScenarioRow,
  SimulatorState,
} from './types';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const brlCompactFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatBRL(value: number): string {
  return brlFormatter.format(Number.isFinite(value) ? value : 0);
}

export function formatBRLCompact(value: number): string {
  return brlCompactFormatter.format(Number.isFinite(value) ? value : 0);
}

export function formatPercent(value: number, showSign = false): string {
  const safe = Number.isFinite(value) ? value : 0;
  const formatted = percentFormatter.format(Math.abs(safe));
  if (safe > 0 && showSign) return `+${formatted}%`;
  if (safe < 0) return `−${formatted}%`;
  return `${formatted}%`;
}

export function formatSignedBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (safe > 0) return `+${formatBRL(safe)}`;
  if (safe < 0) return `−${formatBRL(Math.abs(safe))}`;
  return formatBRL(0);
}

export function buildSummaryText(
  state: SimulatorState,
  monthly: MonthlyEquivalentResult,
  annual: AnnualEquivalentResult,
  breakEven: BreakEvenResult,
): string {
  return [
    'Equivalência Salarial — Comissionado × TI CLT (Regras 2026)',
    '------------------------------------------------------------',
    `Salário CLT bruto: ${formatBRL(monthly.payslip.grossSalary)}`,
    `Salário CLT líquido: ${formatBRL(monthly.payslip.netSalary)}`,
    `INSS: ${formatBRL(monthly.payslip.inss.total)} | IRRF: ${formatBRL(monthly.payslip.irrf.irrfFinal)}`,
    `FGTS (depósito empregador): ${formatBRL(monthly.benefits.fgts)}/mês`,
    `Benefícios (sem FGTS): ${formatBRL(monthly.benefits.totalWithoutFgts)}/mês`,
    '',
    `Dinheiro disponível: ${formatBRL(monthly.clt.dinheiroDisponivel)}/mês`,
    `Poder de compra ampliado: ${formatBRL(monthly.clt.poderCompraAmpliado)}/mês`,
    `Equivalência econômica total: ${formatBRL(monthly.clt.equivalenciaTotal)}/mês`,
    `Cargo comissionado: ${formatBRL(monthly.commissioned.equivalenciaTotal)}/mês`,
    `Diferença mensal: ${formatSignedBRL(monthly.diffTotal)} (${formatPercent(monthly.diffTotalPercent, true)})`,
    `Diferença anual estimada: ${formatSignedBRL(annual.diffAnnual)} (${formatPercent(annual.diffAnnualPercent, true)})`,
    '',
    `Ponto de equilíbrio (com benefícios ativos): ${formatBRL(breakEven.netNeededTotal)} líq. (${formatBRL(breakEven.grossNeededTotal)} bruto)`,
    `Ponto de equilíbrio (sem FGTS): ${formatBRL(breakEven.netNeededWithoutFgts)} líq.`,
    `Ponto de equilíbrio (somente VA/VR): ${formatBRL(breakEven.netNeededSalaryAndMealOnly)} líq.`,
    '',
    'Observação: Estimativa baseada nas tabelas de INSS/IRRF 2026 (Lei nº 15.270/2025) e premissas da CCT TI-PE 2026/2027.',
    `Simulação gerada em ${state.periodView === 'annual' ? 'visão anual' : 'visão mensal'}.`,
  ].join('\n');
}

export function exportScenariosToCsv(rows: ScenarioRow[]): string {
  const header = [
    'Bruto CLT',
    'Líquido CLT',
    'INSS',
    'IRRF',
    'Benefícios (sem FGTS)',
    'FGTS',
    'Equivalente Comissionado',
    'Diferença Mensal',
    'Diferença (%)',
  ];

  const lines = rows.map((row) =>
    [
      row.grossSalary.toFixed(2),
      row.targetNet.toFixed(2),
      row.inss.toFixed(2),
      row.irrf.toFixed(2),
      row.benefits.toFixed(2),
      row.fgts.toFixed(2),
      row.equivalentTotal.toFixed(2),
      row.diffMonthly.toFixed(2),
      row.diffPercent.toFixed(2),
    ]
      .map((cell) => `"${cell.replace('.', ',')}"`)
      .join(';'),
  );

  return [header.join(';'), ...lines].join('\n');
}

export function encodeStateToSearchParams(state: SimulatorState): string {
  const params = new URLSearchParams();
  params.set('m', state.salaryMode);
  params.set('v', String(state.salaryValue));
  params.set('p', state.periodView);
  params.set('cn', String(state.commissioned.netSalary));
  params.set('va', state.clt.mealAllowance.enabled ? String(state.clt.mealAllowance.amount) : '0');
  params.set('sa', state.clt.healthAllowance.enabled ? String(state.clt.healthAllowance.amount) : '0');
  params.set('fg', state.clt.fgts.enabled ? '1' : '0');
  params.set('cr', state.clt.daycareAllowance.enabled ? String(state.clt.daycareAllowance.amount) : '0');
  params.set('cd', String(state.clt.daycareDependents));
  params.set('oc', state.clt.glassesAllowance.enabled ? String(state.clt.glassesAllowance.amount) : '0');
  params.set('plr', String(state.clt.annualPlrNet));
  params.set('dep', String(state.clt.irrfDependents));
  return params.toString();
}

export function decodeStateFromSearchParams(
  search: string,
  base: SimulatorState,
): SimulatorState | null {
  const params = new URLSearchParams(search);
  if (!params.has('v') && !params.has('cn') && !params.has('va')) {
    return null;
  }

  const num = (key: string, fallback: number): number => {
    const raw = params.get(key);
    if (raw === null) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  };

  const mode = params.get('m') === 'gross' ? 'gross' : 'net';
  const period = params.get('p') === 'annual' ? 'annual' : 'monthly';
  const vaVal = params.has('va') ? num('va', 0) : base.clt.mealAllowance.amount;
  const saVal = params.has('sa') ? num('sa', 0) : base.clt.healthAllowance.amount;
  const crVal = params.has('cr') ? num('cr', 0) : base.clt.daycareAllowance.amount;
  const ocVal = params.has('oc') ? num('oc', 0) : base.clt.glassesAllowance.amount;

  return {
    ...base,
    salaryMode: mode,
    salaryValue: num('v', base.salaryValue),
    periodView: period,
    commissioned: {
      ...base.commissioned,
      netSalary: num('cn', base.commissioned.netSalary),
    },
    clt: {
      ...base.clt,
      mealAllowance: {
        enabled: params.has('va') ? vaVal > 0 : base.clt.mealAllowance.enabled,
        amount: vaVal > 0 ? vaVal : base.clt.mealAllowance.amount,
      },
      healthAllowance: {
        enabled: params.has('sa') ? saVal > 0 : base.clt.healthAllowance.enabled,
        amount: saVal > 0 ? saVal : base.clt.healthAllowance.amount,
      },
      fgts: {
        enabled: params.has('fg') ? params.get('fg') !== '0' : base.clt.fgts.enabled,
      },
      daycareAllowance: {
        enabled: params.has('cr') ? crVal > 0 : base.clt.daycareAllowance.enabled,
        amount: crVal > 0 ? crVal : base.clt.daycareAllowance.amount,
      },
      daycareDependents: Math.max(0, Math.floor(num('cd', base.clt.daycareDependents))),
      glassesAllowance: {
        enabled: params.has('oc') ? ocVal > 0 : base.clt.glassesAllowance.enabled,
        amount: ocVal > 0 ? ocVal : base.clt.glassesAllowance.amount,
      },
      annualPlrNet: num('plr', base.clt.annualPlrNet),
      irrfDependents: Math.max(0, Math.floor(num('dep', base.clt.irrfDependents))),
    },
  };
}
