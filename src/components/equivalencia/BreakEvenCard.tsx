import * as React from 'react';
import { Target, ArrowRight, Handshake } from 'lucide-react';
import { formatBRL } from '../../lib/equivalencia/format';
import type { BreakEvenResult } from '../../lib/equivalencia/types';
import { cn } from '../../lib/equivalencia/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';

interface BreakEvenCardProps {
  breakEven: BreakEvenResult;
  targetPlus10: { netNeeded: number; grossNeeded: number };
  targetPlus20: { netNeeded: number; grossNeeded: number };
  onSimulateNet: (netValue: number) => void;
}

export function BreakEvenCard({
  breakEven,
  targetPlus10,
  targetPlus20,
  onSimulateNet,
}: BreakEvenCardProps) {
  const [goal, setGoal] = React.useState<'0' | '10' | '20'>('0');

  const activeTarget =
    goal === '10'
      ? { label: '+10% no pacote total', net: targetPlus10.netNeeded, gross: targetPlus10.grossNeeded }
      : goal === '20'
        ? { label: '+20% no pacote total', net: targetPlus20.netNeeded, gross: targetPlus20.grossNeeded }
        : { label: 'empatar no pacote total', net: breakEven.netNeededTotal, gross: breakEven.grossNeededTotal };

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
            onClick={() => onSimulateNet(activeTarget.net)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            Simular {goal === '0' ? 'ponto de equilíbrio' : `meta +${goal}%`}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        {/* Metas de negociação (+0%, +10%, +20%) */}
        <div className="rounded-xl border border-emerald-200/70 bg-white/90 p-3 dark:border-emerald-900/50 dark:bg-slate-900/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
              <Handshake className="h-3.5 w-3.5" />
              Meta de negociação (contraproposta)
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              {(
                [
                  { id: '0', label: 'Empate' },
                  { id: '10', label: '+10%' },
                  { id: '20', label: '+20%' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setGoal(item.id);
                    const val =
                      item.id === '10'
                        ? targetPlus10.netNeeded
                        : item.id === '20'
                          ? targetPlus20.netNeeded
                          : breakEven.netNeededTotal;
                    onSimulateNet(val);
                  }}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                    goal === item.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            Para {activeTarget.label}, peça{' '}
            <strong className="font-mono font-semibold text-slate-950 tabular-nums dark:text-white">
              {formatBRL(activeTarget.gross)} brutos
            </strong>{' '}
            <span className="text-slate-500 dark:text-slate-400">
              ({formatBRL(activeTarget.net)} líquidos em folha).
            </span>
          </p>
        </div>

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
