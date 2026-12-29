import { ExternalLink, Receipt } from 'lucide-react';
import { grossToNet, netToGross } from '../../lib/equivalencia/engine';
import { formatBRL, formatPercent } from '../../lib/equivalencia/format';
import { OFFICIAL_URLS } from '../../lib/equivalencia/taxRules2026';
import type {
  ComparisonBasis,
  MonthlyEquivalentResult,
} from '../../lib/equivalencia/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { InfoTooltip } from './ui/InfoTooltip';

interface PayslipCardProps {
  monthly: MonthlyEquivalentResult;
  comparisonBasis: ComparisonBasis;
  compareEnabled: boolean;
}

export function PayslipCard({
  monthly,
  comparisonBasis,
  compareEnabled,
}: PayslipCardProps) {
  const { payslip, benefits } = monthly;
  const irrf = payslip.irrf;

  // Valor líquido CLT após descontos pendentes e coparticipação
  const cltNetOnAccount = Math.max(
    0,
    payslip.netSalary - benefits.otherDiscountsPending - benefits.medicalCopay,
  );
  const cltBenefitsNoFgts =
    benefits.restrictedBenefits +
    benefits.estimatedSavings +
    benefits.cashBenefits;
  const cltFgtsIncluded = comparisonBasis === 'total' ? payslip.fgtsMonthly : 0;
  const cltTotal =
    comparisonBasis === 'cash'
      ? cltNetOnAccount
      : comparisonBasis === 'expanded'
        ? monthly.clt.poderCompraAmpliado
        : monthly.clt.equivalenciaTotal;

  // Lado direito: comissionado real (quando comparação ativa) ou comissionado equivalente
  const targetCommNet = compareEnabled
    ? monthly.commissioned.netSalary
    : cltTotal;
  const commGross = netToGross(targetCommNet);
  const commSlip = grossToNet(commGross);
  const commBenefits = compareEnabled ? monthly.commissioned.totalBenefits : 0;
  const commTotal = compareEnabled
    ? monthly.commissioned.equivalenciaTotal
    : targetCommNet;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
              <Receipt className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            </div>
            <div>
              <CardTitle>Contracheque estimado (X vs Y)</CardTitle>
              <CardDescription>
                IRRF CLT: {irrf.usedMethod === 'simplified' ? 'desconto simplificado' : 'deduções legais'} ({formatBRL(irrf.appliedDeduction)})
              </CardDescription>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
            Alíq. efetiva {formatPercent(payslip.effectiveTaxRate * 100)}
          </span>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[400px] text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 pr-2 text-left">Linha</th>
                <th className="px-2 py-2 text-right text-emerald-700 dark:text-emerald-400">
                  TI CLT
                </th>
                <th className="py-2 pl-2 text-right text-slate-600 dark:text-slate-300">
                  {compareEnabled ? 'Comissionado atual' : 'Comissionado equiv.'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800/80">
              <tr>
                <td className="py-2 pr-2 font-sans font-medium text-slate-700 dark:text-slate-200">
                  Salário bruto
                </td>
                <td className="px-2 py-2 text-right font-semibold text-slate-900 dark:text-slate-100">
                  {formatBRL(payslip.grossSalary)}
                </td>
                <td className="py-2 pl-2 text-right font-semibold text-slate-900 dark:text-slate-100">
                  {formatBRL(commSlip.grossSalary)}
                </td>
              </tr>

              <tr>
                <td className="py-2 pr-2 font-sans text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    (−) INSS
                    <a
                      href={OFFICIAL_URLS.inssTabela}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Tabela oficial do INSS 2026"
                      className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </span>
                </td>
                <td className="px-2 py-2 text-right text-rose-600 dark:text-rose-400">
                  −{formatBRL(payslip.inss.total)}
                </td>
                <td className="py-2 pl-2 text-right text-rose-600 dark:text-rose-400">
                  −{formatBRL(commSlip.inss.total)}
                </td>
              </tr>

              <tr>
                <td className="py-2 pr-2 font-sans text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    (−) IRRF retido
                    <InfoTooltip content="Já considera a redução mensal da Lei nº 15.270/2025." />
                    <a
                      href={OFFICIAL_URLS.lei15270}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Texto oficial da Lei nº 15.270/2025"
                      className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </span>
                </td>
                <td className="px-2 py-2 text-right text-rose-600 dark:text-rose-400">
                  {irrf.irrfFinal > 0 ? `−${formatBRL(irrf.irrfFinal)}` : formatBRL(0)}
                </td>
                <td className="py-2 pl-2 text-right text-rose-600 dark:text-rose-400">
                  {commSlip.irrf.irrfFinal > 0
                    ? `−${formatBRL(commSlip.irrf.irrfFinal)}`
                    : formatBRL(0)}
                </td>
              </tr>

              {(irrf.law15270Reduction > 0 || commSlip.irrf.law15270Reduction > 0) && (
                <tr>
                  <td className="py-1.5 pr-2 font-sans text-[11px] text-emerald-700/90 dark:text-emerald-400/90">
                    ↳ Redução Lei 15.270
                  </td>
                  <td className="px-2 py-1.5 text-right text-[11px] text-emerald-600 dark:text-emerald-400">
                    {irrf.law15270Reduction > 0
                      ? `+${formatBRL(irrf.law15270Reduction)}`
                      : '—'}
                  </td>
                  <td className="py-1.5 pl-2 text-right text-[11px] text-emerald-600 dark:text-emerald-400">
                    {commSlip.irrf.law15270Reduction > 0
                      ? `+${formatBRL(commSlip.irrf.law15270Reduction)}`
                      : '—'}
                  </td>
                </tr>
              )}

              {(benefits.otherDiscountsPending > 0 || benefits.medicalCopay > 0) && (
                <tr>
                  <td className="py-2 pr-2 font-sans text-slate-600 dark:text-slate-400">
                    (−) Outros / copart.
                  </td>
                  <td className="px-2 py-2 text-right text-rose-600 dark:text-rose-400">
                    −{formatBRL(benefits.otherDiscountsPending + benefits.medicalCopay)}
                  </td>
                  <td className="py-2 pl-2 text-right text-slate-400">—</td>
                </tr>
              )}

              <tr className="bg-slate-50/70 dark:bg-slate-800/40">
                <td className="py-2.5 pr-2 font-sans font-semibold text-slate-900 dark:text-white">
                  Líquido na conta
                </td>
                <td className="px-2 py-2.5 text-right font-semibold text-slate-950 dark:text-white">
                  {formatBRL(cltNetOnAccount)}
                </td>
                <td className="py-2.5 pl-2 text-right font-semibold text-slate-950 dark:text-white">
                  {formatBRL(targetCommNet)}
                </td>
              </tr>

              {comparisonBasis !== 'cash' && (
                <tr>
                  <td className="py-2 pr-2 font-sans text-slate-600 dark:text-slate-400">
                    (+) Benefícios (VA/VR, saúde)
                  </td>
                  <td className="px-2 py-2 text-right text-amber-700 dark:text-amber-400">
                    +{formatBRL(cltBenefitsNoFgts)}
                  </td>
                  <td className="py-2 pl-2 text-right text-slate-500 dark:text-slate-400">
                    {commBenefits > 0 ? `+${formatBRL(commBenefits)}` : formatBRL(0)}
                  </td>
                </tr>
              )}

              <tr>
                <td className="py-2 pr-2 font-sans text-blue-700 dark:text-blue-400">
                  (+) FGTS (8% empregador)
                </td>
                <td className="px-2 py-2 text-right font-medium text-blue-700 dark:text-blue-400">
                  +{formatBRL(comparisonBasis === 'total' ? cltFgtsIncluded : payslip.fgtsMonthly)}
                  {comparisonBasis !== 'total' && (
                    <span className="ml-1 font-sans text-[10px] text-slate-400">
                      (fora)
                    </span>
                  )}
                </td>
                <td className="py-2 pl-2 text-right text-slate-400">
                  {formatBRL(0)}
                </td>
              </tr>

              <tr className="border-t-2 border-slate-200 bg-emerald-50/40 dark:border-slate-700 dark:bg-emerald-950/20">
                <td className="py-2.5 pr-2 font-sans font-semibold text-slate-950 dark:text-white">
                  Total no mês
                </td>
                <td className="px-2 py-2.5 text-right text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                  {formatBRL(cltTotal)}
                </td>
                <td className="py-2.5 pl-2 text-right text-sm font-semibold text-slate-950 dark:text-white">
                  {formatBRL(commTotal)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
