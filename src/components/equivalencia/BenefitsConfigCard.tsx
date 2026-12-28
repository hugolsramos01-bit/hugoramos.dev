import * as React from 'react';
import {
  Baby,
  Briefcase,
  Building2,
  ChevronDown,
  ExternalLink,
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
import { CCT_METADATA_2026, OFFICIAL_URLS } from '../../lib/equivalencia/taxRules2026';
import { formatBRL } from '../../lib/equivalencia/format';
import type {
  BenefitToggle,
  CltBenefitsConfig,
  CommissionedConfig,
} from '../../lib/equivalencia/types';
import { cn } from '../../lib/equivalencia/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Switch } from './ui/Switch';
import { InfoTooltip } from './ui/InfoTooltip';

interface BenefitsConfigCardProps {
  commissioned: CommissionedConfig;
  clt: CltBenefitsConfig;
  fgtsMonthly: number;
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
  categoryBadge,
  toggle,
  onToggleChange,
  suffix,
  sourceUrl,
  sourceLabel,
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  description: string;
  categoryBadge: string;
  toggle: BenefitToggle;
  onToggleChange: (next: BenefitToggle) => void;
  suffix?: string;
  sourceUrl?: string;
  sourceLabel?: string;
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
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              {categoryBadge}
            </span>
            {sourceUrl && (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                title={`Consultar fonte: ${sourceLabel ?? 'documento oficial'}`}
              >
                {sourceLabel ?? 'Fonte'}
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            )}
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
  onCommissionedChange,
  onCltChange,
}: BenefitsConfigCardProps) {
  const [advancedOpen, setAdvancedOpen] = React.useState(false);

  return (
    <div className="flex flex-col gap-4">
      {/* Benefícios principais CLT */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle>Benefícios CLT (TI)</CardTitle>
              <CardDescription>
                Estimativas da CCT TI-PE 2026/2027 (Ibrowse / ATI-PE) — ainda não confirmadas em contracheque.
              </CardDescription>
            </div>
            <InfoTooltip content="Os valores de VA/VR (R$ 924) e auxílio-saúde (R$ 259) são premissas baseadas na Convenção Coletiva de Trabalho de TI de Pernambuco 2026/2027." />
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100 pt-0 dark:divide-slate-800/80">
          <BenefitRow
            icon={<Utensils className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
            iconBg="bg-amber-50 dark:bg-amber-950/60"
            label="VA / VR"
            description="22 vales × R$ 42,00 (uso restrito)"
            categoryBadge="Restrito"
            sourceUrl={CCT_METADATA_2026.pageUrl}
            sourceLabel="CCT 2026"
            toggle={clt.mealAllowance}
            onToggleChange={(mealAllowance) => onCltChange({ mealAllowance })}
          />

          <BenefitRow
            icon={<HeartPulse className="h-4 w-4 text-violet-600 dark:text-violet-400" />}
            iconBg="bg-violet-50 dark:bg-violet-950/60"
            label="Auxílio-saúde"
            description="Subsídio / economia estimada"
            categoryBadge="Economia"
            sourceUrl={CCT_METADATA_2026.pdfUrl}
            sourceLabel="CCT PDF"
            toggle={clt.healthAllowance}
            onToggleChange={(healthAllowance) => onCltChange({ healthAllowance })}
          />

          {/* FGTS automático */}
          <div className="flex items-center justify-between gap-3 py-2.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/60">
                <Landmark className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                    FGTS (8% do bruto)
                  </span>
                  <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                    Patrimônio
                  </span>
                  <a
                    href={OFFICIAL_URLS.leiFgts}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    Lei 8.036
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>
                <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  Depósito do empregador — não disponível no mês
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <span className="w-24 text-right font-mono text-xs font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                {formatBRL(clt.fgts.enabled ? fgtsMonthly : 0)}
              </span>
              <Switch
                checked={clt.fgts.enabled}
                onCheckedChange={(enabled) => onCltChange({ fgts: { enabled } })}
                aria-label="Considerar FGTS na equivalência"
              />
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
                      categoryBadge="Economia"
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
                      categoryBadge="Economia"
                      toggle={clt.glassesAllowance}
                      onToggleChange={(glassesAllowance) => onCltChange({ glassesAllowance })}
                      suffix={`(${formatBRL(clt.glassesAllowance.amount / 6)}/mês)`}
                    />

                    <BenefitRow
                      icon={<TrainFront className="h-4 w-4 text-slate-600 dark:text-slate-300" />}
                      iconBg="bg-slate-100 dark:bg-slate-800"
                      label="Vale-transporte"
                      description="Economia mensal estimada"
                      categoryBadge="Economia"
                      toggle={clt.transportAllowance}
                      onToggleChange={(transportAllowance) => onCltChange({ transportAllowance })}
                    />

                    <BenefitRow
                      icon={<Laptop className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                      iconBg="bg-emerald-50 dark:bg-emerald-950/60"
                      label="Auxílio home office"
                      description="Pago diretamente em dinheiro"
                      categoryBadge="Dinheiro"
                      toggle={clt.homeOfficeAllowance}
                      onToggleChange={(homeOfficeAllowance) => onCltChange({ homeOfficeAllowance })}
                    />

                    <BenefitRow
                      icon={<Wifi className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                      iconBg="bg-emerald-50 dark:bg-emerald-950/60"
                      label="Auxílio internet"
                      description="Pago diretamente em dinheiro"
                      categoryBadge="Dinheiro"
                      toggle={clt.internetAllowance}
                      onToggleChange={(internetAllowance) => onCltChange({ internetAllowance })}
                    />

                    <BenefitRow
                      icon={<GraduationCap className="h-4 w-4 text-violet-600 dark:text-violet-400" />}
                      iconBg="bg-violet-50 dark:bg-violet-950/60"
                      label="Auxílio educação"
                      description="Economia mensal estimada"
                      categoryBadge="Economia"
                      toggle={clt.educationAllowance}
                      onToggleChange={(educationAllowance) => onCltChange({ educationAllowance })}
                    />

                    <BenefitRow
                      icon={<Plus className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                      iconBg="bg-emerald-50 dark:bg-emerald-950/60"
                      label="Outros benefícios mensais"
                      description="Parcelas fixas em dinheiro"
                      categoryBadge="Dinheiro"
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

      {/* Cargo comissionado de referência */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
              <Building2 className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            </div>
            <div>
              <CardTitle>Servidor público comissionado</CardTitle>
              <CardDescription>
                Base de comparação atual (sem FGTS)
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Wallet className="h-3 w-3" /> Salário líquido
              </span>
              <MoneyInput
                value={commissioned.netSalary}
                ariaLabel="Salário líquido do comissionado"
                className="w-full [&_input]:w-full"
                onChange={(netSalary) => onCommissionedChange({ netSalary })}
              />
            </label>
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

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
            <div className="flex items-center gap-2">
              <Briefcase className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                13º salário (premissa)
              </span>
            </div>
            <Switch
              checked={commissioned.hasThirteenth}
              onCheckedChange={(hasThirteenth) => onCommissionedChange({ hasThirteenth })}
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
                    vacationBonusPercent: Math.max(0, Number(e.target.value) || 0),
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
                      e.target.value === '' ? null : Math.max(0, Number(e.target.value) || 0),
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
                      e.target.value === '' ? null : Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2 text-right font-mono text-xs tabular-nums placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-400"
              />
            </label>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
