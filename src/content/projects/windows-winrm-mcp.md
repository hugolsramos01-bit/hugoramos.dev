---
title: "Windows WinRM MCP"
summary: "Servidor MCP open source para diagnóstico e administração segura de servidores Windows via WinRM — validação TLS por padrão, allowlists em YAML, backup com SHA-256 e trilha de auditoria."
order: 7
status: "Open source"
period: "2026 — atual"
role: "Criador e mantenedor"
stack: ["TypeScript", "Node.js", "WinRM", "PowerShell", "Model Context Protocol"]
externalUrl: "https://github.com/hugolsramos01-bit/windows-winrm-mcp"
featured: false
public: true
---

O **Windows WinRM MCP** é um servidor `stdio` do **Model Context Protocol (MCP)** para conectar agentes de IA a servidores Windows via **WinRM** sem depender de comandos colados no terminal nem abrir mão de controles básicos de segurança.

## O que resolve

- Diagnóstico rápido de sistema, discos, serviços Windows, tarefas agendadas e endpoints de observabilidade (Prometheus/HTTP);
- Operação mais previsível para quem não quer memorizar sintaxe de `WinRM`, `Get-CimInstance` ou flags do PowerShell;
- Menor raio de impacto em comparação a um shell irrestrito.

## Controles e limites

- **Validação TLS (CA/CN) habilitada por padrão** em HTTPS (`WINRM_USE_HTTPS=true`);
- **Allowlist aplicada em código** (`config/policies.yaml`): `vm_restart_service` só reinicia serviços listados em `services.allowed`;
- **PowerShell remoto desativado por padrão** (`powershell.enabled: false`);
- **Cópia de arquivos com backup e verificação SHA-256**, além de auditoria JSONL com saneamento de segredos.
- **Limite explícito:** confirmações evitam erros acidentais, mas não substituem conta WinRM com privilégio mínimo, firewall ou VPN.
