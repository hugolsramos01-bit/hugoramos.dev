import * as React from 'react';
import { MotionConfig } from 'framer-motion';
import { Calculator, Moon, RotateCcw, Sun } from 'lucide-react';
import {
  buildScenarioRows,
  calculateAnnualEquivalent,
  calculateBreakEven,
  calculateMonthlyEquivalent,
  grossToNet,
  netToGross,
} from '../../lib/equivalencia/engine';
import {
  buildSummaryText,
  decodeStateFromSearchParams,
  encodeStateToSearchParams,
  exportScenariosToCsv,
  formatBRL,
} from '../../lib/equivalencia/format';
import { SCENARIO_NET_VALUES } from '../../lib/equivalencia/taxRules2026';
import {
  DEFAULT_STATE,
  type CalcDirection,
  type CltBenefitsConfig,
  type SalaryMode,
  type SimulatorState,
  type ThemeMode,
} from '../../lib/equivalencia/types';
import { BenefitsConfigCard } from './BenefitsConfigCard';
import { ChartsSection } from './ChartsSection';
import { EquivalenceHeroCard } from './EquivalenceHeroCard';
import { MethodologyCard } from './MethodologyCard';
import { PayslipCard } from './PayslipCard';
import { SalarySliderCard } from './SalarySliderCard';
import { ScenarioTableCard } from './ScenarioTableCard';

const STORAGE_KEY = 'equivalencia-clt-2026-state-v4';
const THEME_STORAGE_KEY = 'equivalencia-theme-v1';

