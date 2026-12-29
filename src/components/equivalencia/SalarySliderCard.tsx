import * as React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Target } from 'lucide-react';
import { QUICK_SHORTCUTS, SLIDER_BOUNDS } from '../../lib/equivalencia/taxRules2026';
import { formatBRL, formatBRLCompact } from '../../lib/equivalencia/format';
import type { SalaryMode } from '../../lib/equivalencia/types';
import { cn } from '../../lib/equivalencia/utils';
import { Card, CardContent } from './ui/Card';
import { Slider } from './ui/Slider';
import { InfoTooltip } from './ui/InfoTooltip';

interface SalarySliderCardProps {
  mode: SalaryMode;
  value: number;
  correspondingOtherValue: number;
  breakEvenValueInCurrentMode: number;
  compareEnabled: boolean;
  onModeChange: (mode: SalaryMode) => void;
  onValueChange: (value: number) => void;
  onToggleCompare: () => void;
}

export function SalarySliderCard({
  mode,
  value,
  correspondingOtherValue,
  breakEvenValueInCurrentMode,
  compareEnabled,
  onModeChange,
  onValueChange,
  onToggleCompare,
}: SalarySliderCardProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const [inputText, setInputText] = React.useState(() => String(Math.round(value)));

  React.useEffect(() => {
    setInputText(String(Math.round(value)));
  }, [value]);

  const clampedForSlider = Math.min(
    SLIDER_BOUNDS.max,
    Math.max(SLIDER_BOUNDS.min, value),
  );

  const breakEvenPercent = Math.min(
    100,
    Math.max(
      0,
      ((breakEvenValueInCurrentMode - SLIDER_BOUNDS.min) /
        (SLIDER_BOUNDS.max - SLIDER_BOUNDS.min)) *
        100,
    ),
  );

  const thumbPercent = Math.min(
    100,
    Math.max(
      0,
      ((clampedForSlider - SLIDER_BOUNDS.min) /
        (SLIDER_BOUNDS.max - SLIDER_BOUNDS.min)) *
        100,
    ),
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^\d.,]/g, '');
    setInputText(raw);
    const normalized = raw.replace(/\./g, '').replace(',', '.');
    const parsed = Number(normalized);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 100000) {
      onValueChange(parsed);
    }
  };

  const handleInputBlur = () => {
    const normalized = inputText.replace(/\./g, '').replace(',', '.');
    const parsed = Number(normalized);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setInputText(String(Math.round(value)));
    } else {
      const clamped = Math.min(100000, Math.max(0, Math.round(parsed * 100) / 100));
      onValueChange(clamped);
      setInputText(String(clamped));
    }
  };

  return (
    <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Quanto você ganharia em TI?
              </h2>
              <InfoTooltip content="Ao alternar entre Líquido e Bruto, o motor converte mantendo a mesma remuneração econômica." />
            </div>
          </div>

          <div
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700/80 dark:bg-slate-800/80"
            role="tablist"
            aria-label="Modo de salário"
          >
            {(['net', 'gross'] as const).map((option) => {
              const active = mode === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onModeChange(option)}
                  className={cn(
                    'rounded-[10px] px-3 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400',
                    active
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
                  )}
                >
                  {option === 'net' ? 'Líquido' : 'Bruto'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Valor principal + input sincronizado */}
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <motion.div
              key={`${mode}-${Math.round(value)}`}
              initial={{ opacity: 0.75, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="font-mono text-4xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-[42px] dark:text-white"
            >
              {formatBRL(value)}
            </motion.div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ArrowLeftRight className="h-3.5 w-3.5 text-slate-400" />
              <span>
                {mode === 'net' ? 'Bruto CLT estimado:' : 'Líquido em folha:'}{' '}
                <strong className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                  {formatBRL(correspondingOtherValue)}
                </strong>
              </span>
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Valor exato ({mode === 'net' ? 'líquido' : 'bruto'})
            </span>
            <div className="relative flex items-center">
              <span className="pointer-events-none absolute left-3 text-xs font-medium text-slate-400">
                R$
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={inputText}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                aria-label={`Valor exato do salário ${mode === 'net' ? 'líquido' : 'bruto'}`}
                className="h-9 w-36 rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums transition-colors focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:bg-slate-900 dark:focus:ring-emerald-500/20"
              />
            </div>
          </label>
        </div>

        {/* Slider com tooltip no arrasto e marcador de equilíbrio */}
        <div className="relative mt-8 mb-2 pt-2">
          {isDragging && (
            <div
              className="pointer-events-none absolute -top-7 -translate-x-1/2 rounded-lg bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-medium text-white shadow-md tabular-nums dark:bg-emerald-600"
              style={{ left: `${thumbPercent}%` }}
            >
              {formatBRLCompact(clampedForSlider)}
            </div>
          )}

          {/* Marcador do ponto de equilíbrio (somente quando comparando) */}
          {compareEnabled &&
            breakEvenValueInCurrentMode >= SLIDER_BOUNDS.min &&
            breakEvenValueInCurrentMode <= SLIDER_BOUNDS.max && (
              <button
                type="button"
                onClick={() => onValueChange(breakEvenValueInCurrentMode)}
                title={`Ir para ponto de equilíbrio: ${formatBRL(breakEvenValueInCurrentMode)}`}
                className="group absolute -top-1 z-10 flex -translate-x-1/2 flex-col items-center focus-visible:outline-none"
                style={{ left: `${breakEvenPercent}%` }}
              >
                <span className="h-6 w-0.5 rounded-full bg-emerald-600/80 transition-all group-hover:bg-emerald-500 dark:bg-emerald-400/90" />
              </button>
            )}

          <Slider
            value={[clampedForSlider]}
            min={SLIDER_BOUNDS.min}
            max={SLIDER_BOUNDS.max}
            step={SLIDER_BOUNDS.step}
            onValueChange={([v]) => onValueChange(v)}
            onPointerDown={() => setIsDragging(true)}
            onPointerUp={() => setIsDragging(false)}
            onPointerCancel={() => setIsDragging(false)}
            onBlur={() => setIsDragging(false)}
            aria-label="Simulador de salário de TI"
          />

          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400 tabular-nums dark:text-slate-500">
            <span>{formatBRLCompact(SLIDER_BOUNDS.min)}</span>
            {compareEnabled && (
              <button
                type="button"
                onClick={() => onValueChange(breakEvenValueInCurrentMode)}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
              >
                <Target className="h-3 w-3" />
                Empate: {formatBRLCompact(breakEvenValueInCurrentMode)}
              </button>
            )}
            <span>{formatBRLCompact(SLIDER_BOUNDS.max)}</span>
          </div>
        </div>

        {/* Atalhos rápidos + toggle opcional de comparação */}
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            Atalhos:
          </span>
          {QUICK_SHORTCUTS.map((preset) => {
            const isSelected = Math.abs(value - preset) < 1;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onValueChange(preset)}
                className={cn(
                  'rounded-lg border px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400',
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-emerald-500 dark:bg-emerald-600 dark:text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-slate-600',
                )}
              >
                {formatBRLCompact(preset)}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onToggleCompare}
            className={cn(
              'rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400',
              compareEnabled
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-dashed border-slate-300 bg-transparent text-slate-600 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-800/40',
            )}
          >
            {compareEnabled ? 'Comparando com comissionado ×' : '+ Comparar com comissionado'}
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
