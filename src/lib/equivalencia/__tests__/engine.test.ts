import { describe, expect, it } from 'vitest';
import {
  buildScenarioRows,
  calculateAnnualEquivalent,
  calculateBreakEven,
  calculateFGTS,
  calculateINSS,
  calculateIRRF,
  calculateMonthlyEquivalent,
  grossToNet,
  netToGross,
  roundCurrency,
} from '../engine';
import { DEFAULT_STATE, type SimulatorState } from '../types';
import { SCENARIO_NET_VALUES } from '../taxRules2026';

describe('INSS progressivo 2026', () => {
  it('calcula exatamente os limites de cada faixa', () => {
    // Faixa 1: até 1.621,00 -> 7,5%
    expect(calculateINSS(1621.0).total).toBeCloseTo(121.58, 2);

    // Faixa 2: até 2.902,84 -> 121.575 + (2902.84 - 1621.00) * 0.09
    expect(calculateINSS(2902.84).total).toBeCloseTo(236.94, 2);

    // Faixa 3: até 4.354,27 -> 236.9406 + (4354.27 - 2902.84) * 0.12
    expect(calculateINSS(4354.27).total).toBeCloseTo(411.11, 2);

    // Faixa 4 (teto): até 8.475,55 -> 411.1122 + (8475.55 - 4354.27) * 0.14
    const atCeiling = calculateINSS(8475.55);
    expect(atCeiling.total).toBeCloseTo(988.09, 2);
    expect(atCeiling.reachedCeiling).toBe(false);
  });

  it('respeita o teto previdenciário acima de R$ 8.475,55', () => {
    const above1 = calculateINSS(8475.56);
    const above2 = calculateINSS(15000);
    const above3 = calculateINSS(25000);

    expect(above1.reachedCeiling).toBe(true);
    expect(above1.total).toBe(988.09);
    expect(above2.total).toBe(988.09);
    expect(above3.total).toBe(988.09);
    expect(above2.effectiveRate).toBeCloseTo(988.09 / 15000, 6);
  });

  it('trata valores inválidos, zero e negativos com segurança', () => {
    expect(calculateINSS(0).total).toBe(0);
    expect(calculateINSS(-5000).total).toBe(0);
    expect(calculateINSS(Number.NaN).total).toBe(0);
  });
});

describe('IRRF mensal 2026 + Lei nº 15.270/2025', () => {
  it('zera o IRRF para salário bruto de R$ 5.000,00', () => {
    const res = calculateIRRF(5000);
    expect(res.usedMethod).toBe('simplified');
    expect(res.appliedDeduction).toBe(607.2);
    expect(res.taxableBase).toBeCloseTo(4392.8, 2);
    expect(res.irrfBeforeReduction).toBeCloseTo(312.89, 2);
    expect(res.law15270Band).toBe('full');
    expect(res.law15270Reduction).toBeCloseTo(312.89, 2);
    expect(res.irrfFinal).toBe(0);
  });

  it('aplica redução parcial para salário bruto de R$ 6.000,00', () => {
    const res = calculateIRRF(6000);
    expect(res.law15270Band).toBe('partial');
    // 978.62 - 0.133145 * 6000 = 179.75
    expect(res.law15270Reduction).toBeCloseTo(179.75, 2);
    expect(res.irrfFinal).toBeCloseTo(
      roundCurrency(res.irrfBeforeReduction - res.law15270Reduction),
      2,
    );
    expect(res.irrfFinal).toBeGreaterThan(0);
  });

  it('testa valores imediatamente abaixo e acima de R$ 5.000 e R$ 7.350', () => {
    const at5000 = calculateIRRF(5000);
    const above5000 = calculateIRRF(5000.01);
    expect(at5000.law15270Band).toBe('full');
    expect(above5000.law15270Band).toBe('partial');
    expect(at5000.irrfFinal).toBe(0);

    const at7350 = calculateIRRF(7350);
    const above7350 = calculateIRRF(7350.01);
    expect(at7350.law15270Band).toBe('partial');
    expect(at7350.law15270Reduction).toBe(0);
    expect(above7350.law15270Band).toBe('none');
    expect(above7350.law15270Reduction).toBe(0);
  });

  it('escolhe automaticamente deduções legais quando maiores que simplificado', () => {
    const res = calculateIRRF(10000, { dependents: 2 });
    // INSS teto (988.09) + 2*189.59 (379.18) = 1367.27 > 607.20
    expect(res.usedMethod).toBe('legal');
    expect(res.appliedDeduction).toBeCloseTo(1367.27, 2);
    expect(res.irrfFinal).toBeGreaterThan(0);
  });

  it('não acumula desconto simplificado com deduções legais', () => {
    const res = calculateIRRF(8000, { dependents: 1, otherLegalDeductions: 200 });
    expect(res.appliedDeduction).toBeCloseTo(res.legalDeductionsTotal, 2);
    expect(res.appliedDeduction).not.toBeCloseTo(
      res.legalDeductionsTotal + res.simplifiedDiscount,
      2,
    );
  });
});

