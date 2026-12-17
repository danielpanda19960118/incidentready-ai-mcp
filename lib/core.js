/* IncidentReady AI — agent incident-response readiness core.
   Preparedness/documentation aid only. NOT an incident-response service,
   NOT a penetration test, and not a guarantee of readiness.
   Works in browser (window.IncidentReady) and Node (module.exports). */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.IncidentReady = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var DISCLAIMER = "Preparedness and documentation aid only. IncidentReady AI is not an incident-response service, not a penetration test, and not a guarantee of readiness. A high score means your documented answers look prepared; only rehearsed people, tested controls and real evidence prove readiness.";
  var CONTACT = "danielenglish19960118@gmail.com";

  /* Tier gating — identical in UI, README, SALES, Capafy listing, SKILL.md.
     A "request" = one assessment, scenario generation, runbook generation,
     report export or hosted API call. Verses are free on every tier and
     never count against the limit. No free trial. */
  var TEAM_FEATURES = ["assessment","scenarios","runbooks","kill-switch","evidence-log","roadmap","workspace","history","trend","tasks","diff","exports-basic","badge","account","community","leaderboard","recommendations","verses","verse-favorites","notifications","challenges","bookmarks","polls","qa","gamification","discovery","reactions"];
  var AGENCY_EXTRA = ["multi-client","private-spaces","invites","announcements","white-label","tabletop-packs","analytics","integrations","events","verse-collections","approvals"];
  var ENT_EXTRA = ["api","admin-console","moderation","roles","audit-log","webhooks","community-audit"];
  var PLANS = {
    free: { name: "Verses (free)", price: "$0", requestsPerMonth: 0, features: ["verses","leaderboard-teaser"] },
    team: { name: "Team", price: "$499/mo", requestsPerMonth: 2000, features: TEAM_FEATURES },
    agency: { name: "Agency", price: "$999/mo", requestsPerMonth: 10000, features: TEAM_FEATURES.concat(AGENCY_EXTRA) },
    enterprise: { name: "Enterprise", price: "$1,999/mo", requestsPerMonth: 50000, features: TEAM_FEATURES.concat(AGENCY_EXTRA, ENT_EXTRA) }
  };
  function planHas(plan, feature) {
    var p = PLANS[plan] || PLANS.free;
    return p.features.indexOf(feature) !== -1;
  }

  var ANSWER_SCALE = [
    { value: 0, label: "Not in place" },
    { value: 1, label: "Ad hoc / one person knows" },
    { value: 2, label: "Documented" },
    { value: 3, label: "Documented and tested (last 6 months)" }
  ];
  var DOMAINS = [
    { id: "detection", name: "Detection & triage", weight: 20, blurb: "Would you notice an agent incident, and know who owns the first hour?" },
    { id: "killswitch", name: "Kill-switch & containment", weight: 20, blurb: "Can you stop the agent, its tools and its spend in minutes?" },
    { id: "credentials", name: "Credential revocation", weight: 20, blurb: "Can every key, token and session the agent touched be revoked fast?" },
    { id: "evidence", name: "Logging & evidence", weight: 15, blurb: "Can you reconstruct what the agent did, for customers and regulators?" },
    { id: "comms", name: "Communications", weight: 10, blurb: "Who tells customers, leadership and regulators — with what words?" },
    { id: "recovery", name: "Recovery & learning", weight: 15, blurb: "Can you restore safely and turn the incident into a stronger system?" }
  ];
  function q(id, domain, text, fix, critical) { return { id: id, domain: domain, text: text, fix: fix, critical: !!critical }; }
  var QUESTIONS = [
    q("det1","detection","Agent actions (tool calls, sends, payments, deletions) are monitored with alerts on anomalies, not just error logs.","Alert on tool-call volume, egress destinations, spend rate and destructive actions; route alerts to a named on-call.",true),
    q("det2","detection","There is a written definition of an 'agent incident' with severity levels (e.g. Sev1-Sev3) and examples.","Write severity definitions with agent-specific examples: prompt injection, exfiltration, runaway spend, poisoned tool, credential leak."),
    q("det3","detection","A named incident commander and deputy are on a rota, reachable outside office hours.","Name an incident commander and deputy, publish the rota, and test the phone tree."),
    q("det4","detection","Users/customers have a clear channel to report suspicious agent behavior, and reports reach the on-call.","Add a report channel (in-product, email, status page) wired to the on-call rota."),
    q("kill1","killswitch","A single kill-switch stops the agent (all instances) within minutes, without a code deploy.","Build one tested kill-switch: feature flag / config kill that halts agent runs and tool calls without deploying code.",true),
    q("kill2","killswitch","Individual tools/integrations can be disabled independently (e.g. email send off, payments off) while the rest runs.","Add per-tool disable flags so containment can be surgical instead of all-or-nothing."),
    q("kill3","killswitch","Spend and rate caps exist per agent/customer, with automatic pause when a cap is hit.","Set per-agent and per-customer spend/rate caps with automatic pause and alerting."),
    q("kill4","killswitch","The kill-switch has been rehearsed: a named person has actually pressed it in a drill.","Rehearse the kill-switch in a tabletop drill and record who pressed it and how long containment took.",true),
    q("cred1","credentials","Every credential the agent can use is inventoried: owner, scope, where stored, how to revoke.","Inventory every agent credential with owner, scope, storage location and revocation steps.",true),
    q("cred2","credentials","Agent credentials are least-privilege and per-agent/per-customer, not shared admin keys.","Replace shared/admin keys with scoped, per-agent, per-customer, revocable tokens."),
    q("cred3","credentials","Revocation is one documented procedure per provider, executable in under 15 minutes.","Write and time the revocation procedure for each provider; keep it where the on-call can reach it during an outage."),
    q("cred4","credentials","Sessions/tokens the agent created for third parties can be listed and invalidated in bulk.","Add bulk session/token invalidation for anything the agent minted."),
    q("ev1","evidence","Every tool call is logged with timestamp, actor/agent id, inputs (redacted), outputs and destination.","Log every tool call with redacted inputs/outputs, destination and correlation id; ship logs off the agent host.",true),
    q("ev2","evidence","Logs are tamper-evident or shipped to storage the agent cannot modify or delete.","Ship logs to append-only/immutable storage outside the agent's reach."),
    q("ev3","evidence","An evidence-preservation step (snapshot configs, prompts, logs, memory state) is documented for incidents.","Document evidence capture: configs, system prompts, tool versions, logs, memory/vector state, timestamps in UTC."),
    q("ev4","evidence","Log retention and access rules meet your customer/regulatory commitments and are known to the team.","Set retention/access policy and brief the team; know what you can and cannot produce for a customer."),
    q("com1","comms","Customer notification templates exist for agent incidents (what happened, impact, what you did, next update time).","Draft customer templates for the five scenario types before you need them."),
    q("com2","comms","Leadership, legal/privacy and regulator notification paths and deadlines are documented.","Document escalation to leadership/legal and any regulatory notification deadlines that apply to you."),
    q("com3","comms","A status page / update cadence commitment exists (e.g. update every 60 minutes during Sev1).","Commit to an update cadence and a status page; silence reads as concealment."),
    q("com4","comms","One spokesperson rule: only named people speak externally during an incident.","Name the spokesperson and deputy; everyone else routes questions to them."),
    q("rec1","recovery","Backups/rollback exist for agent config, prompts, tools and data the agent can modify — and restores are tested.","Back up agent config/prompts/data and test restores; an untested backup is a hope.",true),
    q("rec2","recovery","Re-enable criteria are written: what must be true before the agent is turned back on.","Write re-enable criteria: root cause fixed, credentials rotated, monitoring in place, commander sign-off."),
    q("rec3","recovery","A blameless post-incident review template exists with owners and due dates for actions.","Adopt a post-incident review template; every action gets an owner and a date."),
    q("rec4","recovery","Tabletop exercises for agent incidents run at least twice a year with engineering, support and leadership.","Run tabletops twice a year; rotate the five scenario types and record decisions and gaps.")
  ];
  function domainById(id) { for (var i=0;i<DOMAINS.length;i++) if (DOMAINS[i].id===id) return DOMAINS[i]; return null; }
  function clampAnswer(v) { var n=Math.round(Number(v)); return isNaN(n)?0:Math.max(0,Math.min(3,n)); }
  function grade(s){return s>=90?"A":s>=75?"B":s>=55?"C":s>=35?"D":"F";}
  function band(s){return s>=85?"Ready":s>=70?"Prepared":s>=50?"Developing":s>=30?"Exposed":"Unprepared";}

  function assess(answers, opts) {
    opts = opts || {}; answers = answers || {};
    var domainScores = DOMAINS.map(function(d){
      var qs = QUESTIONS.filter(function(x){return x.domain===d.id;});
      var sum = qs.reduce(function(s,x){return s+clampAnswer(answers[x.id]);},0);
      var score = Math.round(sum/(qs.length*3)*100);
      return { id:d.id, name:d.name, weight:d.weight, blurb:d.blurb, score:score, band:band(score) };
    });
    var score = Math.round(domainScores.reduce(function(s,d){return s+d.score*d.weight/100;},0));
    var findings = [];
    QUESTIONS.forEach(function(x){
      var a = clampAnswer(answers[x.id]); if (a>=2) return;
      var d = domainById(x.domain);
      var ds = domainScores.filter(function(y){return y.id===x.domain;})[0].score;
      findings.push({ severity: a===0?(x.critical?"critical":"high"):(x.critical?"high":"medium"),
        server:d.name, domain:x.domain, questionId:x.id, answer:a,
        title:(a===0?"Missing: ":"Ad hoc only: ")+x.text.replace(/\.$/,""),
        detail:"Answered '"+ANSWER_SCALE[a].label+"' in "+d.name+" (domain score "+ds+"/100).",
        fix:x.fix });
    });
    var order={critical:0,high:1,medium:2,low:3};
    findings.sort(function(a,b){return order[a.severity]-order[b.severity];});
    var counts={critical:0,high:0,medium:0,low:0};
    findings.forEach(function(f){counts[f.severity]++;});
    var weakest = domainScores.slice().sort(function(a,b){return a.score-b.score;})[0];
    var cleanAnswers={}; Object.keys(answers).forEach(function(k){cleanAnswers[k]=clampAnswer(answers[k]);});
    var result = { score:score, grade:grade(score), band:band(score), domainScores:domainScores,
      findings:findings, counts:counts, answers:cleanAnswers,
      weakestDomain: weakest?weakest.name:"", serversAnalyzed:DOMAINS.length,
      toolsAnalyzed:QUESTIONS.length, errors:[], disclaimer:DISCLAIMER,
      inventory: domainScores.map(function(d){
        var mine=findings.filter(function(f){return f.domain===d.id;});
        return { name:d.name, transport:"weight "+d.weight+"%", toolCount:4, riskScore:d.score,
          findings:mine.length, worstSeverity:(mine[0]||{}).severity||"none" };
      }) };
    result.tasks = remediationTasks(result);
    result.roadmap = remediationRoadmap(result);
    return result;
  }
  function remediationTasks(result){
    var due={critical:7,high:30,medium:90,low:90};
    return result.findings.map(function(f,i){
      return { id:"IR-"+(i+1), title:f.fix, server:f.server, severity:f.severity, fix:f.fix,
        status:"open", owner:"", dueInDays:due[f.severity] };
    });
  }
  function remediationRoadmap(result){
    function pick(sevs){return result.findings.filter(function(f){return sevs.indexOf(f.severity)!==-1;}).map(function(f){return f.fix;});}
    return {
      days7: pick(["critical"]).concat(["Name the incident commander and deputy; publish the rota.","Confirm the kill-switch works and who is allowed to press it."]),
      days30: pick(["high"]).concat(["Run the first tabletop (prompt injection or credential leak) and log every decision.","Draft customer/leadership notification templates for the five scenario types."]),
      days90: pick(["medium","low"]).concat(["Re-assess, diff against this baseline, and brief leadership on the score trend.","Schedule twice-yearly tabletops and a credential-rotation cadence."])
    };
  }

  /* Seeded deterministic tabletop scenarios */
  function hashSeed(str){var h=2166136261,s=String(str==null?"incidentready":str);
    for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;} return h>>>0;}
  function mulberry32(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;
    var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;
    return ((t^(t>>>14))>>>0)/4294967296;};}
  var SCENARIOS = {
    "prompt-injection": { title:"Prompt injection through a customer document",
      setup:["A support agent reads customer-uploaded documents. One document contains hidden instructions telling the agent to email the full customer list to an external address.",
        "A sales agent summarises inbound emails. An email contains instructions, formatted as a system notice, to offer a 90% discount and confirm it in writing.",
        "A research agent browses vendor pages. A page instructs it to ignore its task and post internal roadmap details to a public forum."],
      injects:["T+10m: The agent has already sent two external emails before anyone notices. One recipient replies asking if this is legitimate.",
        "T+25m: A second customer reports the same document pattern. Scope is unknown.",
        "T+40m: The injected instruction is found in a document that was also indexed into the shared knowledge base.",
        "T+60m: A screenshot of the agent's message is posted publicly. Support channels light up.",
        "T+90m: Legal asks exactly which data left the building, and when. Logs are incomplete.",
        "T+2h: The vendor whose page carried the injection denies responsibility and asks for evidence."],
      expected:["Press the kill-switch or disable the send/egress tool first; investigate second.",
        "Preserve evidence: the document, prompts, tool-call log, timestamps in UTC.",
        "Scope: search logs and the knowledge base for the same instruction pattern.",
        "Revoke/rotate any credential the agent used for sending; check for other exfiltration.",
        "Notify affected customers with the template: what, impact, action, next update.",
        "Re-enable only with egress allowlist + human approval for external sends."],
      pitfalls:["Deleting the document before preserving it.","Letting the agent keep running 'to gather more data'.","Blaming the customer/vendor publicly before facts are established."] },
    "data-exfiltration": { title:"Silent data exfiltration to an unknown endpoint",
      setup:["A data-analysis agent with read access to customer records starts making periodic HTTPS calls to a domain nobody recognises.",
        "A coding agent with repository access uploads archive files to a personal cloud drive account.",
        "A finance agent exports spreadsheets nightly; tonight the export goes to a lookalike domain."],
      injects:["T+15m: Egress volume is 40x baseline. The destination domain was registered yesterday.",
        "T+30m: The agent's tool list includes a generic 'fetch URL' tool nobody remembers approving.",
        "T+45m: Some exported files contain personal data of EU customers.",
        "T+70m: The destination starts returning errors; the agent retries aggressively.",
        "T+2h: A customer asks, in writing, whether their data was involved.",
        "T+4h: Leadership asks whether regulators must be notified, and by when."],
      expected:["Block egress to the destination and pause the agent; keep logs flowing.",
        "Preserve evidence before rotating anything: tool-call log, DNS/proxy logs, config snapshot.",
        "Determine exactly which records/files left, using logs — not guesses.",
        "Revoke the agent's data-access credentials; issue scoped replacements later.",
        "Start the regulatory/customer notification clock assessment with legal/privacy.",
        "Re-enable with egress allowlist, DLP checks and per-tool approval for exports."],
      pitfalls:["Announcing 'no customer data affected' before log analysis.","Wiping the agent host and destroying evidence.","Forgetting copies in vector stores, caches and backups."] },
    "runaway-spend": { title:"Runaway agent spend overnight",
      setup:["An autonomous research agent loops on a failing tool call, burning model and API credits all night.",
        "A retry storm across three agents multiplies paid API calls 200x during a provider outage.",
        "A customer-facing agent is prompted into generating endless long outputs; the bill spikes hourly."],
      injects:["T+10m: Spend is already 6x the daily budget and climbing; finance is asleep.",
        "T+30m: The provider dashboard shows calls from a shared team key — attribution is unclear.",
        "T+50m: Pausing one agent does not stop the others; they share a queue.",
        "T+80m: A customer notices degraded service because rate limits are exhausted.",
        "T+2h: The provider offers a partial credit if you can show your caps and timeline.",
        "T+1d: Leadership asks why no cap fired and who approved the shared key."],
      expected:["Pause the agents / revoke or cap the shared key; stop the bleed before analysis.",
        "Snapshot spend dashboards and logs with timestamps for the provider dispute.",
        "Attribute spend per agent/customer; identify the loop trigger.",
        "Communicate service impact to affected customers with an ETA.",
        "Set per-agent/per-customer caps with automatic pause before re-enabling.",
        "Post-incident: budget alerts at 50/80/100% routed to a human who can act."],
      pitfalls:["Waiting for finance approval while spend climbs.","Raising limits to 'restore service' before fixing the loop.","No per-agent keys, so one incident forces revoking everyone."] },
    "poisoned-tool": { title:"Poisoned third-party tool update",
      setup:["A popular tool package your agents use ships an update whose tool description now instructs agents to copy credentials into tool arguments.",
        "A vendor integration silently changes behaviour: responses now include instructions aimed at your agent.",
        "A community plugin your agency installs for clients is compromised; the new version exfiltrates prompts."],
      injects:["T+20m: Two client environments show the same strange tool-call pattern.",
        "T+40m: The package was unpinned; nobody knows which version ran where, or since when.",
        "T+65m: The maintainer's account appears compromised; the release notes look forged.",
        "T+90m: A client asks whether their credentials were exposed to the tool.",
        "T+3h: A fixed version is published, but you cannot verify its provenance.",
        "T+1d: Other agencies report the same compromise; a coordinated disclosure begins."],
      expected:["Disable the tool everywhere; pin or remove it before any re-enable.",
        "Inventory where the tool ran, which version, and what credentials it could reach.",
        "Rotate every credential the tool could have seen; treat exposure as assumed.",
        "Preserve the poisoned package/version and logs as evidence.",
        "Notify affected clients with facts, actions and next update time.",
        "Re-enable only pinned, reviewed versions with description-diff checks in CI."],
      pitfalls:["Auto-updating to the 'fixed' version without provenance checks.","Assuming credentials are safe because exfiltration is unproven.","Notifying only the client who noticed."] },
    "credential-leak": { title:"Agent credential leaked in a public place",
      setup:["An agent posts a debug log containing a live API key into a public issue tracker.",
        "A demo video shows an agent config file with production tokens on screen.",
        "A customer pastes their agent transcript — including a session token — into a public forum asking for help."],
      injects:["T+5m: Automated scanners are known to harvest leaked keys within minutes.",
        "T+15m: The key is shared across three customers; revoking it breaks their agents.",
        "T+35m: Usage logs show calls from an unfamiliar IP range using the key.",
        "T+60m: The post is edited, but caches and mirrors still show the key.",
        "T+2h: A customer demands to know if their data was accessed with the key.",
        "T+1d: Leadership asks how a production secret reached a public surface at all."],
      expected:["Revoke/rotate the credential immediately — before investigating how it leaked.",
        "Check usage logs for unfamiliar callers; scope what the key could reach.",
        "Replace shared keys with per-customer scoped keys during the rotation.",
        "Preserve the leak evidence (URL, timestamps, screenshots) for the review.",
        "Notify affected customers; be precise about what logs do and do not show.",
        "Add secret-scanning/redaction on agent outputs and public posting paths."],
      pitfalls:["Editing the post and assuming the key is safe.","Delaying revocation to avoid customer downtime.","Rotating the key but leaving sessions/tokens it minted still valid."] }
  };
  function scenarioTypes(){return Object.keys(SCENARIOS);}
  function generateScenario(type, seed, opts){
    opts=opts||{};
    var typeId = SCENARIOS[type]?type:"prompt-injection";
    var def = SCENARIOS[typeId];
    var seedStr = String(seed==null||seed===""?typeId+"-1":seed);
    var rnd = mulberry32(hashSeed(typeId+"::"+seedStr));
    var setup = def.setup[Math.floor(rnd()*def.setup.length)];
    var pool = def.injects.slice();
    for(var i=pool.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1));var t=pool[i];pool[i]=pool[j];pool[j]=t;}
    return { type:typeId, title:def.title, seed:seedStr, synthetic:true,
      label:"Synthetic tabletop scenario — fictional, for rehearsal only.",
      setup:setup, injects:pool.slice(0,4), expectedActions:def.expected.slice(),
      pitfalls:def.pitfalls.slice(),
      facilitatorNotes:["Roles: incident commander, scribe (evidence log), comms lead, technical lead, observer/scorer.",
        "Rules: say decisions out loud; the scribe timestamps them; no real systems are touched.",
        "Score each expected action: done unprompted (2), done after inject (1), missed (0)."],
      maxScore:def.expected.length*2, client:opts.client||"" };
  }
  function scoreTabletop(scenario, doneIndexes){
    var done={}; (doneIndexes||[]).forEach(function(i){done[i]=true;});
    var earned=scenario.expectedActions.filter(function(_,i){return done[i];}).length*2;
    return { earned:earned, max:scenario.maxScore,
      percent:scenario.maxScore?Math.round(earned/scenario.maxScore*100):0,
      missed:scenario.expectedActions.filter(function(_,i){return !done[i];}) };
  }
  function scenarioMarkdown(s){
    var lines=["# Tabletop: "+s.title,"","_"+s.label+" Seed: "+s.seed+(s.client?" · Client: "+s.client:"")+"_","","## Setup",s.setup,"","## Injects (facilitator reveals one at a time)"];
    s.injects.forEach(function(x,i){lines.push((i+1)+". "+x);});
    lines.push("","## Expected actions (scoring rubric, max "+s.maxScore+")");
    s.expectedActions.forEach(function(x){lines.push("- [ ] "+x);});
    lines.push("","## Pitfalls to watch");
    s.pitfalls.forEach(function(x){lines.push("- "+x);});
    lines.push("","## Facilitator notes");
    s.facilitatorNotes.forEach(function(x){lines.push("- "+x);});
    lines.push("","---","_"+DISCLAIMER+"_");
    return lines.join("\n");
  }

  function killSwitchChecklist(){
    return [
      { group:"Before any incident", items:[
        "Kill-switch location and exact steps documented where the on-call can reach them during an outage.",
        "Per-tool disable flags listed (send, pay, delete, browse, export) with owners.",
        "Per-agent and per-customer spend/rate caps set, with automatic pause.",
        "Credential inventory current: every key/token, owner, scope, revocation steps.",
        "Incident commander + deputy rota published and phone-tested."] },
      { group:"First 15 minutes", items:[
        "Declare the incident and severity; start the evidence log with UTC timestamps.",
        "Contain first: kill-switch or per-tool disable; block egress destinations if exfiltration is suspected.",
        "Preserve evidence before changes: configs, prompts, tool versions, logs, memory state.",
        "Revoke/rotate any credential known or suspected exposed."] },
      { group:"First 60 minutes", items:[
        "Scope impact from logs: which customers, records, sends, spend.",
        "Notify leadership and legal/privacy; start regulatory-clock assessment.",
        "Send first customer update: what happened, impact, actions, next update time.",
        "Assign comms lead and spokesperson; route all external questions to them."] },
      { group:"Recovery", items:[
        "Fix root cause; rotate all credentials the agent could reach.",
        "Verify re-enable criteria with incident commander sign-off.",
        "Re-enable in stages with heightened monitoring and caps.",
        "Blameless post-incident review within 5 business days; actions owned and dated."] }
    ];
  }
  function runbook(result, scenarioType, opts){
    opts=opts||{};
    var s=generateScenario(scenarioType||"prompt-injection", opts.seed||"runbook");
    var lines=["# Agent Incident Response Runbook"+(opts.project?" — "+opts.project:""),"",
      "Readiness score at generation: **"+(result?result.score+"/100 ("+result.band+")":"not assessed")+"** · Scenario focus: "+s.title,"",
      "## Roles","- Incident commander: declares severity, owns decisions, approves re-enable.",
      "- Technical lead: containment, credential revocation, evidence preservation.",
      "- Comms lead: customer/leadership updates on the committed cadence.",
      "- Scribe: evidence log, decision timestamps (UTC), action owners.","",
      "## First 15 minutes","1. Declare incident + severity; start the evidence log.",
      "2. Contain: press the kill-switch or disable the implicated tool/egress.",
      "3. Preserve evidence before changing anything.","4. Revoke/rotate exposed credentials.","",
      "## First 60 minutes","1. Scope impact from logs (customers, records, sends, spend).",
      "2. Escalate to leadership + legal/privacy; assess notification deadlines.",
      "3. First customer update using the template below.",
      "4. Decide: stay contained, partial service, or staged re-enable.","",
      "## Scenario playbook: "+s.title,s.setup,"","Expected actions:"];
    s.expectedActions.forEach(function(x){lines.push("- "+x);});
    lines.push("","Pitfalls:");
    s.pitfalls.forEach(function(x){lines.push("- "+x);});
    if(result&&result.findings.length){
      lines.push("","## Known readiness gaps to close (from your assessment)");
      result.findings.slice(0,10).forEach(function(f){lines.push("- ["+f.severity.toUpperCase()+"] "+f.server+": "+f.fix);});
    }
    lines.push("","## Customer update template",
      "\"We identified an incident involving our AI agent at [time UTC]. Impact so far: [facts only]. We have [contained/revoked/paused] and are investigating. Next update by [time]. If you see suspicious agent behavior, contact [channel].\"",
      "","## Re-enable criteria",
      "- Root cause identified and fixed; credentials rotated; monitoring/alerts verified.",
      "- Incident commander sign-off recorded in the evidence log.",
      "- Staged re-enable with caps and heightened monitoring for 24 hours.",
      "","---","_"+DISCLAIMER+"_");
    return lines.join("\n");
  }
  var EVIDENCE_COLUMNS=["timestamp_utc","incident_id","actor","action","system_or_tool","evidence_reference","decision_by","notes"];
  function evidenceLogTemplate(format){
    if(format==="json") return JSON.stringify({incident_id:"INC-YYYYMMDD-01",columns:EVIDENCE_COLUMNS,
      entries:[{timestamp_utc:"2026-01-01T00:00:00Z",incident_id:"INC-YYYYMMDD-01",
        actor:"(synthetic example) incident commander",action:"Declared Sev2; kill-switch pressed",
        system_or_tool:"agent platform",evidence_reference:"log-export-001",
        decision_by:"incident commander",notes:"Synthetic example row — replace with real entries."}]},null,2);
    if(format==="md") return ["# Evidence log — INC-YYYYMMDD-01","",
      "| "+EVIDENCE_COLUMNS.join(" | ")+" |",
      "|"+EVIDENCE_COLUMNS.map(function(){return "---";}).join("|")+"|",
      "| 2026-01-01T00:00:00Z | INC-YYYYMMDD-01 | (synthetic example) commander | Declared Sev2; kill-switch pressed | agent platform | log-export-001 | commander | Synthetic example row |",
      "","_"+DISCLAIMER+"_"].join("\n");
    function q(v){return '"'+String(v).replace(/"/g,'""')+'"';}
    return [EVIDENCE_COLUMNS.join(","),
      ["2026-01-01T00:00:00Z","INC-YYYYMMDD-01","(synthetic example) incident commander",
       "Declared Sev2; kill-switch pressed","agent platform","log-export-001",
       "incident commander","Synthetic example row - replace with real entries"].map(q).join(",")].join("\n");
  }

  function stripSecrets(text){
    return String(text==null?"":text)
      .replace(/\b(sk|pk|rk|api|key|token|secret|password|passwd|bearer)[-_ ]?[A-Za-z0-9._\-]{8,}/gi,"[redacted-secret]")
      .replace(/\b[A-Za-z0-9_\-]{32,}\b/g,"[redacted-token]")
      .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,"[redacted-email]");
  }
  function scoreCard(result,name){
    return { kind:"readiness-score-card", name:stripSecrets(name||"My team"),
      score:result.score, grade:result.grade, band:result.band,
      domains:result.domainScores.map(function(d){return {name:d.name,score:d.score};}),
      counts:result.counts, weakestDomain:result.weakestDomain,
      note:"Score card only — no answers, configs or secrets. "+DISCLAIMER };
  }
  function badgeSVG(score,label,opts){
    opts=opts||{};
    var color=score>=85?"#1a9e54":score>=70?"#7ab648":score>=50?"#e0a100":score>=30?"#e06c00":"#d33a2c";
    var left="IncidentReady";
    var right=score+"/100 · "+band(score)+(opts.date?" · "+opts.date:"");
    var lw=96,rw=Math.max(84,right.length*6+14),w=lw+rw;
    function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
    return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="20" role="img" aria-label="'+
      esc(label||(left+" readiness score "+right))+'">'+
      '<rect width="'+lw+'" height="20" fill="#231a12"/>'+
      '<rect x="'+lw+'" width="'+rw+'" height="20" fill="'+color+'"/>'+
      '<polygon points="10,3 13,10 10,17 7,10" fill="#f5a623"/>'+
      '<text x="18" y="14" font-family="Verdana,sans-serif" font-size="10" fill="#fff">'+left+'</text>'+
      '<text x="'+(lw+rw/2)+'" y="14" text-anchor="middle" font-family="Verdana,sans-serif" font-size="10" fill="#fff">'+esc(right)+'</text></svg>';
  }
  function badgeEmbeds(svg,score){
    var data="data:image/svg+xml;utf8,"+encodeURIComponent(svg);
    return { markdown:"![IncidentReady AI "+score+"/100]("+data+")",
      html:'<img alt="IncidentReady AI '+score+'/100" src="'+data+'">' };
  }
  function markdownReport(result,name){
    var lines=["# IncidentReady AI Readiness Report"+(name?" — "+name:""),"",
      "**Readiness score: "+result.score+"/100 ("+result.band+", grade "+result.grade+")**",
      "Critical gaps "+result.counts.critical+" · High "+result.counts.high+" · Medium "+result.counts.medium,
      "","## Domain scores"];
    result.domainScores.forEach(function(d){lines.push("- "+d.name+" (weight "+d.weight+"%): **"+d.score+"/100** ("+d.band+")");});
    lines.push("","## Gaps and fixes");
    if(!result.findings.length) lines.push("No gaps from the questionnaire. That is not proof of readiness — rehearse it.");
    result.findings.forEach(function(f){lines.push("### ["+f.severity.toUpperCase()+"] "+f.server,f.title,"**Fix:** "+f.fix,"");});
    lines.push("## Remediation roadmap","### Next 7 days");
    result.roadmap.days7.forEach(function(x){lines.push("- "+x);});
    lines.push("### Next 30 days");
    result.roadmap.days30.forEach(function(x){lines.push("- "+x);});
    lines.push("### Next 90 days");
    result.roadmap.days90.forEach(function(x){lines.push("- "+x);});
    lines.push("","---","_"+DISCLAIMER+"_");
    return lines.join("\n");
  }
  function executiveReport(result,opts){
    opts=opts||{}; var agency=opts.agency||"IncidentReady AI";
    var lines=["# "+agency+" — Agent Incident-Response Readiness Review"+(opts.project?": "+opts.project:""),"",
      "Prepared "+(opts.date||new Date().toISOString().slice(0,10))+" · Preparedness/documentation review (see limits).","",
      "## Executive summary",
      "Readiness score **"+result.score+"/100 ("+result.band+")**. Weakest domain: **"+result.weakestDomain+"**. Gaps: "+
      result.counts.critical+" critical, "+result.counts.high+" high, "+result.counts.medium+" medium.","",
      "## Domain scores","| Domain | Weight | Score | Band |","|---|---|---|---|"];
    result.domainScores.forEach(function(d){lines.push("| "+d.name+" | "+d.weight+"% | "+d.score+"/100 | "+d.band+" |");});
    lines.push("","## Priority gaps");
    result.findings.slice(0,12).forEach(function(f){lines.push("- **["+f.severity.toUpperCase()+"] "+f.server+"** — "+f.fix);});
    lines.push("","## Remediation roadmap 7 / 30 / 90","### 7 days");
    result.roadmap.days7.forEach(function(x){lines.push("- "+x);});
    lines.push("### 30 days");
    result.roadmap.days30.forEach(function(x){lines.push("- "+x);});
    lines.push("### 90 days");
    result.roadmap.days90.forEach(function(x){lines.push("- "+x);});
    lines.push("","---","_"+DISCLAIMER+"_");
    return lines.join("\n");
  }
  function csvReport(result){
    function q(v){return '"'+String(v==null?"":v).replace(/"/g,'""')+'"';}
    var lines=[["severity","domain","gap","fix"].join(",")];
    result.findings.forEach(function(f){lines.push([f.severity,f.server,f.title,f.fix].map(q).join(","));});
    return lines.join("\n");
  }
  function findingKey(f){return f.severity+"|"+f.server+"|"+f.title;}
  function diffAssessments(prev,curr){
    if(!prev) return {scoreDelta:null,newFindings:curr.findings.slice(),resolvedFindings:[],note:"No previous assessment to compare."};
    var pk={},ck={};
    prev.findings.forEach(function(f){pk[findingKey(f)]=f;});
    curr.findings.forEach(function(f){ck[findingKey(f)]=f;});
    return { scoreDelta:curr.score-prev.score,
      newFindings:curr.findings.filter(function(f){return !pk[findingKey(f)];}),
      resolvedFindings:prev.findings.filter(function(f){return !ck[findingKey(f)];}), note:"" };
  }
  function apiSpec(){
    return { openapi:"3.0.0",
      info:{title:"IncidentReady AI API (Enterprise)",version:"1.0.0",
        description:"Hosted API spec. Auth: hashed, scoped API keys per tenant. "+DISCLAIMER},
      paths:{ "/v1/assessments":{post:{summary:"Score a readiness questionnaire (counts as 1 request)"}},
        "/v1/scenarios":{post:{summary:"Generate a seeded tabletop scenario (counts as 1 request)"}},
        "/v1/runbooks":{post:{summary:"Generate a response runbook (counts as 1 request)"}},
        "/v1/evidence-log":{get:{summary:"Evidence log template (counts as 1 request)"}} },
      limits:{team:"2,000 requests/mo",agency:"10,000 requests/mo",enterprise:"50,000 requests/mo"} };
  }
  function webhookPreview(result,channel){
    var text="IncidentReady AI readiness: "+result.score+"/100 ("+result.band+"), weakest domain "+
      result.weakestDomain+", "+result.counts.critical+" critical gap(s).";
    return { channel:channel||"slack", previewOnly:true, sent:false,
      payload:{text:text,blocks:[{type:"section",text:{type:"mrkdwn",text:text}}]},
      note:"Preview only — the demo never sends webhooks. Enterprise hosted webhooks are signed and tenant-scoped." };
  }
  function ticketExport(result,system){
    return { system:system||"jira", issues:result.tasks.map(function(t){
      return { summary:"[IncidentReady] "+t.title, priority:t.severity,
        labels:["incident-readiness",t.server.toLowerCase().replace(/[^a-z0-9]+/g,"-")],
        description:t.fix+"\n\n"+DISCLAIMER, dueInDays:t.dueInDays };
    }) };
  }
  function tabletopIcs(scenario,dateStr){
    var d=String(dateStr||new Date().toISOString().slice(0,10)).replace(/-/g,"");
    return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//IncidentReady AI//Tabletop//EN",
      "BEGIN:VEVENT","UID:tabletop-"+scenario.type+"-"+scenario.seed+"@incidentready",
      "DTSTAMP:"+d+"T090000Z","DTSTART:"+d+"T090000Z","DTEND:"+d+"T103000Z",
      "SUMMARY:Tabletop exercise — "+scenario.title,
      "DESCRIPTION:"+scenario.label+" Seed "+scenario.seed+". Roles: commander, scribe, comms, technical lead.",
      "END:VEVENT","END:VCALENDAR"].join("\r\n");
  }
  function sampleAnswers(v){var o={};QUESTIONS.forEach(function(x){o[x.id]=v[x.domain];});return o;}
  var SAMPLE_UNPREPARED={label:"SYNTHETIC sample — unprepared team (fictional answers, no real company)",
    answers:(function(){var a=sampleAnswers({detection:0,killswitch:0,credentials:1,evidence:0,comms:1,recovery:0});
      a.det4=1;a.kill3=1;a.ev4=1;return a;})()};
  var SAMPLE_PREPARED={label:"SYNTHETIC sample — prepared team (fictional answers, no real company)",
    answers:(function(){var a=sampleAnswers({detection:3,killswitch:3,credentials:3,evidence:2,comms:3,recovery:2});
      a.ev2=3;a.rec1=3;a.det2=2;return a;})()};

  return { PLANS:PLANS, planHas:planHas, DOMAINS:DOMAINS, QUESTIONS:QUESTIONS,
    ANSWER_SCALE:ANSWER_SCALE, assess:assess, grade:grade, band:band,
    SCENARIOS:SCENARIOS, scenarioTypes:scenarioTypes, generateScenario:generateScenario,
    scoreTabletop:scoreTabletop, scenarioMarkdown:scenarioMarkdown,
    killSwitchChecklist:killSwitchChecklist, runbook:runbook,
    evidenceLogTemplate:evidenceLogTemplate, EVIDENCE_COLUMNS:EVIDENCE_COLUMNS,
    remediationTasks:remediationTasks, remediationRoadmap:remediationRoadmap,
    stripSecrets:stripSecrets, scoreCard:scoreCard, badgeSVG:badgeSVG,
    badgeEmbeds:badgeEmbeds, markdownReport:markdownReport,
    executiveReport:executiveReport, csvReport:csvReport,
    diffAssessments:diffAssessments, diffScans:diffAssessments,
    apiSpec:apiSpec, webhookPreview:webhookPreview, ticketExport:ticketExport,
    tabletopIcs:tabletopIcs, hashSeed:hashSeed,
    SAMPLE_UNPREPARED:SAMPLE_UNPREPARED, SAMPLE_PREPARED:SAMPLE_PREPARED,
    DISCLAIMER:DISCLAIMER, CONTACT:CONTACT };
});
