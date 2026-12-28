/**
 * Tabelas tributárias e premissas versionadas — Ano-calendário 2026.
 *
 * Fontes primárias:
 * - Portaria Interministerial MPS/MF nº 13/2026 (INSS 2026)
 * - Receita Federal do Brasil — Tabelas IRRF 2026
 * - Lei nº 15.270/2025 (redução do IRRF mensal de 2026)
 * - Lei nº 8.036/1990 (FGTS)
 * - Lei nº 4.090/1962 (13º salário)
 * - CLT — Decreto-Lei nº 5.452/1943
 * - CCT TI Pernambuco 2026/2027 (Registro MTE PE001209/2026) — SEPROPE × SINDPD-PE
 * - TCE-PE — Contrato nº 006/2023 (ATI-PE × Ibrowse)
 */

export interface InssBracket {
  readonly limit: number;
  readonly rate: number;
}

export interface IrrfBracket {
  readonly limit: number;
  readonly rate: number;
  readonly deduction: number;
}

export interface TaxRulesConfig {
  readonly year: number;
  readonly inssBrackets: readonly InssBracket[];
  readonly inssCeiling: number;
  readonly irrfBrackets: readonly IrrfBracket[];
  readonly irrfSimplifiedDiscount: number;
  readonly irrfDependentDeduction: number;
  readonly irrfLaw15270: {
    readonly fullReductionLimit: number;
    readonly maxFullReduction: number;
    readonly partialReductionUpperLimit: number;
    readonly partialBase: number;
    readonly partialSlope: number;
  };
  readonly fgtsRate: number;
}

export const TAX_RULES_2026: TaxRulesConfig = {
  year: 2026,
  inssBrackets: [
    { limit: 1621.0, rate: 0.075 },
    { limit: 2902.84, rate: 0.09 },
    { limit: 4354.27, rate: 0.12 },
    { limit: 8475.55, rate: 0.14 },
  ],
  inssCeiling: 8475.55,
  irrfBrackets: [
    { limit: 2428.8, rate: 0, deduction: 0 },
    { limit: 2826.65, rate: 0.075, deduction: 182.16 },
    { limit: 3751.05, rate: 0.15, deduction: 394.16 },
    { limit: 4664.68, rate: 0.225, deduction: 675.49 },
    { limit: Number.POSITIVE_INFINITY, rate: 0.275, deduction: 908.73 },
  ],
  irrfSimplifiedDiscount: 607.2,
  irrfDependentDeduction: 189.59,
  irrfLaw15270: {
    fullReductionLimit: 5000.0,
    maxFullReduction: 312.89,
    partialReductionUpperLimit: 7350.0,
    partialBase: 978.62,
    partialSlope: 0.133145,
  },
  fgtsRate: 0.08,
};

export const CCT_METADATA_2026 = {
  title: 'Convenção Coletiva de Trabalho — TI Pernambuco',
  parties: 'SEPROPE × SINDPD-PE',
  registroMte: 'PE001209/2026',
  inicioVigencia: '01/09/2026',
  fimVigencia: '31/08/2027',
  dataRegistroMte: '27/10/2026',
  solicitacao: 'MR068733/2026',
  processo: '47984.226088/2026-72',
  vaDetalhe: '22 vales de R$ 42,00/mês (R$ 924,00)',
  pageUrl: 'https://www.seprope.org.br/convencoes/cct-2026',
  historyUrl: 'https://www.seprope.org.br/convencoes',
  pdfUrl: 'https://www.seprope.org.br/documentos/convencoes/cct_2026_2027.pdf',
  mediadorUrl: 'https://mediador.trabalho.gov.br/sistemas/mediador',
} as const;

export const OFFICIAL_URLS = {
  receitaIrrf2026:
    'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026',
  inssTabela:
    'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal/tabela-de-contribuicao-mensal',
  lei15270:
    'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15270.htm',
  leiFgts: 'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm',
  lei13: 'https://www.planalto.gov.br/ccivil_03/leis/l4090.htm',
  clt: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm',
  tceContratoIbrowse:
    'https://tomeconta.tce.pe.gov.br/dados/DetalhesContrato!principalMunicipio?codigoContrato=713850&unidadeJurisEstadual.codigo=420401&unidadeJurisEstadual.codigoTCE=851',
  tceContratosAti:
    'https://tomeconta.tce.pe.gov.br/dados/ContratosEstadual!principal?unidadeJurisEstadual.codigo=420401',
} as const;

