import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  calculateMonthlyEquivalent,
} from '../../lib/equivalencia/engine';
import { formatBRL, formatBRLCompact } from '../../lib/equivalencia/format';
import type {
  BreakEvenResult,
  MonthlyEquivalentResult,
  SimulatorState,
} from '../../lib/equivalencia/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';

interface ChartsSectionProps {
  state: SimulatorState;
  monthly: MonthlyEquivalentResult;
  breakEven: BreakEvenResult;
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
  const maxBar = Math.max(commTotal, cltTotal, 1000) * 1.12;

  const otherClt =
    monthly.benefits.cashBenefits +
    monthly.benefits.daycareAllowance +
    monthly.benefits.glassesAllowance +
    monthly.benefits.transportAllowance +
    monthly.benefits.educationAllowance;

  const comparisonData = [
    {
      name: 'Comissionado',
      liquido: monthly.commissioned.netSalary,
      va: monthly.commissioned.mealAllowance,
      saude: monthly.commissioned.healthAllowance,
      fgts: 0,
      outros: monthly.commissioned.otherBenefits,
      total: commTotal,
    },
    {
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
    },
  ];

  const donutData = [
    {
      name: 'Salário líquido',
      value: Math.max(
        0,
        monthly.payslip.netSalary -
          monthly.benefits.otherDiscountsPending -
          monthly.benefits.medicalCopay,
      ),
      color: netColor,
    },
    { name: 'VA / VR', value: monthly.benefits.mealAllowance, color: COLORS.meal },
    { name: 'Auxílio-saúde', value: monthly.benefits.healthAllowance, color: COLORS.health },
    { name: 'FGTS', value: monthly.benefits.fgts, color: COLORS.fgts },
    { name: 'Outros benefícios', value: otherClt, color: COLORS.other },
  ].filter((item) => item.value > 0);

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
    <div className="grid grid-cols-1 gap-4">
      {/* Barras horizontais empilhadas */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Comparativo de composição mensal</CardTitle>
              <CardDescription>Mesma escala para comparar os dois regimes</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: netColor }} />
                Líquido
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-600" />
                VA/VR
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-violet-600" />
                Saúde
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
                FGTS
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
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
                  margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                  barSize={28}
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
                    width={92}
                    tick={{ fontSize: 12, fill: tickColor, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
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
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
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
            <span className="text-slate-500 dark:text-slate-400">
              Comissionado: <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">{formatBRL(commTotal)}</strong>
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              TI CLT: <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">{formatBRL(cltTotal)}</strong>
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Donut + Evolução lado a lado em telas médias */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Composição em TI</CardTitle>
            <CardDescription>Participação de cada parcela no total mensal</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="relative h-52 w-full">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={80}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {donutData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => [
                        `${formatBRL(Number(val))} (${cltTotal > 0 ? ((Number(val) / cltTotal) * 100).toFixed(1) : '0'}%)`,
                        '',
                      ]}
                      contentStyle={{
                        backgroundColor: isDark ? '#0f172a' : '#ffffff',
                        borderColor: isDark ? '#334155' : '#e2e8f0',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Total
                </span>
                <span className="font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-white">
                  {formatBRLCompact(cltTotal)}
                </span>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              {donutData.map((entry) => (
                <span key={entry.name} className="inline-flex items-center gap-1">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: entry.color }}
                  />
                  <span>
                    {entry.name}{' '}
                    <strong className="font-mono font-medium text-slate-700 tabular-nums dark:text-slate-300">
                      {cltTotal > 0
                        ? `${((entry.value / cltTotal) * 100).toFixed(0)}%`
                        : '0%'}
                    </strong>
                  </span>
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Evolução da equivalência</CardTitle>
            <CardDescription>Equivalência TI × líquido informado vs. comissionado</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-52 w-full">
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
                    <ReferenceLine
                      y={commTotal}
                      stroke={COLORS.comm}
                      strokeDasharray="4 4"
                    />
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
                    {breakEven.netNeededTotal >= 3000 &&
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
            <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-0.5 w-3 rounded bg-emerald-600" />
                Equivalência TI
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-0.5 w-3 border-t border-dashed border-slate-500" />
                Comissionado
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full" style={{ background: netColor }} />
                Atual
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                Empate
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
