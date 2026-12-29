import { netToGross } from '../../lib/equivalencia/engine';
import { formatBRL, formatPercent, formatSignedBRL } from '../../lib/equivalencia/format';
import type { ScenarioRow } from '../../lib/equivalencia/types';
import { cn } from '../../lib/equivalencia/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';

interface ScenarioTableCardProps {
  rows: ScenarioRow[];
  selectedNet: number;
  breakEvenNet: number;
  compareEnabled: boolean;
  onSelectScenario: (netValue: number) => void;
}

export function ScenarioTableCard({
  rows,
  selectedNet,
  breakEvenNet,
  compareEnabled,
  onSelectScenario,
}: ScenarioTableCardProps) {
  let closestRowNet = rows[0]?.targetNet ?? 0;
  let minDiff = Number.POSITIVE_INFINITY;
  for (const row of rows) {
    const d = Math.abs(row.targetNet - breakEvenNet);
    if (d < minDiff) {
      minDiff = d;
      closestRowNet = row.targetNet;
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Tabela de cenários salariais</CardTitle>
            <CardDescription>
              {compareEnabled
                ? 'Faixas CLT comparadas ao comissionado selecionado • clique em uma linha para simular.'
                : 'Faixas CLT de R$ 4.000 a R$ 10.000 líquidos • clique em uma linha para simular.'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0 pb-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/90 text-[11px] font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/90 dark:text-slate-400">
                <th className="sticky left-0 z-10 bg-slate-50 py-2.5 pl-5 pr-3 dark:bg-slate-800">Líquido CLT</th>
                <th className="px-3 py-2.5">Bruto CLT</th>
                <th className="px-3 py-2.5 text-right">INSS</th>
                <th className="px-3 py-2.5 text-right">IRRF</th>
                <th className="px-3 py-2.5 text-right">Benefícios</th>
                <th className="px-3 py-2.5 text-right">FGTS</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Pacote total</th>
                {!compareEnabled && (
                  <th className="py-2.5 pl-3 pr-5 text-right">Equiv. comiss. (bruto)</th>
                )}
                {compareEnabled && (
                  <>
                    <th className="px-3 py-2.5 text-right">Diferença</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">%</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums dark:divide-slate-800/70">
              {rows.map((row) => {
                const isBreakEven = compareEnabled && row.targetNet === closestRowNet;
                const isSelected = Math.abs(row.targetNet - selectedNet) < 25;
                const isPositive = row.diffMonthly > 0.01;
                const isNegative = row.diffMonthly < -0.01;

                return (
                  <tr
                    key={row.targetNet}
                    onClick={() => onSelectScenario(row.targetNet)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectScenario(row.targetNet);
                      }
                    }}
                    className={cn(
                      'cursor-pointer transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-400 dark:hover:bg-slate-800/50',
                      isBreakEven &&
                        'bg-emerald-50/60 hover:bg-emerald-50 dark:bg-emerald-950/25 dark:hover:bg-emerald-950/40',
                      isSelected &&
                        'ring-1 ring-inset ring-slate-900/20 dark:ring-emerald-500/40',
                    )}
                  >
                    <td
                      className={cn(
                        'sticky left-0 z-10 py-2.5 pl-5 pr-3 font-semibold text-slate-900 dark:text-slate-100',
                        isBreakEven
                          ? 'bg-emerald-50 dark:bg-[#0c211c]'
                          : 'bg-white dark:bg-slate-900',
                      )}
                    >
                      <span>{formatBRL(row.targetNet)}</span>
                      {isBreakEven && (
                        <span className="ml-2 inline-flex rounded bg-emerald-100 px-1.5 py-0.5 font-sans text-[10px] font-medium text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                          Empate
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                      {formatBRL(row.grossSalary)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-500 dark:text-slate-400">
                      {formatBRL(row.inss)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-500 dark:text-slate-400">
                      {formatBRL(row.irrf)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-amber-700 dark:text-amber-400">
                      {formatBRL(row.benefits)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-blue-700 dark:text-blue-400">
                      {formatBRL(row.fgts)}
                    </td>
                    <td className="py-2.5 pl-3 pr-5 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {formatBRL(row.equivalentTotal)}
                    </td>
                    {!compareEnabled && (
                      <td className="py-2.5 pl-3 pr-5 text-right font-medium text-emerald-700 dark:text-emerald-400">
                        {formatBRL(netToGross(row.equivalentTotal))}
                      </td>
                    )}
                    {compareEnabled && (
                      <>
                        <td
                          className={cn(
                            'px-3 py-2.5 text-right font-medium',
                            isPositive && 'text-emerald-700 dark:text-emerald-400',
                            isNegative && 'text-rose-600 dark:text-rose-400',
                          )}
                        >
                          {formatSignedBRL(row.diffMonthly)}
                        </td>
                        <td
                          className={cn(
                            'py-2.5 pl-3 pr-5 text-right font-medium',
                            isPositive && 'text-emerald-700 dark:text-emerald-400',
                            isNegative && 'text-rose-600 dark:text-rose-400',
                          )}
                        >
                          {formatPercent(row.diffPercent, true)}
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
