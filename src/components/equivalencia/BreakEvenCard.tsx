import { Target, ArrowRight } from 'lucide-react';
import { formatBRL } from '../../lib/equivalencia/format';
import type { BreakEvenResult } from '../../lib/equivalencia/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';

interface BreakEvenCardProps {
  breakEven: BreakEvenResult;
  onSimulateBreakEven: () => void;
}

export function BreakEvenCard({
  breakEven,
  onSimulateBreakEven,
}: BreakEvenCardProps) {
  return (
    <Card className="border-emerald-200/70 bg-gradient-to-br from-emerald-50/40 to-white dark:border-emerald-900/50 dark:from-emerald-950/20 dark:to-slate-900/90">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/80">
              <Target className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            </div>
            <div>
              <CardTitle>Quanto preciso ganhar em TI para empatar?</CardTitle>
              <CardDescription>
                Calculado via busca binária considerando os benefícios habilitados
              </CardDescription>
            </div>
          </div>

          <button
            type="button"
            onClick={onSimulateBreakEven}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            Simular ponto de equilíbrio
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-200/60 bg-white/90 p-3 dark:border-emerald-900/40 dark:bg-slate-900/80">
            <div className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
              Com benefícios + FGTS ativo
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-slate-950 tabular-nums dark:text-white">
              {formatBRL(breakEven.netNeededTotal)}
              <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                líq.
              </span>
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              Bruto CLT: {formatBRL(breakEven.grossNeededTotal)}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Desconsiderando FGTS
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatBRL(breakEven.netNeededWithoutFgts)}
              <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                líq.
              </span>
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              Bruto CLT: {formatBRL(breakEven.grossNeededWithoutFgts)}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Somente salário + VA/VR
            </div>
            <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatBRL(breakEven.netNeededSalaryAndMealOnly)}
              <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                líq.
              </span>
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              Bruto CLT: {formatBRL(breakEven.grossNeededSalaryAndMealOnly)}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Base anualizada (13º + férias)
            </div>
            <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatBRL(breakEven.annualNetNeeded)}
              <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                líq./mês
              </span>
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              Bruto CLT: {formatBRL(breakEven.annualGrossNeeded)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
