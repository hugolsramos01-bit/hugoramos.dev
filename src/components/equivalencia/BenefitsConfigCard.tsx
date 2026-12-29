import * as React from 'react';
import {
  Baby,
  Briefcase,
  Building2,
  ChevronDown,
  Glasses,
  GraduationCap,
  HeartPulse,
  Laptop,
  Landmark,
  Plus,
  TrainFront,
  Utensils,
  Wallet,
  Wifi,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { grossToNet, netToGross } from '../../lib/equivalencia/engine';
import { formatBRL } from '../../lib/equivalencia/format';
import type {
  BenefitToggle,
  CltBenefitsConfig,
  CommissionedConfig,
} from '../../lib/equivalencia/types';
import { cn } from '../../lib/equivalencia/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Switch } from './ui/Switch';

interface BenefitsConfigCardProps {
  commissioned: CommissionedConfig;
  clt: CltBenefitsConfig;
  fgtsMonthly: number;
  compareEnabled: boolean;
  onToggleCompare: () => void;
  onCommissionedChange: (patch: Partial<CommissionedConfig>) => void;
  onCltChange: (patch: Partial<CltBenefitsConfig>) => void;
}

function MoneyInput({
  value,
  onChange,
  disabled,
  ariaLabel,
  className,
}: {
  value: number;
  onChange: (val: number) => void;
  disabled?: boolean;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div className={cn('relative flex items-center', className)}>
      <span className="pointer-events-none absolute left-2.5 text-[11px] font-medium text-slate-400">
        R$
      </span>
      <input
        type="number"
        min={0}
        step={10}
        disabled={disabled}
        aria-label={ariaLabel}
        value={value === 0 ? '' : value}
        placeholder="0"
        onChange={(e) => {
          const parsed = Number(e.target.value);
          onChange(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
        }}
        className="h-8 w-24 rounded-lg border border-slate-200 bg-slate-50/70 pl-7 pr-2 text-right font-mono text-xs font-medium text-slate-900 tabular-nums transition-colors focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:bg-slate-900"
      />
    </div>
  );
}

function BenefitRow({
  icon,
  iconBg,
  label,
  description,
  toggle,
  onToggleChange,
  suffix,
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  description: string;
  toggle: BenefitToggle;
  onToggleChange: (next: BenefitToggle) => void;
  suffix?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="flex min-w-0 items-center gap-3">
        <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', iconBg)}>
          {icon}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
              {label}
            </span>
          </div>
          <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            {description}
            {suffix ? ` ${suffix}` : ''}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <MoneyInput
          value={toggle.amount}
          disabled={!toggle.enabled}
          ariaLabel={label}
          onChange={(amount) => onToggleChange({ ...toggle, amount })}
        />
        <Switch
          checked={toggle.enabled}
          onCheckedChange={(enabled) => onToggleChange({ ...toggle, enabled })}
          aria-label={`Ativar ${label}`}
        />
      </div>
    </div>
  );
}

export function BenefitsConfigCard({
  commissioned,
  clt,
  fgtsMonthly,
  compareEnabled,
  onToggleCompare,
  onCommissionedChange,
  onCltChange,
}: BenefitsConfigCardProps) {
  const [advancedOpen, setAdvancedOpen] = React.useState(false);
  const [commAnnualOpen, setCommAnnualOpen] = React.useState(false);

  return (
    <div className="flex flex-col gap-4">
      {/* O que o contrato paga */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>O que o contrato paga</CardTitle>
            <CardDescription>
              CCT TI-PE 2026/2027 • valores editáveis.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100 pt-0 dark:divide-slate-800/80">
          <BenefitRow
            icon={<Utensils className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
            iconBg="bg-amber-50 dark:bg-amber-950/60"
            label="VA / VR"
            description={
              Math.abs(clt.mealAllowance.amount - 924) < 0.01
                ? '22 vales × R$ 42,00 • uso restrito'
                : 'Uso restrito em alimentação'
            }
            toggle={clt.mealAllowance}
            onToggleChange={(mealAllowance) => onCltChange({ mealAllowance })}
          />

          <BenefitRow
            icon={<HeartPulse className="h-4 w-4 text-violet-600 dark:text-violet-400" />}
            iconBg="bg-violet-50 dark:bg-violet-950/60"
            label="Auxílio-saúde"
            description="Só conta se gerar economia real no seu bolso"
            toggle={clt.healthAllowance}
            onToggleChange={(healthAllowance) => onCltChange({ healthAllowance })}
          />

          {/* FGTS obrigatório por lei — sempre calculado, sem toggle liga/desliga */}
          <div className="flex items-center justify-between gap-3 py-2.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/60">
                <Landmark className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                  FGTS (8% do bruto)
                </span>
                <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  Depósito obrigatório (patrimônio acumulado)
                </p>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <div className="font-mono text-xs font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                +{formatBRL(fgtsMonthly)}
              </div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500">
                /mês
              </div>
            </div>
          </div>

          {/* Configurações avançadas */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setAdvancedOpen((prev) => !prev)}
              aria-expanded={advancedOpen}
              className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
            >
              <span>Configurações avançadas</span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform duration-200',
                  advancedOpen && 'rotate-180',
                )}
              />
            </button>

            <AnimatePresence initial={false}>
              {advancedOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <div className="divide-y divide-slate-100 border-t border-slate-100 pt-1 dark:divide-slate-800/70 dark:border-slate-800/70">
                    <BenefitRow
                      icon={<Baby className="h-4 w-4 text-violet-600 dark:text-violet-400" />}
                      iconBg="bg-violet-50 dark:bg-violet-950/60"
                      label="Auxílio-creche / escolar"
                      description="Por dependente elegível"
                      toggle={clt.daycareAllowance}
                      onToggleChange={(daycareAllowance) => onCltChange({ daycareAllowance })}
                    />

                    {clt.daycareAllowance.enabled && (
                      <div className="flex items-center justify-between py-2 pl-11 pr-1">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Dependentes elegíveis (creche)
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={10}
                          value={clt.daycareDependents}
                          onChange={(e) =>
                            onCltChange({
                              daycareDependents: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                            })
                          }
                          className="h-7 w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 text-center font-mono text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                      </div>
                    )}

                    <BenefitRow
                      icon={<Glasses className="h-4 w-4 text-violet-600 dark:text-violet-400" />}
                      iconBg="bg-violet-50 dark:bg-violet-950/60"
                      label="Auxílio lentes de óculos"
                      description="Valor semestral diluído/mês"
                      toggle={clt.glassesAllowance}
                      onToggleChange={(glassesAllowance) => onCltChange({ glassesAllowance })}
                      suffix={`(${formatBRL(clt.glassesAllowance.amount / 6)}/mês)`}
                    />

                    <BenefitRow
                      icon={<TrainFront className="h-4 w-4 text-slate-600 dark:text-slate-300" />}
                      iconBg="bg-slate-100 dark:bg-slate-800"
                      label="Vale-transporte"
                      description="Economia mensal estimada"
                      toggle={clt.transportAllowance}
                      onToggleChange={(transportAllowance) => onCltChange({ transportAllowance })}
                    />

                    <BenefitRow
                      icon={<Laptop className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                      iconBg="bg-emerald-50 dark:bg-emerald-950/60"
                      label="Auxílio home office"
                      description="Pago diretamente em dinheiro"
                      toggle={clt.homeOfficeAllowance}
                      onToggleChange={(homeOfficeAllowance) => onCltChange({ homeOfficeAllowance })}
                    />

                    <BenefitRow
                      icon={<Wifi className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                      iconBg="bg-emerald-50 dark:bg-emerald-950/60"
                      label="Auxílio internet"
                      description="Pago diretamente em dinheiro"
                      toggle={clt.internetAllowance}
                      onToggleChange={(internetAllowance) => onCltChange({ internetAllowance })}
                    />

                    <BenefitRow
                      icon={<GraduationCap className="h-4 w-4 text-violet-600 dark:text-violet-400" />}
                      iconBg="bg-violet-50 dark:bg-violet-950/60"
                      label="Auxílio educação"
                      description="Economia mensal estimada"
                      toggle={clt.educationAllowance}
                      onToggleChange={(educationAllowance) => onCltChange({ educationAllowance })}
                    />

                    <BenefitRow
                      icon={<Plus className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                      iconBg="bg-emerald-50 dark:bg-emerald-950/60"
                      label="Outros benefícios mensais"
                      description="Parcelas fixas em dinheiro"
                      toggle={clt.otherMonthlyCash}
                      onToggleChange={(otherMonthlyCash) => onCltChange({ otherMonthlyCash })}
                    />

                    {/* Variáveis anuais e descontos */}
                    <div className="grid grid-cols-2 gap-3 py-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          PLR líquida anual
                        </span>
                        <MoneyInput
                          value={clt.annualPlrNet}
                          ariaLabel="PLR líquida anual"
                          className="w-full [&_input]:w-full"
                          onChange={(annualPlrNet) => onCltChange({ annualPlrNet })}
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Bonificações anuais
                        </span>
                        <MoneyInput
                          value={clt.annualBonusNet}
                          ariaLabel="Bonificações anuais"
                          className="w-full [&_input]:w-full"
                          onChange={(annualBonusNet) => onCltChange({ annualBonusNet })}
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Coparticipação médica
                        </span>
                        <MoneyInput
                          value={clt.medicalCopay}
                          ariaLabel="Coparticipação médica mensal"
                          className="w-full [&_input]:w-full"
                          onChange={(medicalCopay) => onCltChange({ medicalCopay })}
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Outros descontos/mês
                        </span>
                        <MoneyInput
                          value={clt.additionalPayrollDiscounts}
                          ariaLabel="Outros descontos em folha"
                          className="w-full [&_input]:w-full"
                          onChange={(additionalPayrollDiscounts) =>
                            onCltChange({ additionalPayrollDiscounts })
                          }
                        />
                      </label>
                    </div>

                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        Outros descontos já estão no líquido informado?
                      </div>
                      <Switch
                        checked={clt.additionalDiscountsIncludedInNet}
                        onCheckedChange={(additionalDiscountsIncludedInNet) =>
                          onCltChange({ additionalDiscountsIncludedInNet })
                        }
                        aria-label="Descontos já incluídos no salário líquido"
                      />
                    </div>

                    {/* Deduções IRRF e premissas anuais CLT */}
                    <div className="grid grid-cols-2 gap-3 py-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Dependentes IRRF
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={clt.irrfDependents}
                          onChange={(e) =>
                            onCltChange({
                              irrfDependents: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                            })
                          }
                          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 text-right font-mono text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Outras deduções legais
                        </span>
                        <MoneyInput
                          value={clt.otherLegalDeductions}
                          ariaLabel="Outras deduções legais IRRF"
                          className="w-full [&_input]:w-full"
                          onChange={(otherLegalDeductions) =>
                            onCltChange({ otherLegalDeductions })
                          }
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Adicional de férias (%)
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={0.5}
                          value={clt.vacationBonusPercent}
                          onChange={(e) =>
                            onCltChange({
                              vacationBonusPercent: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 text-right font-mono text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100"
                        />
                      </label>
                      <div className="flex items-center justify-between pt-4">
                        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          13º salário CLT
                        </span>
                        <Switch
                          checked={clt.hasThirteenth}
                          onCheckedChange={(hasThirteenth) => onCltChange({ hasThirteenth })}
                          aria-label="Habilitar 13º salário CLT"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>

      {/* Cargo comissionado de referência (opcional) */}
      {!compareEnabled ? (
        <button
          type="button"
          onClick={onToggleCompare}
          className="flex w-full items-center justify-between rounded-2xl border border-dashed border-slate-300 bg-white/70 px-4 py-3 text-left transition-colors hover:border-slate-400 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-slate-600 dark:hover:bg-slate-900"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
              <Building2 className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Comparar com cargo comissionado
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Opcional — ative para definir sua base atual e ver o ponto de empate.
              </div>
            </div>
          </div>
          <Plus className="h-4 w-4 shrink-0 text-slate-400" />
        </button>
      ) : (
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                <Building2 className="h-4 w-4 text-slate-600 dark:text-slate-300" />
              </div>
              <div>
                <CardTitle>Servidor público comissionado</CardTitle>
                <CardDescription>
                  Sua base atual (sem FGTS).
                </CardDescription>
              </div>
            </div>

            <div
              className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-slate-800"
              role="tablist"
              aria-label="Modo de salário do comissionado"
            >
              {(['gross', 'net'] as const).map((m) => {
                const active = (commissioned.salaryMode ?? 'gross') === m;
                return (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      if (active) return;
                      if (m === 'net') {
                        onCommissionedChange({
                          salaryMode: 'net',
                          netSalary: grossToNet(
                            commissioned.grossSalary ?? 6753,
                          ).netSalary,
                        });
                      } else {
                        onCommissionedChange({
                          salaryMode: 'gross',
                          grossSalary: netToGross(commissioned.netSalary),
                        });
                      }
                    }}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                      active
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
                    )}
                  >
                    {m === 'gross' ? 'Bruto' : 'Líquido'}
                  </button>
                );
              })}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
          <div className="grid grid-cols-2 gap-3">
            {(commissioned.salaryMode ?? 'gross') === 'gross' ? (
              <label className="flex flex-col gap-1">
                <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <Wallet className="h-3 w-3" /> Salário bruto
                </span>
                <MoneyInput
                  value={commissioned.grossSalary ?? 6753}
                  ariaLabel="Salário bruto do comissionado"
                  className="w-full [&_input]:w-full"
                  onChange={(grossSalary) =>
                    onCommissionedChange({
                      grossSalary,
                      netSalary: grossToNet(grossSalary).netSalary,
                    })
                  }
                />
                <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                  Líq. est.: {formatBRL(commissioned.netSalary)}
                </span>
              </label>
            ) : (
              <label className="flex flex-col gap-1">
                <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <Wallet className="h-3 w-3" /> Salário líquido
                </span>
                <MoneyInput
                  value={commissioned.netSalary}
                  ariaLabel="Salário líquido do comissionado"
                  className="w-full [&_input]:w-full"
                  onChange={(netSalary) =>
                    onCommissionedChange({
                      netSalary,
                      grossSalary: netToGross(netSalary),
                    })
                  }
                />
                <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                  Bruto est.: {formatBRL(commissioned.grossSalary ?? netToGross(commissioned.netSalary))}
                </span>
              </label>
            )}
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Vale-alimentação
              </span>
              <MoneyInput
                value={commissioned.mealAllowance}
                ariaLabel="Vale-alimentação do comissionado"
                className="w-full [&_input]:w-full"
                onChange={(mealAllowance) => onCommissionedChange({ mealAllowance })}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Auxílio-saúde
              </span>
              <MoneyInput
                value={commissioned.healthAllowance}
                ariaLabel="Auxílio-saúde do comissionado"
                className="w-full [&_input]:w-full"
                onChange={(healthAllowance) => onCommissionedChange({ healthAllowance })}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Outros benefícios
              </span>
              <MoneyInput
                value={commissioned.otherBenefits}
                ariaLabel="Outros benefícios do comissionado"
                className="w-full [&_input]:w-full"
                onChange={(otherBenefits) => onCommissionedChange({ otherBenefits })}
              />
            </label>
          </div>

          <div className="border-t border-slate-100 pt-2 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() => setCommAnnualOpen((prev) => !prev)}
              aria-expanded={commAnnualOpen}
              className="flex w-full items-center justify-between rounded-xl px-1.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
            >
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                Ajustes anuais (13º e férias)
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform duration-200',
                  commAnnualOpen && 'rotate-180',
                )}
              />
            </button>

            <AnimatePresence initial={false}>
              {commAnnualOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-2.5 pt-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        13º salário (premissa)
                      </span>
                      <Switch
                        checked={commissioned.hasThirteenth}
                        onCheckedChange={(hasThirteenth) =>
                          onCommissionedChange({ hasThirteenth })
                        }
                        aria-label="Habilitar 13º salário comissionado"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          Adic. férias (%)
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={0.01}
                          value={commissioned.vacationBonusPercent}
                          onChange={(e) =>
                            onCommissionedChange({
                              vacationBonusPercent: Math.max(
                                0,
                                Number(e.target.value) || 0,
                              ),
                            })
                          }
                          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2 text-right font-mono text-xs tabular-nums placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-400"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          13º líq. (opcional)
                        </span>
                        <input
                          type="number"
                          min={0}
                          placeholder="Est."
                          value={commissioned.thirteenthNetOverride ?? ''}
                          onChange={(e) =>
                            onCommissionedChange({
                              thirteenthNetOverride:
                                e.target.value === ''
                                  ? null
                                  : Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2 text-right font-mono text-xs tabular-nums placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-400"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          Férias líq. (opc.)
                        </span>
                        <input
                          type="number"
                          min={0}
                          placeholder="Est."
                          value={commissioned.vacationBonusNetOverride ?? ''}
                          onChange={(e) =>
                            onCommissionedChange({
                              vacationBonusNetOverride:
                                e.target.value === ''
                                  ? null
                                  : Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2 text-right font-mono text-xs tabular-nums placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-400"
                        />
                      </label>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
      )}
    </div>
  );
}
