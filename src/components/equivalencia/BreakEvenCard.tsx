import * as React from 'react';
import { Target, ArrowRight, Handshake } from 'lucide-react';
import { formatBRL } from '../../lib/equivalencia/format';
import type { BreakEvenResult } from '../../lib/equivalencia/types';
import { cn } from '../../lib/equivalencia/utils';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';

interface BreakEvenCardProps {
  breakEven: BreakEvenResult;
  targetPlus10: { netNeeded: number; grossNeeded: number };
  targetPlus20: { netNeeded: number; grossNeeded: number };
  onSimulateTarget: (netValue: number, grossValue: number) => void;
}

export function BreakEvenCard({
  breakEven,
  targetPlus10,
  targetPlus20,
  onSimulateTarget,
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
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/80">
              <Target className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            </div>
            <CardTitle>Quanto preciso ganhar em TI para empatar?</CardTitle>
          </div>

          <button
            type="button"
            onClick={() => onSimulateTarget(activeTarget.net, activeTarget.gross)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            Simular {goal === '0' ? 'empate' : `+${goal}%`}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-1">
        {/* Bloco principal: Meta de negociação */}
        <div className="rounded-xl border border-emerald-200/70 bg-white/90 p-3.5 dark:border-emerald-900/50 dark:bg-slate-900/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
              <Handshake className="h-3.5 w-3.5" />
              Meta de negociação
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
                    const target =
                      item.id === '10'
                        ? { net: targetPlus10.netNeeded, gross: targetPlus10.grossNeeded }
                        : item.id === '20'
                          ? { net: targetPlus20.netNeeded, gross: targetPlus20.grossNeeded }
                          : { net: breakEven.netNeededTotal, gross: breakEven.grossNeededTotal };
                    onSimulateTarget(target.net, target.gross);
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

          <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Para {activeTarget.label}, peça{' '}
            <strong className="font-mono font-semibold text-slate-950 tabular-nums dark:text-white">
              {formatBRL(activeTarget.gross)} brutos
            </strong>{' '}
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ({formatBRL(activeTarget.net)} líquidos em folha).
            </span>
          </p>
        </div>

        {/* Lista compacta de 3 linhas (sem repetir o cenário ativo) */}
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/70 bg-white/80 text-xs dark:divide-slate-800/80 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center justify-between gap-2 px-3.5 py-2">
            <span className="text-slate-600 dark:text-slate-300">
              Empate sem FGTS
            </span>
            <span className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
              <strong>{formatBRL(breakEven.netNeededWithoutFgts)}</strong>{' '}
              <span className="text-[11px] text-slate-400">
                líq. ({formatBRL(breakEven.grossNeededWithoutFgts)} bruto)
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 px-3.5 py-2">
            <span className="text-slate-600 dark:text-slate-300">
              Somente salário + VA/VR
            </span>
            <span className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
              <strong>{formatBRL(breakEven.netNeededSalaryAndMealOnly)}</strong>{' '}
              <span className="text-[11px] text-slate-400">
                líq. ({formatBRL(breakEven.grossNeededSalaryAndMealOnly)} bruto)
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 px-3.5 py-2">
            <span className="text-slate-600 dark:text-slate-300">
              Empate anualizado (13º + férias)
            </span>
            <span className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
              <strong>{formatBRL(breakEven.annualNetNeeded)}</strong>{' '}
              <span className="text-[11px] text-slate-400">
                líq./mês ({formatBRL(breakEven.annualGrossNeeded)} bruto)
              </span>
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
