---
title: "Ubuntu SSH MCP"
summary: "Servidor MCP open source para diagnóstico e administração segura de servidores Linux/Ubuntu via SSH — pinning de host key SHA-256, chave privada, sudo restrito e trilha de auditoria."
order: 8
status: "Open source"
period: "2026 — atual"
role: "Criador e mantenedor"
stack: ["TypeScript", "Node.js", "SSH", "systemd", "Model Context Protocol"]
externalUrl: "https://github.com/hugolsramos01-bit/ubuntu-ssh-mcp"
featured: false
public: true
---

O **Ubuntu SSH MCP** é um servidor `stdio` do **Model Context Protocol (MCP)** para conectar agentes de IA a servidores Linux/Ubuntu via **SSH**, mantendo verificação criptográfica do servidor e trilha auditável.

## O que resolve

- Consulta rápida de hostname, OS, uptime, memória, discos, unidades `systemd` e healthchecks HTTP (`HEALTH_CHECK_URL`);
- Diagnóstico e manutenção assistida por IA sem exigir que o usuário memorize flags de SSH, `systemctl` ou comandos repetitivos;
- Fluxo mais previsível para colocar serviços no ar e investigar falhas.

## Controles e limites

- **Pinning de host key obrigatório por padrão** (`SSH_HOST_KEY_FINGERPRINT` em SHA-256 via `timingSafeEqual`);
- **Autenticação por chave privada SSH** como método principal, com fallback opcional por senha;
- **`sudo` restrito** a executável e argumentos simples (sem pipes ou redirecionamentos shell), compatível com `sudo -n`;
- **Auditoria JSONL** com comandos registrados por SHA-256 e redação *best-effort* de segredos comuns.
- **Limite explícito:** não substitui usuário Linux com privilégio mínimo, regras `sudoers` enxutas e restrição de rede.
