import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { calculateMonthlyEquivalent } from '../../lib/equivalencia/engine';
import { formatBRL, formatBRLCompact } from '../../lib/equivalencia/format';
import type {
  BreakEvenResult,
  MonthlyEquivalentResult,
  SimulatorState,
} from '../../lib/equivalencia/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';

interface ChartsSectionProps {
  state: SimulatorState;
  monthly: MonthlyEquivalentResult;
  breakEven: BreakEvenResult;
  compareEnabled: boolean;
  isDark: boolean;
}

const COLORS = {
  net: '#0f172a',
  netDark: '#e2e8f0',
  meal: '#d97706', // amber
  health: '#7c3aed', // violet
  fgts: '#2563eb', // blue
  other: '#059669', // emerald
  comm: '#64748b', // slate
};

export function ChartsSection({
  state,
  monthly,
  breakEven,
  compareEnabled,
  isDark,
}: ChartsSectionProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const netColor = isDark ? COLORS.netDark : COLORS.net;
  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

  const commTotal = monthly.commissioned.equivalenciaTotal;
  const cltTotal = monthly.clt.equivalenciaTotal;
  const maxBar = Math.max(compareEnabled ? commTotal : 0, cltTotal, 1000) * 1.12;

  const otherClt =
    monthly.benefits.cashBenefits +
    monthly.benefits.daycareAllowance +
    monthly.benefits.glassesAllowance +
    monthly.benefits.transportAllowance +
    monthly.benefits.educationAllowance;

  const cltRow = {
    name: 'TI CLT',
    liquido: Math.max(
      0,
      monthly.payslip.netSalary -
        monthly.benefits.otherDiscountsPending -
        monthly.benefits.medicalCopay,
    ),
    va: monthly.benefits.mealAllowance,
    saude: monthly.benefits.healthAllowance,
    fgts: monthly.benefits.fgts,
    outros: otherClt,
    total: cltTotal,
  };

  const comparisonData = compareEnabled
    ? [
        {
          name: 'Comissionado',
          liquido: monthly.commissioned.netSalary,
          va: monthly.commissioned.mealAllowance,
          saude: monthly.commissioned.healthAllowance,
          fgts: 0,
          outros: monthly.commissioned.otherBenefits,
          total: commTotal,
        },
        cltRow,
      ]
    : [cltRow];

  const evolutionData = React.useMemo(() => {
    const points: Array<{ net: number; equivalencia: number; comissionado: number }> = [];
    for (let net = 3000; net <= 12000; net += 500) {
      const res = calculateMonthlyEquivalent(state, {
        salaryMode: 'net',
        salaryValue: net,
      });
      points.push({
        net,
        equivalencia: res.clt.equivalenciaTotal,
        comissionado: commTotal,
      });
    }
    return points;
  }, [state, commTotal]);

  const currentNetPoint = Math.min(12000, Math.max(3000, monthly.payslip.netSalary));
  const currentEqAtPoint = monthly.clt.equivalenciaTotal;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {/* Barras horizontais empilhadas */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Comparativo mensal</CardTitle>
            <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm" style={{ background: netColor }} />
                Líquido
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-amber-600" />
                VA/VR
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-violet-600" />
                Saúde
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-blue-600" />
                FGTS
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm bg-emerald-600" />
                Outros
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-44 w-full">
            {mounted && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={comparisonData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 6, bottom: 4 }}
                  barSize={26}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
                  <XAxis
                    type="number"
                    domain={[0, maxBar]}
                    tickFormatter={(v) => formatBRLCompact(v)}
                    tick={{ fontSize: 11, fill: tickColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={88}
                    tick={{ fontSize: 11, fill: tickColor, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{
                      fill: isDark
                        ? 'rgba(148, 163, 184, 0.08)'
                        : 'rgba(15, 23, 42, 0.04)',
                    }}
                    formatter={(val, name) => [
                      formatBRL(Number(val)),
                      name === 'liquido'
                        ? 'Salário líquido'
                        : name === 'va'
                          ? 'VA / VR'
                          : name === 'saude'
                            ? 'Auxílio-saúde'
                            : name === 'fgts'
                              ? 'FGTS'
                              : 'Outros',
                    ]}
                    contentStyle={{
                      backgroundColor: isDark ? '#0f172a' : '#ffffff',
                      borderColor: isDark ? '#334155' : '#e2e8f0',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: isDark ? '#f1f5f9' : '#0f172a',
                      boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                    }}
                    labelStyle={{
                      color: isDark ? '#f8fafc' : '#0f172a',
                      fontWeight: 600,
                      marginBottom: '4px',
                    }}
                  />
                  <Bar dataKey="liquido" stackId="a" fill={netColor} radius={[4, 0, 0, 4]} />
                  <Bar dataKey="va" stackId="a" fill={COLORS.meal} />
                  <Bar dataKey="saude" stackId="a" fill={COLORS.health} />
                  <Bar dataKey="fgts" stackId="a" fill={COLORS.fgts} />
                  <Bar dataKey="outros" stackId="a" fill={COLORS.other} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800/80">
            {compareEnabled ? (
              <span className="text-slate-500 dark:text-slate-400">
                Comissionado:{' '}
                <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                  {formatBRL(commTotal)}
                </strong>
              </span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                Líquido na conta:{' '}
                <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                  {formatBRL(monthly.payslip.netSalary)}
                </strong>
              </span>
            )}
            <span className="text-slate-500 dark:text-slate-400">
              TI CLT:{' '}
              <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                {formatBRL(cltTotal)}
              </strong>
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Evolução da equivalência */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Evolução da equivalência</CardTitle>
            <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-0.5 w-3 rounded bg-emerald-600" />
                TI
              </span>
              {compareEnabled && (
                <>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-0.5 w-3 border-t border-dashed border-slate-500" />
                    Atual
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    Empate
                  </span>
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-44 w-full">
            {mounted && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={evolutionData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="net"
                    type="number"
                    domain={[3000, 12000]}
                    tickFormatter={(v) =>
                      `${(Number(v) / 1000).toFixed(Number(v) % 1000 === 0 ? 0 : 1).replace('.', ',')}k`
                    }
                    tick={{ fontSize: 11, fill: tickColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                    tick={{ fontSize: 11, fill: tickColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    labelFormatter={(v) => `Líquido TI: ${formatBRL(Number(v))}`}
                    formatter={(val, name) => [
                      formatBRL(Number(val)),
                      name === 'equivalencia' ? 'Equivalência TI' : 'Comissionado',
                    ]}
                    contentStyle={{
                      backgroundColor: isDark ? '#0f172a' : '#ffffff',
                      borderColor: isDark ? '#334155' : '#e2e8f0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  {compareEnabled && (
                    <ReferenceLine
                      y={commTotal}
                      stroke={COLORS.comm}
                      strokeDasharray="4 4"
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="equivalencia"
                    stroke="#059669"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                  {monthly.payslip.netSalary >= 3000 &&
                    monthly.payslip.netSalary <= 12000 && (
                      <ReferenceDot
                        x={currentNetPoint}
                        y={currentEqAtPoint}
                        r={5}
                        fill={netColor}
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                    )}
                  {compareEnabled &&
                    breakEven.netNeededTotal >= 3000 &&
                    breakEven.netNeededTotal <= 12000 && (
                      <ReferenceDot
                        x={breakEven.netNeededTotal}
                        y={commTotal}
                        r={4}
                        fill="#059669"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                    )}
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800/80">
            {compareEnabled ? (
              <span className="text-slate-500 dark:text-slate-400">
                Empate:{' '}
                <strong className="font-mono text-emerald-700 tabular-nums dark:text-emerald-400">
                  {formatBRL(breakEven.netNeededTotal)}
                </strong>{' '}
                líq.
              </span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                Pacote total:{' '}
                <strong className="font-mono text-emerald-700 tabular-nums dark:text-emerald-400">
                  {formatBRL(cltTotal)}
                </strong>
              </span>
            )}
            <span className="text-slate-500 dark:text-slate-400">
              Selecionado:{' '}
              <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                {formatBRL(monthly.payslip.netSalary)}
              </strong>
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
