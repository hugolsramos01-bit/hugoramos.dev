import { ExternalLink, Receipt, Landmark } from 'lucide-react';
import { OFFICIAL_URLS } from '../../lib/equivalencia/taxRules2026';
import { formatBRL, formatPercent } from '../../lib/equivalencia/format';
import type { MonthlyEquivalentResult } from '../../lib/equivalencia/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { InfoTooltip } from './ui/InfoTooltip';

interface PayslipCardProps {
  monthly: MonthlyEquivalentResult;
}

export function PayslipCard({ monthly }: PayslipCardProps) {
  const { payslip, benefits } = monthly;
  const irrf = payslip.irrf;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
              <Receipt className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            </div>
            <div>
              <CardTitle>Contracheque estimado</CardTitle>
              <CardDescription>
                Dedução IRRF: {irrf.usedMethod === 'simplified' ? 'desconto simplificado' : 'deduções legais'} ({formatBRL(irrf.appliedDeduction)})
              </CardDescription>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
            Alíq. efetiva {formatPercent(payslip.effectiveTaxRate * 100)}
          </span>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="divide-y divide-slate-100 text-xs dark:divide-slate-800/80">
          <div className="flex items-center justify-between py-2">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              Salário bruto
            </span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatBRL(payslip.grossSalary)}
            </span>
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <span>INSS progressivo</span>
              <span className="text-[10px] text-slate-400">
                ({formatPercent(payslip.inss.effectiveRate * 100)}
                {payslip.inss.reachedCeiling ? ' • teto' : ''})
              </span>
              <a
                href={OFFICIAL_URLS.inssTabela}
                target="_blank"
                rel="noopener noreferrer"
                title="Tabela oficial do INSS 2026"
                className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <span className="font-mono font-medium text-rose-600 tabular-nums dark:text-rose-400">
              −{formatBRL(payslip.inss.total)}
            </span>
          </div>

          <div className="flex items-center justify-between py-2">
            <span className="text-slate-600 dark:text-slate-400">
              IRRF antes da redução
            </span>
            <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
              {formatBRL(irrf.irrfBeforeReduction)}
            </span>
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
              <span>Redução Lei nº 15.270/2025</span>
              <InfoTooltip content="Aplicada sobre o rendimento tributável bruto mensal: isenção até R$ 5.000,00, redução parcial entre R$ 5.000,01 e R$ 7.350,00, e zero acima disso." />
              <a
                href={OFFICIAL_URLS.lei15270}
                target="_blank"
                rel="noopener noreferrer"
                title="Texto oficial da Lei nº 15.270/2025"
                className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <span className="font-mono font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
              {irrf.law15270Reduction > 0
                ? `+${formatBRL(irrf.law15270Reduction)}`
                : formatBRL(0)}
            </span>
          </div>

          <div className="flex items-center justify-between py-2">
            <span className="text-slate-600 dark:text-slate-400">
              IRRF efetivamente retido
            </span>
            <span className="font-mono font-medium text-rose-600 tabular-nums dark:text-rose-400">
              {irrf.irrfFinal > 0 ? `−${formatBRL(irrf.irrfFinal)}` : formatBRL(0)}
            </span>
          </div>

          {(payslip.otherDiscounts > 0 || benefits.medicalCopay > 0) && (
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-600 dark:text-slate-400">
                Outros descontos / coparticipação
              </span>
              <span className="font-mono font-medium text-rose-600 tabular-nums dark:text-rose-400">
                −{formatBRL(payslip.otherDiscounts + benefits.medicalCopay)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between py-2">
            <span className="text-slate-600 dark:text-slate-400">
              Total de descontos em folha
            </span>
            <span className="font-mono font-medium text-slate-700 tabular-nums dark:text-slate-300">
              −{formatBRL(payslip.totalDiscounts + benefits.otherDiscountsPending + benefits.medicalCopay)}
            </span>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              Salário líquido estimado
            </span>
            <span className="font-mono text-sm font-semibold text-slate-950 tabular-nums dark:text-white">
              {formatBRL(
                Math.max(
                  0,
                  payslip.netSalary -
                    benefits.otherDiscountsPending -
                    benefits.medicalCopay,
                ),
              )}
            </span>
          </div>
        </div>

        {/* FGTS separado como depósito do empregador */}
        <div className="mt-3 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/50 px-3 py-2.5 dark:border-blue-900/40 dark:bg-blue-950/25">
          <div className="flex items-center gap-2">
            <Landmark className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <div>
              <div className="text-xs font-medium text-blue-900 dark:text-blue-200">
                FGTS (depósito empregador)
              </div>
              <div className="text-[10px] text-blue-700/80 dark:text-blue-300/80">
                Não descontado do trabalhador • 8% do bruto
              </div>
            </div>
          </div>
          <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums dark:text-blue-300">
            +{formatBRL(payslip.fgtsMonthly)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
