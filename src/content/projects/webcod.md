---
title: "WebCod"
summary: "Plataforma SaaS multi-tenant para restaurantes com cardápio digital, pedidos sem comissão via WhatsApp, reservas, cobrança Asaas e servidor MCP oficial (46 tools, OAuth 2.1 e widgets MCP Apps)."
order: 1
status: "Produto em produção"
period: "2026 — atual"
role: "Criador, arquitetura e desenvolvimento full-stack"
stack: ["Next.js", "TypeScript", "PostgreSQL", "Payload CMS", "Docker", "MCP", "OAuth 2.1", "Playwright"]
externalUrl: "https://www.webcod.com.br"
featured: true
public: true
---

A **WebCod** é uma plataforma SaaS B2B multi-tenant para restaurantes que une site próprio, cardápio digital interativo, pedidos sem comissão via WhatsApp, reservas de mesa, gestão de conteúdo e cobrança recorrente via **Asaas**.

Além do painel administrativo tradicional, a plataforma nasceu para ser **operável por IA**: conta com um **servidor Model Context Protocol (MCP) oficial** com **46 ferramentas**, autenticação **OAuth 2.1**, widgets interativos via **MCP Apps** e um serviço isolado de verificação visual com **Playwright** antes de publicar mudanças no site do cliente.

## Arquitetura multi-tenant e produto

O núcleo da aplicação é construído em **Next.js (App Router)**, **TypeScript**, **Payload CMS v3** e **PostgreSQL**, com isolamento por tenant diretamente no modelo de dados e nas regras de acesso. Cada restaurante opera com identidade visual própria, domínio customizado ou subdomínio, cardápio com categorias/adicionais e funil de pedido direto no WhatsApp.

- **Isolamento por tenant:** collections de páginas, leads, cardápio e configurações vinculadas ao site do cliente, protegidas por hooks e controle de acesso.
- **Cobrança e assinaturas:** integração com **Asaas** para gestão de planos e ciclo de vida do tenant.
- **Infraestrutura persistente:** containerização com **Docker**, armazenamento de mídia desacoplado e roteamento de domínios com CDN/SSL.

## Servidor MCP oficial e MCP Apps

Para que proprietários e equipes possam editar cardápios, consultar informações e revisar páginas diretamente em clientes compatíveis (como ChatGPT e Claude), a WebCod expõe um servidor MCP completo com:

- **46 tools tipadas** cobrindo leitura, edição de conteúdo, cardápio, configurações visuais e publicação;
- **Autenticação OAuth 2.1** para conectar contas de forma segura, sem chaves estáticas expostas ao modelo;
- **Widgets interativos (MCP Apps)** que renderizam pré-visualizações e controles ricos dentro da conversa;
- **Verificação visual em sandbox:** um microserviço separado (`mcp-renderer`) executa **Playwright** dentro de um container endurecido com perfil **seccomp** customizado para capturar e validar o layout antes da publicação.

## Por que esse projeto importa

A WebCod materializa a interseção entre **Engenharia de Software, dados, SaaS em produção e AI Tooling**: sair de um protótipo de IA e chegar em uma plataforma multi-tenant real, com segurança, contratos claros e operação previsível.