export function EquivalenciaApp() {
  const [state, setState] = React.useState<SimulatorState>(DEFAULT_STATE);
  const [theme, setTheme] = React.useState<ThemeMode>('light');
  const [hydrated, setHydrated] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [shared, setShared] = React.useState(false);
  const [showCompactBar, setShowCompactBar] = React.useState(false);
  const heroSentinelRef = React.useRef<HTMLDivElement | null>(null);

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
            calcDirection: parsed.calcDirection ?? 'clt_to_comm',
            comparisonBasis: parsed.comparisonBasis ?? 'total',
            commissioned: {
              ...DEFAULT_STATE.commissioned,
              ...(parsed.commissioned ?? {}),
            },
            clt: {
              ...DEFAULT_STATE.clt,
              ...(parsed.clt ?? {}),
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

  const isReverse = state.calcDirection === 'comm_to_clt';

  // Estado efetivo para o motor:
  // - Em CLT → Comissionado: usa diretamente state.salaryValue (bruto/líquido CLT).
  // - Em Comissionado → CLT: converte o comissionado informado em líquido e encontra o
  //   salário CLT exato que iguala esse valor segundo o critério selecionado.
  const effectiveState = React.useMemo<SimulatorState>(() => {
    if (!isReverse) return state;

    const commGross =
      state.salaryMode === 'gross'
        ? state.salaryValue
        : netToGross(state.salaryValue);
    const commNet =
      state.salaryMode === 'net'
        ? state.salaryValue
        : grossToNet(commGross).netSalary;

    const stateWithComm: SimulatorState = {
      ...state,
      commissioned: {
        ...state.commissioned,
        salaryMode: 'gross',
        grossSalary: commGross,
        netSalary: commNet,
        mealAllowance: 0,
        healthAllowance: 0,
        otherBenefits: 0,
      },
    };

    const be = calculateBreakEven({
      ...stateWithComm,
      clt: {
        ...stateWithComm.clt,
        fgts: { enabled: state.comparisonBasis === 'total' },
      },
    });

    const targetCltNet =
      state.comparisonBasis === 'cash'
        ? commNet
        : state.comparisonBasis === 'expanded'
          ? be.netNeededWithoutFgts
          : be.netNeededTotal;

    return {
      ...stateWithComm,
      salaryMode: 'net',
      salaryValue: targetCltNet,
    };
  }, [state, isReverse]);

  const monthly = React.useMemo(
    () => calculateMonthlyEquivalent(effectiveState),
    [effectiveState],
  );
  const annual = React.useMemo(
    () => calculateAnnualEquivalent(effectiveState),
    [effectiveState],
  );
  const breakEven = React.useMemo(
    () => calculateBreakEven(effectiveState),
    [effectiveState],
  );
  const scenarioRows = React.useMemo(
    () => buildScenarioRows(effectiveState, SCENARIO_NET_VALUES),
    [effectiveState],
  );

  // Valor exibido do "outro lado" abaixo do número grande do slider
  const correspondingOtherValue = React.useMemo(() => {
    if (isReverse) {
      return state.salaryMode === 'net'
        ? netToGross(state.salaryValue)
        : grossToNet(state.salaryValue).netSalary;
    }
    return state.salaryMode === 'net'
      ? monthly.payslip.grossSalary
      : monthly.payslip.netSalary;
  }, [isReverse, state.salaryMode, state.salaryValue, monthly]);

  const handleDirectionChange = (nextDirection: CalcDirection) => {
    if (nextDirection === state.calcDirection) return;
    if (nextDirection === 'comm_to_clt') {
      // Ao ir para Comissionado → CLT, pré-carrega o bruto comissionado equivalente
      setState((prev) => ({
        ...prev,
        calcDirection: 'comm_to_clt',
        salaryMode: 'gross',
        salaryValue: Math.round(monthly.clt.equivalenciaTotal > 0 ? netToGross(monthly.clt.equivalenciaTotal) : 6753),
      }));
    } else {
      // Ao voltar para TI CLT → Comissionado, mantém o CLT correspondente
      setState((prev) => ({
        ...prev,
        calcDirection: 'clt_to_comm',
        salaryMode: 'gross',
        salaryValue: Math.round(monthly.payslip.grossSalary),
      }));
    }
  };

  const handleModeChange = (nextMode: SalaryMode) => {
    if (nextMode === state.salaryMode) return;
    const converted =
      nextMode === 'gross'
        ? isReverse
          ? netToGross(state.salaryValue)
          : monthly.payslip.grossSalary
        : isReverse
          ? grossToNet(state.salaryValue).netSalary
          : monthly.payslip.netSalary;
    setState((prev) => ({
      ...prev,
      salaryMode: nextMode,
      salaryValue: converted,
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
    const text = buildSummaryText(effectiveState, monthly, annual, breakEven);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback silencioso
    }
  };

  const handleShareLink = async () => {
    const query = encodeStateToSearchParams(effectiveState);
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

  const handleSelectScenario = (netValue: number) => {
    setState((prev) => ({
      ...prev,
      calcDirection: 'clt_to_comm',
      salaryMode: 'net',
      salaryValue: netValue,
    }));
  };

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

        {/* Barra compacta fixa */}
        {showCompactBar && (
          <div className="sticky top-14 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#090d16]/95">
            <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400">
                  {isReverse ? 'Bruto CLT equiv.:' : 'Pacote total (CLT):'}
                </span>
                <strong className="font-mono text-sm font-semibold text-slate-950 tabular-nums dark:text-white">
                  {formatBRL(
                    isReverse
                      ? monthly.payslip.grossSalary
                      : monthly.clt.equivalenciaTotal,
                  )}
                </strong>
              </div>
              <div className="hidden items-center gap-3 text-slate-500 sm:flex dark:text-slate-400">
                <span>
                  Líquido CLT:{' '}
                  <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                    {formatBRL(monthly.payslip.netSalary)}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard principal — 40% controles / 60% resultados em desktop */}
        <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Coluna esquerda */}
            <div className="space-y-4 lg:col-span-5">
              <SalarySliderCard
                direction={state.calcDirection}
                mode={state.salaryMode}
                value={state.salaryValue}
                correspondingOtherValue={correspondingOtherValue}
                onDirectionChange={handleDirectionChange}
                onModeChange={handleModeChange}
                onValueChange={(salaryValue) =>
                  setState((prev) => ({ ...prev, salaryValue }))
                }
              />

              {/* Resultado principal no mobile */}
              <div className="lg:hidden">
                <EquivalenceHeroCard
                  direction={state.calcDirection}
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
                clt={state.clt}
                fgtsMonthly={monthly.payslip.fgtsMonthly}
                onCltChange={handleCltChange}
              />
            </div>

            {/* Coluna direita */}
            <div className="space-y-4 lg:col-span-7">
              <div ref={heroSentinelRef} className="hidden lg:block">
                <EquivalenceHeroCard
                  direction={state.calcDirection}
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

              <PayslipCard
                monthly={monthly}
                comparisonBasis={state.comparisonBasis}
                compareEnabled={isReverse}
              />
            </div>
          </div>

          {/* Seções de largura total abaixo */}
          <div className="mt-5 space-y-4">
            <ChartsSection
              state={effectiveState}
              monthly={monthly}
              breakEven={breakEven}
              compareEnabled={isReverse}
              isDark={theme === 'dark'}
            />

            <ScenarioTableCard
              rows={scenarioRows}
              selectedNet={monthly.payslip.netSalary}
              breakEvenNet={breakEven.netNeededTotal}
              compareEnabled={isReverse}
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