describe('FGTS e conversões bruto ↔ líquido', () => {
  it('calcula R$ 800,00 de FGTS para bruto de R$ 10.000,00', () => {
    expect(calculateFGTS(10000)).toBe(800);
  });

  it('não trata FGTS como desconto no contracheque', () => {
    const slip = grossToNet(10000);
    expect(slip.fgtsMonthly).toBe(800);
    expect(slip.totalDiscounts).toBeCloseTo(slip.inss.total + slip.irrf.irrfFinal, 2);
    expect(slip.netSalary).toBeCloseTo(10000 - slip.totalDiscounts, 2);
  });

  it('converte bruto → líquido → bruto com precisão de centavos', () => {
    const samples = [2500, 4000, 5000, 6000, 7350, 10000, 15000];
    for (const gross of samples) {
      const slip = grossToNet(gross);
      const backToGross = netToGross(slip.netSalary);
      const backToNet = grossToNet(backToGross).netSalary;
      expect(Math.abs(backToNet - slip.netSalary)).toBeLessThanOrEqual(0.01);
    }
  });

  it('não desconta descontos adicionais quando já incluídos no líquido informado', () => {
    const stateIncluded: SimulatorState = {
      ...DEFAULT_STATE,
      salaryMode: 'net',
      salaryValue: 5350,
      clt: {
        ...DEFAULT_STATE.clt,
        additionalPayrollDiscounts: 200,
        additionalDiscountsIncludedInNet: true,
      },
    };
    const stateExcluded: SimulatorState = {
      ...stateIncluded,
      clt: {
        ...stateIncluded.clt,
        additionalDiscountsIncludedInNet: false,
      },
    };

    const resInc = calculateMonthlyEquivalent(stateIncluded);
    const resExc = calculateMonthlyEquivalent(stateExcluded);
    expect(resInc.clt.dinheiroDisponivel).toBe(5350);
    expect(resExc.clt.dinheiroDisponivel).toBe(5150);
  });
});

describe('Resultados de referência e ponto de equilíbrio', () => {
  it('R$ 6.753 − R$ 924 = R$ 5.829 líquidos considerando somente VA/VR', () => {
    const state: SimulatorState = {
      ...DEFAULT_STATE,
      commissioned: { ...DEFAULT_STATE.commissioned, netSalary: 6753 },
      clt: {
        ...DEFAULT_STATE.clt,
        mealAllowance: { enabled: true, amount: 924 },
        healthAllowance: { enabled: false, amount: 259 },
        fgts: { enabled: false },
      },
    };
    const be = calculateBreakEven(state);
    expect(be.netNeededSalaryAndMealOnly).toBe(5829);
    expect(be.netNeededWithoutFgts).toBeCloseTo(5829, 2);
  });

  it('R$ 6.753 − R$ 924 − R$ 259 = R$ 5.570 líquidos considerando VA/VR e saúde sem FGTS', () => {
    const state: SimulatorState = {
      ...DEFAULT_STATE,
      commissioned: { ...DEFAULT_STATE.commissioned, netSalary: 6753 },
      clt: {
        ...DEFAULT_STATE.clt,
        mealAllowance: { enabled: true, amount: 924 },
        healthAllowance: { enabled: true, amount: 259 },
        fgts: { enabled: false },
      },
    };
    const be = calculateBreakEven(state);
    expect(be.netNeededWithoutFgts).toBeCloseTo(5570, 2);
  });

  it('ponto de equilíbrio com FGTS exige menos líquido que sem FGTS', () => {
    const be = calculateBreakEven(DEFAULT_STATE);
    expect(be.netNeededTotal).toBeLessThan(be.netNeededWithoutFgts);
    const atBe = calculateMonthlyEquivalent(DEFAULT_STATE, {
      salaryMode: 'net',
      salaryValue: be.netNeededTotal,
    });
    expect(Math.abs(atBe.diffTotal)).toBeLessThanOrEqual(0.05);
  });

  it('gera tabela de cenários completa com benefícios ativos/inativos', () => {
    const rows = buildScenarioRows(DEFAULT_STATE, SCENARIO_NET_VALUES);
    expect(rows).toHaveLength(SCENARIO_NET_VALUES.length);
    for (const row of rows) {
      expect(row.grossSalary).toBeGreaterThanOrEqual(row.targetNet);
      expect(row.fgts).toBeCloseTo(calculateFGTS(row.grossSalary), 2);
    }
  });
});

describe('Comparação anual sem dupla contagem', () => {
  it('calcula 12 salários regulares + 13º separado + adicional de férias (sem duplicar férias)', () => {
    const annual = calculateAnnualEquivalent(DEFAULT_STATE);
    const monthly = calculateMonthlyEquivalent(DEFAULT_STATE);

    expect(annual.clt.regularSalariesNet).toBeCloseTo(monthly.payslip.netSalary * 12, 2);
    expect(annual.clt.thirteenthGross).toBeCloseTo(monthly.payslip.grossSalary, 2);
    expect(annual.clt.vacationBonusGross).toBeCloseTo(
      monthly.payslip.grossSalary * 0.4,
      2,
    );
    // O adicional líquido de férias é apenas sobre os 40%, nunca sobre 140%
    expect(annual.clt.vacationBonusNet).toBeLessThan(annual.clt.thirteenthNet);
    expect(annual.commissioned.regularSalariesNet).toBeCloseTo(5342.62 * 12, 2);
    expect(annual.commissioned.isEstimate).toBe(true);
  });

  it('respeita desabilitar o 13º salário', () => {
    const no13: SimulatorState = {
      ...DEFAULT_STATE,
      clt: { ...DEFAULT_STATE.clt, hasThirteenth: false },
      commissioned: { ...DEFAULT_STATE.commissioned, hasThirteenth: false },
    };
    const annual = calculateAnnualEquivalent(no13);
    expect(annual.clt.thirteenthGross).toBe(0);
    expect(annual.clt.thirteenthNet).toBe(0);
    expect(annual.commissioned.thirteenthNet).toBe(0);
  });
});
