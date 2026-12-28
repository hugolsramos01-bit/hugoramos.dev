import * as React from 'react';
import { MotionConfig } from 'framer-motion';
import { Calculator, Moon, RotateCcw, Sparkles, Sun } from 'lucide-react';
import {
  buildContextualInsights,
  buildScenarioRows,
  calculateAnnualEquivalent,
  calculateBreakEven,
  calculateMonthlyEquivalent,
  calculateNetForMultiplier,
} from '../../lib/equivalencia/engine';
import {
  buildSummaryText,
  decodeStateFromSearchParams,
  encodeStateToSearchParams,
  exportScenariosToCsv,
  formatBRL,
  formatPercent,
  formatSignedBRL,
} from '../../lib/equivalencia/format';
import { SCENARIO_NET_VALUES } from '../../lib/equivalencia/taxRules2026';
import {
  DEFAULT_STATE,
  type CltBenefitsConfig,
  type CommissionedConfig,
  type SalaryMode,
  type SimulatorState,
  type ThemeMode,
} from '../../lib/equivalencia/types';
import { BenefitsConfigCard } from './BenefitsConfigCard';
import { BreakEvenCard } from './BreakEvenCard';
import { ChartsSection } from './ChartsSection';
import { EquivalenceHeroCard } from './EquivalenceHeroCard';
import { MethodologyCard } from './MethodologyCard';
import { PayslipCard } from './PayslipCard';
import { SalarySliderCard } from './SalarySliderCard';
import { ScenarioTableCard } from './ScenarioTableCard';

const STORAGE_KEY = 'equivalencia-clt-2026-state-v1';
const THEME_STORAGE_KEY = 'equivalencia-theme-v1';

