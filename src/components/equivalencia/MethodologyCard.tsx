import * as React from 'react';
import { BookOpen, ChevronDown, ExternalLink, FileText, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CCT_METADATA_2026,
  DATA_SOURCES_MATRIX,
  REFERENCE_SOURCES,
  TAX_RULES_2026,
} from '../../lib/equivalencia/taxRules2026';
import { formatBRL } from '../../lib/equivalencia/format';
import { cn } from '../../lib/equivalencia/utils';
import { Card, CardContent } from './ui/Card';

export function MethodologyCard() {
  const [open, setOpen] = React.useState(false);

  return (
    <Card>
      <CardContent className="p-0">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-400 dark:hover:bg-slate-800/40"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <BookOpen className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Metodologia, origem dos dados e fontes oficiais (2026)
                </span>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  CCT MTE PE001209/2026
                </span>
                <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 sm:inline-flex dark:bg-slate-800 dark:text-slate-300">
                  INSS / IRRF 2026
                </span>
                <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 sm:inline-flex dark:bg-slate-800 dark:text-slate-300">
                  TCE-PE 006/2023
                </span>
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Clique para consultar cláusulas, tabelas progressivas, Lei nº 15.270/2025 e links oficiais
              </div>
            </div>
          </div>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-slate-400 transition-transform duration-200',
              open && 'rotate-180',
            )}
          />
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="space-y-5 border-t border-slate-100 px-5 py-5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                {/* Destaque: CCT 2026/2027 */}
                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                            {CCT_METADATA_2026.title}
                          </h4>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                            <ShieldCheck className="h-3 w-3" />
                            MTE {CCT_METADATA_2026.registroMte}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                          {CCT_METADATA_2026.parties} • {CCT_METADATA_2026.vaDetalhe}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <a
                        href={CCT_METADATA_2026.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-[11px] font-medium text-white transition-colors hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                      >
                        Baixar convenção em PDF
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <a
                        href={CCT_METADATA_2026.mediadorUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        Sistema Mediador
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </a>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-emerald-200/60 pt-3 sm:grid-cols-5 dark:border-emerald-900/40">
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Início da vigência
                      </div>
                      <div className="font-mono text-[11px] font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {CCT_METADATA_2026.inicioVigencia}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Fim da vigência
                      </div>
                      <div className="font-mono text-[11px] font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {CCT_METADATA_2026.fimVigencia}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Registro no MTE
                      </div>
                      <div className="font-mono text-[11px] font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {CCT_METADATA_2026.dataRegistroMte}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Solicitação
                      </div>
                      <div className="font-mono text-[11px] font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {CCT_METADATA_2026.solicitacao}
                      </div>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Processo
                      </div>
                      <div className="font-mono text-[11px] font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {CCT_METADATA_2026.processo}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Matriz: Origem de cada dado */}
                <div>
                  <h4 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                    Origem de cada valor utilizado
                  </h4>
                  <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800">
                    <table className="w-full min-w-[520px] text-left text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                          <th className="py-2 pl-3 pr-2">Informação</th>
                          <th className="px-2 py-2">Fonte primária</th>
                          <th className="py-2 pl-2 pr-3 text-right">Consulta</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                        {DATA_SOURCES_MATRIX.map((row) => (
                          <tr
                            key={row.item}
                            className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                          >
                            <td className="py-1.5 pl-3 pr-2 font-medium text-slate-800 dark:text-slate-200">
                              {row.item}
                            </td>
                            <td className="px-2 py-1.5 text-slate-500 dark:text-slate-400">
                              {row.source}
                            </td>
                            <td className="py-1.5 pl-2 pr-3 text-right">
                              <a
                                href={row.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                              >
                                Abrir
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Tabelas numéricas 2026 */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                      INSS progressivo 2026 (Portaria MPS/MF nº 13/2026)
                    </h4>
                    <table className="w-full font-mono text-[11px] tabular-nums">
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {TAX_RULES_2026.inssBrackets.map((b) => (
                          <tr key={b.limit}>
                            <td className="py-1 text-slate-600 dark:text-slate-400">
                              Até {formatBRL(b.limit)}
                            </td>
                            <td className="py-1 text-right font-medium text-slate-900 dark:text-slate-100">
                              {(b.rate * 100).toFixed(1).replace('.', ',')}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div>
                    <h4 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                      IRRF mensal 2026 + Lei nº 15.270/2025
                    </h4>
                    <table className="w-full font-mono text-[11px] tabular-nums">
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {TAX_RULES_2026.irrfBrackets.map((b) => (
                          <tr key={String(b.limit)}>
                            <td className="py-1 text-slate-600 dark:text-slate-400">
                              {Number.isFinite(b.limit)
                                ? `Até ${formatBRL(b.limit)}`
                                : 'Acima de R$ 4.664,68'}
                            </td>
                            <td className="py-1 text-right text-slate-900 dark:text-slate-100">
                              {(b.rate * 100).toFixed(1).replace('.', ',')}%
                            </td>
                            <td className="py-1 text-right text-slate-500 dark:text-slate-400">
                              {formatBRL(b.deduction)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                      Desconto simplificado: {formatBRL(TAX_RULES_2026.irrfSimplifiedDiscount)} • Dependente: {formatBRL(TAX_RULES_2026.irrfDependentDeduction)}
                    </p>
                  </div>
                </div>

                {/* Links oficiais completos */}
                <div>
                  <h4 className="mb-2 font-semibold text-slate-900 dark:text-slate-100">
                    Links oficiais de referência
                  </h4>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {REFERENCE_SOURCES.map((source) => (
                      <a
                        key={source.url}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-2.5 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-800 group-hover:text-emerald-700 dark:text-slate-200 dark:group-hover:text-emerald-400">
                            {source.title}
                          </span>
                          <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" />
                        </div>
                        <p className="mt-1 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
                          {source.note}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed dark:bg-slate-800/40">
                  <p>
                    <strong>Lei nº 15.270/2025:</strong> aplicada sobre o rendimento tributável mensal bruto (antes das deduções). Até R$ 5.000,00 zera o IRRF (redução até R$ 312,89); entre R$ 5.000,01 e R$ 7.350,00 aplica <code className="font-mono text-[10px]">max(0, 978,62 − 0,133145 × rendimento)</code>; acima de R$ 7.350,00 não há redução adicional.
                  </p>
                  <p>
                    <strong>Aviso legal:</strong> os benefícios da Ibrowse são estimativas baseadas na CCT TI-PE 2026/2027 (Registro MTE {CCT_METADATA_2026.registroMte}) e no contexto do Contrato nº 006/2023 com a ATI-PE, ainda não confirmadas em contracheque individual. A comparação anual é projeção de recebimentos líquidos em folha (sem multa de 40% do FGTS, aviso-prévio ou seguro-desemprego).
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
