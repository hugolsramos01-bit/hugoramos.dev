---
title: "Power BI ECharts Toolkit"
summary: "Biblioteca e toolkit de engenharia para custom visuals ECharts (.pbiviz) no Power BI Report Server, com aplicação declarativa em .pbix, validação por SHA-256 e contrato de autoria assistida por IA."
order: 4
status: "Toolkit interno · engenharia de BI"
period: "2026 — atual"
role: "Arquitetura, desenvolvimento e automação"
stack: ["JavaScript", "TypeScript", "ECharts", "Power BI", "Python", "Node.js", "PBIX"]
featured: true
public: true
---

O **Power BI ECharts Toolkit** é um kit de engenharia criado para desenvolver, versionar, validar e empacotar custom visuals `.pbiviz` baseados em **Apache ECharts** para **Power BI Desktop** e **Power BI Report Server (PBIRS)** — além de automatizar a inspeção e atualização segura de arquivos `.pbix` sem depender de edições manuais repetitivas.

Em vez de tratar gráficos customizados como arquivos soltos dentro de um relatório, o projeto transforma a camada visual de BI em um **produto de software reproduzível**, com catálogo de versões, testes unitários, galeria local e contratos declarativos para uso humano e assistido por IA.

## Cinco famílias de componentes

A biblioteca organiza cinco pacotes `.pbiviz` independentes, cada um ligado aos campos e medidas do modelo semântico e configurável por instância no painel de formatação:

- **Temporal:** séries temporais com reconhecimento e ordenação cronológica de meses localizados (como `jan/2026`), sincronização de seleção com o host e exibição explícita de inconsistências temporais no próprio gráfico.
- **Comparação:** rankings e barras horizontais empilhadas com **confirmação semântica de aditividade** (impedindo empilhamentos inválidos ou agrupamentos de “Outros” enganosos), título dinâmico por medida, posicionamento configurável de rótulos e cores condicionais para variações positivas/negativas.
- **Participação:** leitura de composição e proporções com suporte a formatação nativa do Power BI e alto contraste.
- **Tabela:** componente interativo com divisor permanente, redimensionamento independente de colunas e acessibilidade por teclado.
- **Matriz:** matriz hierárquica interativa para navegação drill-down em dimensões corporativas.

## Encaixe visual e modo integrado

Todos os visuais suportam duas estratégias de fundo por instância:

- **`card`:** renderiza superfície própria e borda definida;
- **`integrated`:** fundo transparente para encaixe direto sobre layouts e SVGs do relatório `.pbix`, com cabeçalho interno desligável quando o título já vem do plano de fundo.

## Aplicação segura em `.pbix` via planos declarativos

Um dos maiores riscos ao editar relatórios Power BI programaticamente é corromper o modelo de dados ou perder filtros silenciosamente. Para eliminar esse problema, o toolkit implementa um fluxo declarativo (`apply-plan`):

- **Validação de integridade:** `CATALOGO_PACOTES.json` registra hashes **SHA-256**, GUIDs, versões e status explícito de homologação no Desktop RS e PBIRS — impedindo confundir build verde com aprovação para produção.
- **Preservação do modelo:** o patch substitui ou insere apenas visuais catalogados, mantendo o `DataModel`, as demais páginas, filtros categóricos e filtros `Top N` (incluindo medidas ocultas de ordenação).
- **Atualização sem perda de estilo:** o modo `--packages-only` atualiza pacotes já presentes preservando os ajustes configurados em cada visual.
- **Checkpoints obrigatórios:** edições `--in-place` exigem um caminho inédito de backup antes de gravar qualquer byte.

## Contrato para autoria assistida por IA e galeria local

O repositório também inclui:

- **Contrato de autoria para IA:** especifica exatamente como agentes podem gerar e validar planos JSON sem depender do histórico de uma conversa anterior;
- **Galeria visual local (`npm run preview`):** testa os modos visuais com fixtures sintéticas, ECharts e o formatador oficial do Power BI empacotados localmente — comparando temas, paletas, densidade e simulação de alto contraste sem chamadas externas;
- **Diagnóstico de ambiente (`npm run doctor`):** valida lockfile, versão do Node.js, Python 3.10+ e dependências opcionais de composição de layout antes da execução.