export function EquivalenciaApp() {
  const [state, setState] = React.useState<SimulatorState>(DEFAULT_STATE);
  const [theme, setTheme] = React.useState<ThemeMode>('light');
  const [hydrated, setHydrated] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [shared, setShared] = React.useState(false);
  const [showCompactBar, setShowCompactBar] = React.useState(false);
  const heroSentinelRef = React.useRef<HTMLDivElement | null>(null);

  // Carrega tema, URL params e LocalStorage no cliente
  React.useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setTheme(savedTheme);
        document.documentElement.classList.toggle('dark', savedTheme === 'dark');
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setTheme('dark');
        document.documentElement.classList.add('dark');
      }

      const fromUrl = decodeStateFromSearchParams(
        window.location.search,
        DEFAULT_STATE,
      );
      if (fromUrl) {
        setState(fromUrl);
      } else {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SimulatorState>;
          setState({
            ...DEFAULT_STATE,
            ...parsed,
            comparisonBasis: parsed.comparisonBasis ?? 'total',
            commissioned: {
              ...DEFAULT_STATE.commissioned,
              ...(parsed.commissioned ?? {}),
            },
            clt: {
              ...DEFAULT_STATE.clt,
              ...(parsed.clt ?? {}),
              // FGTS é obrigatório por lei em CLT — nunca restaura desligado
              fgts: { enabled: true },
            },
          });
        }
      }
    } catch {
      // Ignora falhas de LocalStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignora quota errors
    }
  }, [state, hydrated]);

  React.useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignora
    }
  }, [theme, hydrated]);

  React.useEffect(() => {
    const el = heroSentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowCompactBar(!entry.isIntersecting),
      { threshold: 0, rootMargin: '-56px 0px 0px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hydrated]);

  const monthly = React.useMemo(
    () => calculateMonthlyEquivalent(state),
    [state],
  );
  const annual = React.useMemo(
    () => calculateAnnualEquivalent(state),
    [state],
  );
  const breakEven = React.useMemo(() => calculateBreakEven(state), [state]);
  const targetPlus10 = React.useMemo(
    () => calculateNetForMultiplier(state, 1.1),
    [state],
  );
  const targetPlus20 = React.useMemo(
    () => calculateNetForMultiplier(state, 1.2),
    [state],
  );
  const scenarioRows = React.useMemo(
    () => buildScenarioRows(state, SCENARIO_NET_VALUES),
    [state],
  );
  const insights = React.useMemo(
    () =>
      buildContextualInsights(
        monthly,
        annual,
        breakEven,
        formatBRL,
        state.periodView,
      ),
    [monthly, annual, breakEven, state.periodView],
  );

  const handleModeChange = (nextMode: SalaryMode) => {
    if (nextMode === state.salaryMode) return;
    // Preserva a remuneração econômica correspondente ao alternar bruto ↔ líquido
    const convertedValue =
      nextMode === 'gross'
        ? monthly.payslip.grossSalary
        : monthly.payslip.netSalary;
    setState((prev) => ({
      ...prev,
      salaryMode: nextMode,
      salaryValue: convertedValue,
    }));
  };

  const handleCommissionedChange = (patch: Partial<CommissionedConfig>) => {
    setState((prev) => ({
      ...prev,
      commissioned: { ...prev.commissioned, ...patch },
    }));
  };

  const handleCltChange = (patch: Partial<CltBenefitsConfig>) => {
    setState((prev) => ({
      ...prev,
      clt: { ...prev.clt, ...patch },
    }));
  };

  const handleReset = () => {
    setState(DEFAULT_STATE);
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleCopySummary = async () => {
    const text = buildSummaryText(state, monthly, annual, breakEven);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback silencioso
    }
  };

  const handleShareLink = async () => {
    const query = encodeStateToSearchParams(state);
    const url = `${window.location.origin}${window.location.pathname}?${query}`;
    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      window.history.replaceState({}, '', `?${query}`);
    }
  };

  const handleExportCsv = () => {
    const csv = exportScenariosToCsv(scenarioRows);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'equivalencia-salarios-ti-2026.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSimulateNet = (netValue: number) => {
    setState((prev) => ({
      ...prev,
      salaryMode: 'net',
      salaryValue: netValue,
    }));
  };

  const handleSelectScenario = (netValue: number) => {
    setState((prev) => ({
      ...prev,
      salaryMode: 'net',
      salaryValue: netValue,
    }));
  };

  const correspondingOtherValue =
    state.salaryMode === 'net'
      ? monthly.payslip.grossSalary
      : monthly.payslip.netSalary;

  const breakEvenInCurrentMode =
    state.salaryMode === 'net'
      ? breakEven.netNeededTotal
      : breakEven.grossNeededTotal;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#f6f7f9] text-slate-900 transition-colors duration-200 dark:bg-[#090d16] dark:text-slate-100">
        {/* Cabeçalho compacto */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090d16]/85">
          <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm dark:bg-emerald-600">
                <Calculator className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold tracking-tight text-slate-950 dark:text-white">
                    Equivalência
                  </span>
                  <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-500 sm:inline-flex dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400">
                    Regras tributárias 2026
                  </span>
                </div>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  Comissionado × TI CLT
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Restaurar valores iniciais"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Restaurar</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Barra compacta fixa (aparece somente quando o Hero sai da tela) */}
        {showCompactBar && (
          <div className="sticky top-14 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#090d16]/95">
            <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400">
                  Equivalência ({state.periodView === 'annual' ? 'anual' : 'mensal'}):
                </span>
                <strong className="font-mono text-sm font-semibold text-slate-950 tabular-nums dark:text-white">
                  {formatBRL(
                    state.periodView === 'annual'
                      ? annual.clt.totalEconomic
                      : monthly.clt.equivalenciaTotal,
                  )}
                </strong>
                <span
                  className={
                    (state.periodView === 'annual'
                      ? annual.winner
                      : monthly.winner) === 'clt'
                      ? 'rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 tabular-nums dark:bg-emerald-950/70 dark:text-emerald-300'
                      : 'rounded-full bg-rose-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-700 tabular-nums dark:bg-rose-950/70 dark:text-rose-300'
                  }
                >
                  {formatSignedBRL(
                    state.periodView === 'annual'
                      ? annual.diffAnnual
                      : monthly.diffTotal,
                  )}{' '}
                  (
                  {formatPercent(
                    state.periodView === 'annual'
                      ? annual.diffAnnualPercent
                      : monthly.diffTotalPercent,
                    true,
                  )}
                  )
                </span>
              </div>
              <div className="hidden items-center gap-3 text-slate-500 sm:flex dark:text-slate-400">
                <span>
                  Líquido TI:{' '}
                  <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                    {formatBRL(monthly.payslip.netSalary)}
                  </strong>
                </span>
                <span>
                  Empate:{' '}
                  <strong className="font-mono text-emerald-700 tabular-nums dark:text-emerald-400">
                    {formatBRL(breakEven.netNeededTotal)}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard principal — 40% controles / 60% resultados em desktop */}
        <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Coluna esquerda: simulador e controles (5/12 ≈ 41%) */}
            <div className="space-y-4 lg:col-span-5">
              <SalarySliderCard
                mode={state.salaryMode}
                value={state.salaryValue}
                correspondingOtherValue={correspondingOtherValue}
                breakEvenValueInCurrentMode={breakEvenInCurrentMode}
                onModeChange={handleModeChange}
                onValueChange={(salaryValue) =>
                  setState((prev) => ({ ...prev, salaryValue }))
                }
              />

              {/* Resultado principal visível logo abaixo do slider no mobile */}
              <div className="lg:hidden">
                <EquivalenceHeroCard
                  periodView={state.periodView}
                  comparisonBasis={state.comparisonBasis}
                  monthly={monthly}
                  annual={annual}
                  copied={copied}
                  shared={shared}
                  onPeriodChange={(periodView) =>
                    setState((prev) => ({ ...prev, periodView }))
                  }
                  onComparisonBasisChange={(comparisonBasis) =>
                    setState((prev) => ({ ...prev, comparisonBasis }))
                  }
                  onCopySummary={handleCopySummary}
                  onShareLink={handleShareLink}
                  onExportCsv={handleExportCsv}
                />
              </div>

              <BenefitsConfigCard
                commissioned={state.commissioned}
                clt={state.clt}
                fgtsMonthly={monthly.payslip.fgtsMonthly}
                onCommissionedChange={handleCommissionedChange}
                onCltChange={handleCltChange}
              />
            </div>

            {/* Coluna direita: resultados em tempo real (7/12 ≈ 59%) */}
            <div className="space-y-4 lg:col-span-7">
              <div ref={heroSentinelRef} className="hidden lg:block">
                <EquivalenceHeroCard
                  periodView={state.periodView}
                  comparisonBasis={state.comparisonBasis}
                  monthly={monthly}
                  annual={annual}
                  copied={copied}
                  shared={shared}
                  onPeriodChange={(periodView) =>
                    setState((prev) => ({ ...prev, periodView }))
                  }
                  onComparisonBasisChange={(comparisonBasis) =>
                    setState((prev) => ({ ...prev, comparisonBasis }))
                  }
                  onCopySummary={handleCopySummary}
                  onShareLink={handleShareLink}
                  onExportCsv={handleExportCsv}
                />
              </div>

              {/* Insights determinísticos (exatamente 4 itens — grid 2x2 limpo) */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/90">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Resumo contextual ({state.periodView === 'annual' ? 'anual' : 'mensal'})
                </div>
                <ul className="grid grid-cols-1 gap-1.5 text-xs leading-relaxed text-slate-600 sm:grid-cols-2 dark:text-slate-300">
                  {insights.map((text, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-slate-800/50"
                    >
                      {text}
                    </li>
                  ))}
                </ul>
              </div>

              <BreakEvenCard
                breakEven={breakEven}
                targetPlus10={targetPlus10}
                targetPlus20={targetPlus20}
                onSimulateNet={handleSimulateNet}
              />

              <PayslipCard monthly={monthly} />

              <ChartsSection
                state={state}
                monthly={monthly}
                breakEven={breakEven}
                isDark={theme === 'dark'}
              />
            </div>
          </div>

          {/* Seções de largura total abaixo */}
          <div className="mt-5 space-y-4">
            <ScenarioTableCard
              rows={scenarioRows}
              selectedNet={monthly.payslip.netSalary}
              breakEvenNet={breakEven.netNeededTotal}
              onSelectScenario={handleSelectScenario}
            />

            <MethodologyCard />
          </div>

          <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-4 text-[11px] text-slate-400 dark:border-slate-800/70 dark:text-slate-500">
            <span>
              Equivalência — cálculo local no navegador, sem envio de dados.
            </span>
            <span>
              Estimativa baseada em INSS/IRRF 2026 (Lei nº 15.270/2025) e CCT TI-PE 2026/2027.
            </span>
          </footer>
        </main>
      </div>
    </MotionConfig>
  );
}
