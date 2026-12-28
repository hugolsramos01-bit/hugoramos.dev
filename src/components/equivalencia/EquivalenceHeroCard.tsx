import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Share2,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react';
import {
  formatBRL,
  formatPercent,
  formatSignedBRL,
} from '../../lib/equivalencia/format';
import type {
  AnnualEquivalentResult,
  MonthlyEquivalentResult,
  PeriodView,
} from '../../lib/equivalencia/types';
import { cn } from '../../lib/equivalencia/utils';
import { Card, CardContent } from './ui/Card';
import { InfoTooltip } from './ui/InfoTooltip';

interface EquivalenceHeroCardProps {
  periodView: PeriodView;
  monthly: MonthlyEquivalentResult;
  annual: AnnualEquivalentResult;
  copied: boolean;
  shared: boolean;
  onPeriodChange: (period: PeriodView) => void;
  onCopySummary: () => void;
  onShareLink: () => void;
  onExportCsv: () => void;
}

export function EquivalenceHeroCard({
  periodView,
  monthly,
  annual,
  copied,
  shared,
  onPeriodChange,
  onCopySummary,
  onShareLink,
  onExportCsv,
}: EquivalenceHeroCardProps) {
  const isAnnual = periodView === 'annual';
  const mainValue = isAnnual
    ? annual.clt.totalEconomic
    : monthly.clt.equivalenciaTotal;
  const commValue = isAnnual
    ? annual.commissioned.totalEconomic
    : monthly.commissioned.equivalenciaTotal;
  const diffValue = isAnnual ? annual.diffAnnual : monthly.diffTotal;
  const diffPercent = isAnnual
    ? annual.diffAnnualPercent
    : monthly.diffTotalPercent;
  const winner = isAnnual ? annual.winner : monthly.winner;

  const isPositive = winner === 'clt';
  const isNegative = winner === 'commissioned';

  return (
    <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Seu salário de TI equivale a
              </p>
              <InfoTooltip content="Equivalência econômica total considerando o cenário configurado. Não classifica FGTS como dinheiro imediato nem auxílio-saúde como espécie." />
            </div>
            {isAnnual && annual.commissioned.isEstimate && (
              <p className="mt-0.5 text-[11px] text-amber-600 dark:text-amber-400">
                Projeção anual estimada (13º/férias do comissionado sem valor exato informado).
              </p>
            )}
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

        {/* Número principal */}
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <motion.div
              key={`${periodView}-${Math.round(mainValue)}`}
              initial={{ opacity: 0.75, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="font-mono text-4xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-5xl dark:text-white"
            >
              {formatBRL(mainValue)}
            </motion.div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              vs. <strong className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">{formatBRL(commValue)}</strong>{' '}
              no comissionado ({isAnnual ? 'anual' : 'mensal'})
              {isAnnual && (
                <>
                  {' '}
                  • Média mensal:{' '}
                  <strong className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                    {formatBRL(annual.clt.monthlyAverageEconomic)}
                  </strong>
                </>
              )}
            </p>
          </div>

          <div
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-semibold tabular-nums',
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

        {/* Três métricas distintas */}
        {!isAnnual ? (
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Dinheiro disponível
                <InfoTooltip content="Salário líquido em conta + benefícios em dinheiro − descontos adicionais ainda não incluídos no líquido informado." />
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {formatBRL(monthly.clt.dinheiroDisponivel)}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                {formatSignedBRL(monthly.diffCashOnly)} vs. atual
              </div>
            </div>

            <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-3 dark:border-amber-900/40 dark:bg-amber-950/25">
              <div className="flex items-center gap-1 text-[11px] font-medium text-amber-800 dark:text-amber-300">
                Poder de compra ampliado
                <InfoTooltip content="Dinheiro disponível + VA/VR + economia estimada de saúde, creche, óculos, VT e educação (sem FGTS)." />
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {formatBRL(monthly.clt.poderCompraAmpliado)}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-amber-700/90 tabular-nums dark:text-amber-300/80">
                {formatSignedBRL(monthly.diffWithoutFgts)} sem FGTS
              </div>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 dark:border-blue-900/40 dark:bg-blue-950/25">
              <div className="flex items-center gap-1 text-[11px] font-medium text-blue-800 dark:text-blue-300">
                Equivalência total
                <InfoTooltip content="Poder de compra ampliado + FGTS mensal (8% do bruto), quando habilitado." />
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {formatBRL(monthly.clt.equivalenciaTotal)}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-blue-700/90 tabular-nums dark:text-blue-300/80">
                inclui {formatBRL(monthly.benefits.fgts)} FGTS
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Folha líquida anual (TI)
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {formatBRL(annual.clt.totalNetPayroll)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                12 salários + 13º + férias
              </div>
            </div>

            <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-3 dark:border-amber-900/40 dark:bg-amber-950/25">
              <div className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                Benefícios + PLR / bônus
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {formatBRL(annual.clt.annualBenefits + annual.clt.annualPlrAndBonuses)}
              </div>
              <div className="mt-0.5 text-[11px] text-amber-700/90 dark:text-amber-300/80">
                {formatBRL(annual.clt.annualBenefits)} recorrentes
              </div>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 dark:border-blue-900/40 dark:bg-blue-950/25">
              <div className="text-[11px] font-medium text-blue-800 dark:text-blue-300">
                FGTS acumulado / ano
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {formatBRL(annual.clt.annualFgts)}
              </div>
              <div className="mt-0.5 text-[11px] text-blue-700/90 dark:text-blue-300/80">
                sem multa rescisória de 40%
              </div>
            </div>
          </div>
        )}

        {/* Alerta explícito de fluxo de caixa (mensal) */}
        {!isAnnual &&
          monthly.winner === 'clt' &&
          monthly.diffCashOnly < -1 && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2.5 text-xs leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                <strong>Atenção ao fluxo de caixa:</strong> você ganha{' '}
                <strong className="font-mono tabular-nums">{formatSignedBRL(monthly.diffTotal)}</strong>{' '}
                no pacote total, mas terá{' '}
                <strong className="font-mono tabular-nums">{formatBRL(Math.abs(monthly.diffCashOnly))}</strong>{' '}
                a menos em dinheiro livre na conta por mês.
              </span>
            </div>
          )}

        {/* Ações rápidas */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {winner === 'clt'
              ? 'TI CLT oferece maior remuneração econômica nesse cenário.'
              : winner === 'commissioned'
                ? 'Cargo comissionado oferece maior remuneração econômica nesse cenário.'
                : 'Empate econômico exato entre os dois regimes.'}
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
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
        </div>
      </CardContent>
    </Card>
  );
}