export const DATA_SOURCES_MATRIX = [
  {
    item: 'Faixas do INSS',
    source: 'Previdência Social (Portaria MPS/MF nº 13/2026)',
    url: OFFICIAL_URLS.inssTabela,
  },
  {
    item: 'Tabela do IRRF',
    source: 'Receita Federal — Tabelas 2026',
    url: OFFICIAL_URLS.receitaIrrf2026,
  },
  {
    item: 'Nova isenção / redução até R$ 5 mil',
    source: 'Lei nº 15.270/2025 (Planalto)',
    url: OFFICIAL_URLS.lei15270,
  },
  {
    item: 'FGTS de 8%',
    source: 'Lei nº 8.036/1990 (Planalto)',
    url: OFFICIAL_URLS.leiFgts,
  },
  {
    item: '13º salário',
    source: 'Lei nº 4.090/1962 (Planalto)',
    url: OFFICIAL_URLS.lei13,
  },
  {
    item: 'Adicional de férias (40% CLT TI-PE / 33,33% CF)',
    source: 'CLT e CCT TI-PE 2026/2027',
    url: CCT_METADATA_2026.pdfUrl,
  },
  {
    item: 'Vale-alimentação / refeição (22 × R$ 42,00)',
    source: 'CCT de TI de Pernambuco (PE001209/2026)',
    url: CCT_METADATA_2026.pageUrl,
  },
  {
    item: 'Auxílio-saúde (R$ 259,00)',
    source: 'CCT de TI de Pernambuco (PE001209/2026)',
    url: CCT_METADATA_2026.pdfUrl,
  },
  {
    item: 'Auxílio-creche / escolar (até R$ 378,00)',
    source: 'CCT de TI de Pernambuco (PE001209/2026)',
    url: CCT_METADATA_2026.pdfUrl,
  },
  {
    item: 'Auxílio para lentes de óculos (até R$ 236,00/sem.)',
    source: 'CCT de TI de Pernambuco (PE001209/2026)',
    url: CCT_METADATA_2026.pdfUrl,
  },
  {
    item: 'Benefícios específicos da Ibrowse',
    source: 'Contrato ATI-PE nº 006/2023 e apostilamentos (TCE-PE)',
    url: OFFICIAL_URLS.tceContratoIbrowse,
  },
  {
    item: 'Direitos do servidor comissionado',
    source: 'Legislação estadual de Pernambuco',
    url: OFFICIAL_URLS.tceContratosAti,
  },
] as const;

export const REFERENCE_SOURCES = [
  {
    title: 'SEPROPE — Convenção vigente 2026/2027',
    url: CCT_METADATA_2026.pageUrl,
    note: 'Vigência de 01/09/2026 a 31/08/2027. Confirma os 22 vales de R$ 42,00 e os pisos salariais da categoria.',
  },
  {
    title: 'SEPROPE — Histórico de convenções',
    url: CCT_METADATA_2026.historyUrl,
    note: 'Arquivo completo das convenções coletivas anteriores de TI em Pernambuco.',
  },
  {
    title: 'MTE — Sistema Mediador',
    url: CCT_METADATA_2026.mediadorUrl,
    note: 'Consulta oficial de CCTs registradas e acordos coletivos específicos por empresa.',
  },
  {
    title: 'TCE-PE — Contrato nº 006/2023 (Ibrowse)',
    url: OFFICIAL_URLS.tceContratoIbrowse,
    note: 'Evidência documental da contratação e dos apostilamentos junto à ATI-PE.',
  },
  {
    title: 'TCE-PE — Todos os contratos da ATI-PE',
    url: OFFICIAL_URLS.tceContratosAti,
    note: 'Painel de transparência dos contratos estaduais da Agência Estadual de TI.',
  },
  {
    title: 'Receita Federal — IRRF 2026',
    url: OFFICIAL_URLS.receitaIrrf2026,
    note: 'Faixas mensais, desconto simplificado (R$ 607,20), dedução por dependente (R$ 189,59) e redução da Lei nº 15.270/2025.',
  },
  {
    title: 'INSS — Tabela progressiva 2026',
    url: OFFICIAL_URLS.inssTabela,
    note: 'Portaria Interministerial MPS/MF nº 13/2026 — alíquotas de 7,5% a 14% até o teto de R$ 8.475,55.',
  },
  {
    title: 'Planalto — Lei nº 15.270/2025',
    url: OFFICIAL_URLS.lei15270,
    note: 'Nova regra de redução e isenção do IRRF mensal de 2026.',
  },
  {
    title: 'Planalto — Lei nº 8.036/1990 (FGTS)',
    url: OFFICIAL_URLS.leiFgts,
    note: 'Regulamenta o depósito mensal de 8% sobre a remuneração pelo empregador.',
  },
  {
    title: 'Planalto — Lei nº 4.090/1962 (13º)',
    url: OFFICIAL_URLS.lei13,
    note: 'Gratificação natalina (13º salário) com tributação exclusiva na fonte.',
  },
  {
    title: 'Planalto — CLT (Decreto-Lei nº 5.452/1943)',
    url: OFFICIAL_URLS.clt,
    note: 'Consolidação das Leis do Trabalho.',
  },
] as const;

export const SCENARIO_NET_VALUES = [
  4000, 4500, 5000, 5500, 6000, 6500, 7000, 7500, 8000, 9000, 10000,
] as const;

export const QUICK_SHORTCUTS = [5000, 6000, 7000, 8000, 10000] as const;

export const SLIDER_BOUNDS = {
  min: 2000,
  max: 20000,
  step: 50,
} as const;
