---
title: "Construindo o servidor MCP da WebCod: 46 tools, OAuth 2.1, MCP Apps e verificação visual"
description: "Decisões de arquitetura para transformar um SaaS multi-tenant para restaurantes em um produto operável por IA com segurança, widgets interativos e renderização isolada via Playwright."
publishedAt: 2026-12-24
tags: ["MCP", "OAuth 2.1", "Next.js", "Playwright", "SaaS"]
draft: false
---

Quando comecei a construir a **WebCod** — uma plataforma SaaS multi-tenant para restaurantes — ficou claro que o maior ganho não estava apenas em oferecer mais um painel cheio de formulários, mas em permitir que o dono do restaurante ou um agente de IA operasse o produto com segurança real.

Expor uma API interna diretamente para um LLM raramente funciona bem em produção. Este artigo resume as decisões de arquitetura que adotei para construir o servidor **Model Context Protocol (MCP)** oficial da WebCod: **46 ferramentas tipadas**, autenticação **OAuth 2.1**, widgets **MCP Apps** e verificação visual isolada com **Playwright** antes de publicar.

## 1. De formulários para 46 ferramentas com contrato claro

Em vez de criar uma única ferramenta genérica que aceita payloads livres (e quebra regras de negócio facilmente), dividi a superfície em **46 tools especializadas e tipadas**, organizadas em domínios:

- leitura e atualização de identidade visual, seções e páginas;
- gestão do cardápio (categorias, itens, preços, disponibilidade e adicionais);
- configuração de canais operacionais (pedidos via WhatsApp sem comissão e reservas);
- revisão, pré-visualização e publicação controlada.

Ferramentas menores reduzem ambiguidade para o modelo, produzem mensagens de erro acionáveis e facilitam validar permissões e efeitos colaterais em cada chamada.

## 2. OAuth 2.1 em vez de chaves estáticas

Em um SaaS multi-tenant, o erro mais grave seria deixar um token administrativo de longo prazo circulando em prompts ou variáveis globais.

O servidor MCP da WebCod adota **OAuth 2.1** para vincular cada sessão do cliente (como ChatGPT ou Claude) ao usuário e aos sites (tenants) autorizados. Assim:

- cada chamada de ferramenta passa pelas mesmas regras de isolamento por tenant do **Payload CMS** e do **PostgreSQL**;
- credenciais podem ser revogadas sem derrubar o restante da plataforma;
- não existe necessidade de pedir ao cliente final para copiar ou colar tokens manuais.

## 3. MCP Apps: resposta visual além do texto

Editar um cardápio ou ajustar o layout de uma landing page apenas lendo JSON em chat gera fricção. Com **MCP Apps**, determinadas ferramentas retornam **widgets interativos** diretamente na interface da conversa.

Isso encurta o ciclo de feedback: o usuário enxerga o resultado de forma estruturada, aprova ou pede ajustes e só depois dispara a publicação no domínio real do restaurante.

## 4. Verificação visual em sandbox com Playwright e seccomp

Agentes conseguem gerar alterações sintaticamente válidas que ainda assim quebram visualmente — um banner desalinhado, contraste ruim ou botão cortado no mobile.

Para evitar publicar esse tipo de regressão, a WebCod delega capturas e checagens visuais a um serviço separado (`mcp-renderer`):

- roda em **container Docker dedicado**, isolado do app principal;
- aplica um perfil **seccomp** customizado para restringir chamadas de sistema disponíveis ao processo do navegador;
- captura screenshots reais via **Playwright** para inspeção antes da publicação final.

Separar o renderer do monolito Next.js também impede que picos de CPU ou memória de um navegador headless afetem o checkout, o cardápio ou o painel dos clientes.

## Lições aprendidas

Tornar um SaaS *AI-operable* não é adicionar um chatbot por cima de um CRUD. É engenharia de produto: contratos pequenos e tipados, autenticação padrão de mercado (**OAuth 2.1**), feedback visual rico (**MCP Apps**) e isolamento operacional (**Docker + seccomp + Playwright**).
