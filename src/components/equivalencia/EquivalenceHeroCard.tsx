import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  Minus,
  Share2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  formatBRL,
  formatPercent,
  formatSignedBRL,
} from '../../lib/equivalencia/format';
import { netToGross } from '../../lib/equivalencia/engine';
import type {
  AnnualEquivalentResult,
  ComparisonBasis,
  MonthlyEquivalentResult,
  PeriodView,
} from '../../lib/equivalencia/types';
import { cn } from '../../lib/equivalencia/utils';
import { Card, CardContent } from './ui/Card';
import { InfoTooltip } from './ui/InfoTooltip';

interface EquivalenceHeroCardProps {
  periodView: PeriodView;
  comparisonBasis: ComparisonBasis;
  compareEnabled: boolean;
  monthly: MonthlyEquivalentResult;
  annual: AnnualEquivalentResult;
  copied: boolean;
  shared: boolean;
  onPeriodChange: (period: PeriodView) => void;
  onComparisonBasisChange: (basis: ComparisonBasis) => void;
  onCopySummary: () => void;
  onShareLink: () => void;
  onExportCsv: () => void;
}

export function EquivalenceHeroCard({
  periodView,
  comparisonBasis,
  compareEnabled,
  monthly,
  annual,
  copied,
  shared,
  onPeriodChange,
  onComparisonBasisChange,
  onCopySummary,
  onShareLink,
  onExportCsv,
}: EquivalenceHeroCardProps) {
  const isAnnual = periodView === 'annual';

  // Valor ativo de acordo com o critério escolhido pelo usuário
  const activeCltMonthly =
    comparisonBasis === 'cash'
      ? monthly.clt.dinheiroDisponivel
      : comparisonBasis === 'expanded'
        ? monthly.clt.poderCompraAmpliado
        : monthly.clt.equivalenciaTotal;

  const commMonthly = monthly.commissioned.equivalenciaTotal;
  const activeDiffMonthly = activeCltMonthly - commMonthly;
  const activeDiffMonthlyPct =
    commMonthly > 0 ? (activeCltMonthly / commMonthly - 1) * 100 : 0;

  const annualWithoutFgts =
    annual.clt.totalNetPayroll +
    annual.clt.annualBenefits +
    annual.clt.annualPlrAndBonuses;
  const activeCltAnnual =
    comparisonBasis === 'cash'
      ? annual.clt.totalNetPayroll
      : comparisonBasis === 'expanded'
        ? annualWithoutFgts
        : annual.clt.totalEconomic;

  const commAnnual = annual.commissioned.totalEconomic;
  const activeDiffAnnual = activeCltAnnual - commAnnual;
  const activeDiffAnnualPct =
    commAnnual > 0 ? (activeCltAnnual / commAnnual - 1) * 100 : 0;

  const mainValue = isAnnual ? activeCltAnnual : activeCltMonthly;
  const commValue = isAnnual ? commAnnual : commMonthly;
  const diffValue = isAnnual ? activeDiffAnnual : activeDiffMonthly;
  const diffPercent = isAnnual ? activeDiffAnnualPct : activeDiffMonthlyPct;
  const winner: 'clt' | 'commissioned' | 'tie' =
    Math.abs(diffValue) < 0.01
      ? 'tie'
      : diffValue > 0
        ? 'clt'
        : 'commissioned';

  const equivCommGrossTotal = netToGross(monthly.clt.equivalenciaTotal);
  const equivCommGrossNoFgts = netToGross(monthly.clt.poderCompraAmpliado);

  const isPositive = winner === 'clt';
  const isNegative = winner === 'commissioned';

  const cashFlowDiff = monthly.clt.dinheiroDisponivel - commMonthly;

  const basisLabel =
    comparisonBasis === 'cash'
      ? 'Só na conta'
      : comparisonBasis === 'expanded'
        ? '+ Benefícios de consumo'
        : 'Pacote total (+ FGTS)';

  return (
    <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
      <CardContent className="p-5 sm:p-6">
        {/* Topo: Como você quer comparar + Mensal | Anual */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Como você quer comparar
            </span>
            <InfoTooltip content="O FGTS (8%) é sempre obrigatório por lei em CLT. Escolha aqui se ele e os benefícios entram no critério de comparação." />
          </div>

          <div
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700/80 dark:bg-slate-800/80"
            role="tablist"
            aria-label="Período de comparação"
          >
            {(['monthly', 'annual'] as const).map((period) => {
              const active = periodView === period;
              return (
                <button
                  key={period}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onPeriodChange(period)}
                  className={cn(
                    'rounded-[10px] px-3 py-1 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400',
                    active
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
                  )}
                >
                  {period === 'monthly' ? 'Mensal' : 'Anual'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Seletor único de critério de liquidez */}
        <div
          className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-slate-200/80 bg-slate-100/70 p-1 dark:border-slate-800 dark:bg-slate-800/60"
          role="tablist"
          aria-label="Critério de comparação"
        >
          {(
            [
              { id: 'cash', label: 'Só na conta' },
              { id: 'expanded', label: '+ Benefícios' },
              { id: 'total', label: 'Pacote (+ FGTS)' },
            ] as const
          ).map((opt) => {
            const active = comparisonBasis === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onComparisonBasisChange(opt.id)}
                className={cn(
                  'rounded-lg px-2 py-1.5 text-[11px] font-medium transition-all duration-150 sm:text-xs',
                  active
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-emerald-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Leitura imediata lado a lado: Líquido na conta × Pacote total */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div
            className={cn(
              'rounded-xl border p-3.5 transition-colors',
              comparisonBasis === 'cash'
                ? 'border-slate-900/30 bg-slate-50/90 dark:border-emerald-500/40 dark:bg-slate-800/60'
                : 'border-slate-100 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/30',
            )}
          >
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {isAnnual ? 'Folha líquida na conta / ano' : 'Líquido que cai na conta'}
            </div>
            <motion.div
              key={`cash-${periodView}-${Math.round(isAnnual ? annual.clt.totalNetPayroll : monthly.clt.dinheiroDisponivel)}`}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
              className="mt-1 font-mono text-2xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-[28px] dark:text-white"
            >
              {formatBRL(
                isAnnual
                  ? annual.clt.totalNetPayroll
                  : monthly.clt.dinheiroDisponivel,
              )}
            </motion.div>
            <div className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              {isAnnual
                ? '12 salários + 13º + adicional de férias'
                : compareEnabled
                  ? `${formatSignedBRL(cashFlowDiff)} vs. ${formatBRL(commMonthly)} atual`
                  : 'Salário líquido + benefícios em dinheiro'}
            </div>
          </div>

          <div
            className={cn(
              'rounded-xl border p-3.5 transition-colors',
              comparisonBasis === 'total'
                ? 'border-emerald-300/80 bg-emerald-50/40 dark:border-emerald-800/70 dark:bg-emerald-950/25'
                : 'border-slate-100 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/30',
            )}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
              <span>
                {isAnnual ? 'Pacote total / ano (+ FGTS)' : 'Pacote total (+ FGTS)'}
              </span>
              <span className="font-mono text-[10px] text-blue-700 dark:text-blue-400">
                +{formatBRL(isAnnual ? annual.clt.annualFgts : monthly.payslip.fgtsMonthly)} FGTS
              </span>
            </div>
            <motion.div
              key={`total-${periodView}-${Math.round(isAnnual ? annual.clt.totalEconomic : monthly.clt.equivalenciaTotal)}`}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
              className="mt-1 font-mono text-2xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-[28px] dark:text-white"
            >
              {formatBRL(
                isAnnual
                  ? annual.clt.totalEconomic
                  : monthly.clt.equivalenciaTotal,
              )}
            </motion.div>
            <div className="mt-1 font-mono text-[11px] text-slate-600 tabular-nums dark:text-slate-300">
              {isAnnual
                ? `Média de ${formatBRL(annual.clt.monthlyAverageEconomic)}/mês`
                : `Sem FGTS: ${formatBRL(monthly.clt.poderCompraAmpliado)}`}
            </div>
          </div>
        </div>

        {/* Equivalência reversa: quanto seria no comissionado (sem benefícios/FGTS) */}
        {!isAnnual && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/40">
            <span className="text-slate-600 dark:text-slate-300">
              Equivale no comissionado (sem benefícios/FGTS) a
            </span>
            <div className="flex flex-wrap items-baseline gap-2 font-mono tabular-nums">
              <strong className="text-sm font-semibold text-slate-950 dark:text-white">
                {formatBRL(
                  comparisonBasis === 'cash'
                    ? netToGross(monthly.clt.dinheiroDisponivel)
                    : comparisonBasis === 'expanded'
                      ? equivCommGrossNoFgts
                      : equivCommGrossTotal,
                )}{' '}
                <span className="font-sans text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  bruto
                </span>
              </strong>
              {comparisonBasis === 'total' && (
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  (sem FGTS: {formatBRL(equivCommGrossNoFgts)})
                </span>
              )}
            </div>
          </div>
        )}

        {/* Veredito do critério selecionado (somente quando comparando) */}
        {compareEnabled && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              Critério <strong className="text-slate-900 dark:text-white">{basisLabel}</strong>:{' '}
              <span className="font-mono font-medium text-slate-800 tabular-nums dark:text-slate-200">
                {formatBRL(mainValue)}
              </span>{' '}
              vs.{' '}
              <span className="font-mono text-slate-600 tabular-nums dark:text-slate-400">
                {formatBRL(commValue)}
              </span>{' '}
              no comissionado
            </div>

            <div
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-xs font-semibold tabular-nums',
                isPositive &&
                  'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60',
                isNegative &&
                  'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/60',
                !isPositive &&
                  !isNegative &&
                  'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
              )}
            >
              {isPositive && <TrendingUp className="h-3.5 w-3.5" />}
              {isNegative && <TrendingDown className="h-3.5 w-3.5" />}
              {!isPositive && !isNegative && <Minus className="h-3.5 w-3.5" />}
              <span>
                {formatSignedBRL(diffValue)} ({formatPercent(diffPercent, true)})
              </span>
            </div>
          </div>
        )}

        {compareEnabled && isAnnual && annual.commissioned.isEstimate && (
          <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
            Projeção anual estimada (13º/férias do comissionado sem valor exato informado).
          </p>
        )}

        {/* Ações rápidas */}
        <div className="mt-3.5 flex flex-wrap items-center justify-end gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800/80">
          <button
            type="button"
            onClick={onCopySummary}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copiado' : 'Copiar resumo'}
          </button>
          <button
            type="button"
            onClick={onShareLink}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {shared ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Share2 className="h-3.5 w-3.5" />}
            {shared ? 'Link copiado' : 'Compartilhar'}
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
