#!/usr/bin/env node
/* IncidentReady AI — zero-dependency MCP server (stdio JSON-RPC).
   Tools dispatch to lib/core.js: assess_readiness, generate_scenario,
   generate_runbook, kill_switch_checklist, evidence_log_template.
   Preparedness/documentation aid only; not an incident-response
   service, not a penetration test, not a guarantee of readiness.
   Pricing: Team $499/mo (2,000 requests/mo), Agency $999/mo
   (10,000 requests/mo), Enterprise $1,999/mo (50,000 requests/mo).
   14-day paid pilot $499 fully credited, no auto-renew, no free trial. */
"use strict";
const IR = require("./lib/core.js");

const TOOLS = [
  { name: "assess_readiness",
    description: "Score agent incident-response readiness 0-100 from questionnaire answers (24 questions, 6 weighted domains). Returns score, band, domain scores, gaps with fixes, 7/30/90 roadmap. Counts as 1 request.",
    inputSchema: { type: "object", properties: {
      answers: { type: "object", description: "Map of question id to 0-3 (0 not in place, 1 ad hoc, 2 documented, 3 documented and tested)." },
      sample: { type: "string", enum: ["unprepared", "prepared"], description: "Use a labelled synthetic sample instead of answers." }
    } } },
  { name: "generate_scenario",
    description: "Generate a seeded, deterministic tabletop scenario (prompt-injection, data-exfiltration, runaway-spend, poisoned-tool, credential-leak) with injects, expected actions and pitfalls. Same type+seed = same scenario. Counts as 1 request.",
    inputSchema: { type: "object", properties: {
      type: { type: "string" }, seed: { type: "string" }, client: { type: "string" }
    }, required: ["type"] } },
  { name: "generate_runbook",
    description: "Generate an agent incident response runbook (roles, first 15/60 minutes, scenario playbook, customer template, re-enable criteria), embedding assessment gaps when answers are given. Counts as 1 request.",
    inputSchema: { type: "object", properties: {
      type: { type: "string" }, seed: { type: "string" },
      project: { type: "string" }, answers: { type: "object" }
    } } },
  { name: "kill_switch_checklist",
    description: "Return the kill-switch checklist (before / first 15 / first 60 / recovery). Counts as 1 request.",
    inputSchema: { type: "object", properties: {} } },
  { name: "evidence_log_template",
    description: "Return an evidence log template as csv, md or json. Counts as 1 request.",
    inputSchema: { type: "object", properties: {
      format: { type: "string", enum: ["csv", "md", "json"] } } } }
];

function callTool(name, args) {
  args = args || {};
  if (name === "assess_readiness") {
    const answers = args.sample === "prepared" ? IR.SAMPLE_PREPARED.answers
      : args.sample === "unprepared" ? IR.SAMPLE_UNPREPARED.answers
      : (args.answers || {});
    const r = IR.assess(answers);
    return { score: r.score, grade: r.grade, band: r.band,
      domainScores: r.domainScores, counts: r.counts,
      weakestDomain: r.weakestDomain, findings: r.findings,
      roadmap: r.roadmap, disclaimer: r.disclaimer,
      syntheticSample: args.sample || null };
  }
  if (name === "generate_scenario")
    return IR.generateScenario(args.type, args.seed, { client: args.client || "" });
  if (name === "generate_runbook") {
    const result = args.answers ? IR.assess(args.answers) : null;
    return { runbook: IR.runbook(result, args.type || "prompt-injection",
      { seed: args.seed || "runbook", project: args.project || "" }),
      disclaimer: IR.DISCLAIMER };
  }
  if (name === "kill_switch_checklist")
    return { checklist: IR.killSwitchChecklist(), disclaimer: IR.DISCLAIMER };
  if (name === "evidence_log_template")
    return { format: args.format || "csv",
      template: IR.evidenceLogTemplate(args.format || "csv") };
  throw new Error("Unknown tool: " + name);
}

function handle(msg) {
  if (!msg || typeof msg !== "object") return null;
  if (msg.method === "initialize")
    return { jsonrpc: "2.0", id: msg.id, result: {
      protocolVersion: "2024-11-05",
      serverInfo: { name: "incidentready-ai-mcp", version: "1.0.0" },
      capabilities: { tools: {} } } };
  if (msg.method === "tools/list")
    return { jsonrpc: "2.0", id: msg.id, result: { tools: TOOLS } };
  if (msg.method === "tools/call") {
    try {
      const out = callTool(msg.params.name, msg.params.arguments);
      return { jsonrpc: "2.0", id: msg.id, result: {
        content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } };
    } catch (e) {
      return { jsonrpc: "2.0", id: msg.id, result: {
        content: [{ type: "text", text: "Error: " + e.message }], isError: true } };
    }
  }
  if (msg.id != null)
    return { jsonrpc: "2.0", id: msg.id,
      error: { code: -32601, message: "Method not found: " + msg.method } };
  return null;
}

if (require.main === module) {
  let buf = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf("\n")) !== -1) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line) continue;
      let msg; try { msg = JSON.parse(line); } catch (e) { continue; }
      const res = handle(msg);
      if (res) process.stdout.write(JSON.stringify(res) + "\n");
    }
  });
}
module.exports = { TOOLS, callTool, handle };
