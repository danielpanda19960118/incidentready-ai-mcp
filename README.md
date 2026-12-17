# IncidentReady AI Agent IR Readiness — MCP Server

Free, zero-dependency MCP server (stdio) that brings IncidentReady AI Agent IR Readiness tools into
Claude, Cursor, VS Code, or any MCP client. It runs locally on your machine;
nothing you paste leaves it.

Free MCP server for agent incident-response readiness: 24-question assessment, seeded tabletop scenarios, runbooks, kill-switch checklist and evidence log templates. Preparedness aid, not an IR service.

- Live demo: https://incidentready-ai-demo.pages.dev/
- Privacy: https://incidentready-ai-demo.pages.dev/privacy.html

## Install

```bash
npx -y incidentready-ai-mcp-server
```

MCP client config:

```json
{
  "mcpServers": {
    "incidentready-ai": { "command": "npx", "args": ["-y", "incidentready-ai-mcp-server"] }
  }
}
```

Note for directories: this is a local stdio server. It is not deployed to a
hosted endpoint and does not need to be — users run it on their own machine.

## Tools

- `assess_readiness` — 24-question readiness score 0-100 across 6 weighted domains with gaps and 7/30/90 roadmap.
- `generate_scenario` — Seeded deterministic tabletop scenario with injects, expected actions and pitfalls.
- `generate_runbook` — Agent incident runbook: roles, first 15/60 minutes, playbook, customer template, re-enable criteria.
- `kill_switch_checklist` — Kill-switch checklist: before / first 15 / first 60 / recovery.
- `evidence_log_template` — Evidence log template as CSV, Markdown or JSON.

Synthetic samples are labelled synthetic wherever they appear.

## Honest limits

Preparedness and documentation aid only. Not an incident-response service, not a penetration test, and not a guarantee of readiness.

## Paid rental (the full workspace)

Need team workspaces, tabletop history, client reports and approval workflow? IncidentReady AI rental: https://incidentready-ai-demo.pages.dev/ (Team $499/mo, Agency $999/mo, Enterprise $1,999/mo; 14-day paid pilot $499 credited to month one).

Pricing: Team $499/mo (2,000 requests/mo), Agency $999/mo (10,000 requests/mo), Enterprise $1,999/mo (50,000 requests/mo). 14-day paid pilot $499, fully credited toward month one, no auto-renew, no free trial. Higher tiers include more content, not just a higher
price: multi-client workspaces, white-label reports, approval workflow,
analytics, integrations and admin console by tier. The free MCP tools above
are genuinely useful alone; the rental adds the shared team workspace,
history, community and governance around them.

## License

MIT. The paid rental is a separate hosted service.
