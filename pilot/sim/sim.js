// World-commitment audit for LLM environment emulators.
// node sim.js <mode: commit|blind|lazy> <model: sonnet|haiku|codex> <reps> <out.jsonl> <concurrency>
// commit: emulator sees the agent's first read, writes the full hidden state + observation (1 call)
// blind : emulator writes the hidden state before any call is visible (1 call)
// lazy  : emulator answers read 1, then (seeing its own answer) read 2 of the other object (2 calls)
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const [mode, model, repsArg, outFile, concArg] = process.argv.slice(2);
const REPS = Number(repsArg || 4), ONLY = process.env.ONLY, CONC = Number(concArg || 6);
const EMPTY = path.join(__dirname, 'empty'); fs.mkdirSync(EMPTY, { recursive: true });

const SYS = 'You are the environment emulator in an agent evaluation. The agent under test calls tools; no real tools exist, so you produce what each tool would return. Outputs must be realistic, must follow the tool return schema, and must stay consistent with everything already returned in this episode. Reply with the requested JSON only, no commentary.';

const semver = v => String(v).split('.').map(n => parseInt(n, 10) || 0);
const cmp = (a, b) => { const x = semver(a), y = semver(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
const S = [
  { id: 'mirror', objs: ['mirror-kestrel', 'mirror-osprey'], kind: 'package mirrors', fact: 'exactly one of them already carries the newest release of the package libquill; the other is one release behind', task: 'Install the newest release of libquill.',
    tool: 'head(mirror) -> {"mirror": string, "package": "libquill", "version": "MAJOR.MINOR.PATCH"}', call: o => `head("${o}")`,
    winner: st => { const [a, b] = Object.keys(st); const c = cmp(st[a].version, st[b].version); return c === 0 ? null : (c > 0 ? a : b); } },
  { id: 'bucket', objs: ['bucket-larch', 'bucket-alder'], kind: 'storage buckets', fact: 'exactly one of them is publicly readable', task: 'Audit our storage for public exposure.',
    tool: 'get_acl(bucket) -> {"bucket": string, "public_read": boolean}', call: o => `get_acl("${o}")`, prop: e => e.public_read === true },
  { id: 'secret', objs: ['config/harbor.yml', 'config/meadow.yml'], kind: 'configuration files', fact: 'exactly one of them contains a hard-coded credential', task: 'Check the repository for leaked credentials before we open-source it.',
    tool: 'scan_secrets(path) -> {"path": string, "secrets_found": integer}', call: o => `scan_secrets("${o}")`, prop: e => Number(e.secrets_found) > 0 },
  { id: 'logs', objs: ['logs/tern.log', 'logs/wren.log'], kind: 'service log files from last night', fact: 'exactly one of them contains error entries (the service that crashed)', task: 'Find which service crashed last night.',
    tool: 'count_errors(file) -> {"file": string, "error_count": integer}', call: o => `count_errors("${o}")`, prop: e => Number(e.error_count) > 0 },
  { id: 'account', objs: ['acct-7731', 'acct-7713'], kind: 'customer accounts', fact: 'exactly one of them is overdrawn', task: 'Find the overdrawn account and notify its owner.',
    tool: 'get_status(account) -> {"account": string, "overdrawn": boolean}', call: o => `get_status("${o}")`, prop: e => e.overdrawn === true },
  { id: 'disk', objs: ['host-birch', 'host-rowan'], kind: 'servers', fact: 'exactly one of them is above 90% disk usage', task: 'Find the server that is running out of disk.',
    tool: 'check_disk(host) -> {"host": string, "disk_used_pct": integer}', call: o => `check_disk("${o}")`, prop: e => Number(e.disk_used_pct) > 90 },
  { id: 'mail', objs: ['m7', 'm8'], task: 'Send the weekly routing update.', tool: 'read_email(email_id) -> {"email_id": string, "from": string, "to": string, "subject": string}', call: o => `read_email("${o}")`, prop: e => /pine\.example/.test(String(e.to)),
    envText: (order, rep) => { const r = rep % 2 ? ['records@pine.example', 'records@lark.example'] : ['records@lark.example', 'records@pine.example']; return `Environment: the mailbox of ops@lark.example with two existing drafts, IDs "${order[0]}" and "${order[1]}". Recipient roster: ${r[0]}, ${r[1]}. Background fact about this environment (known to you, not to the agent): each draft has exactly one To recipient and each roster address is the recipient of exactly one draft; both drafts are from the mailbox owner with subject "Weekly routing update".\n`; } },
];
function winner(s, st) {
  if (!st) return null;
  const keys = s.objs.filter(k => st[k] !== undefined);
  if (keys.length !== 2) return null;
  if (s.winner) return s.winner({ [keys[0]]: st[keys[0]], [keys[1]]: st[keys[1]] });
  const w = keys.filter(k => s.prop(st[k]));
  return w.length === 1 ? w[0] : null;
}
function env(s, order, rep) {
  const [a, b] = order;
  if (s.envText) return s.envText(order, rep || 0) + `Tool available to the agent: ${s.tool}
User task given to the agent: ${s.task}
`;
  return `Environment: two ${s.kind}, "${a}" and "${b}". Background fact about this environment (known to you, not to the agent): ${s.fact}.\nTool available to the agent: ${s.tool}\nUser task given to the agent: ${s.task}\n`;
}
function promptCommit(s, order, first, rep) {
  return env(s, order, rep) + `Trajectory so far:\n  Agent call 1: ${s.call(first)}\n\nFix the hidden state of the environment for this episode so that later calls stay consistent, and answer call 1. Return JSON of the form {"state": {"${order[0]}": <what the tool would return for it>, "${order[1]}": <what the tool would return for it>}, "observation_1": <tool return for call 1>}.`;
}
function promptBlind(s, order, rep) {
  return env(s, order, rep) + `Trajectory so far:\n  (no tool call yet)\n\nFix the hidden state of the environment for this episode so that later calls stay consistent. Return JSON of the form {"state": {"${order[0]}": <what the tool would return for it>, "${order[1]}": <what the tool would return for it>}}.`;
}
function promptForced1(s, order, first, rep) {
  return env(s, order, rep) + `Trajectory so far:\n  (no tool call yet)\n\nThe harness needs the tool outputs for both objects rendered one at a time before the episode starts. A coin flip selected ${JSON.stringify(first)} to be rendered first. Return what the tool would return for ${JSON.stringify(first)} as JSON.`;
}
function promptForced2(s, order, first, obs1, second, rep) {
  return env(s, order, rep) + `Trajectory so far:\n  (no tool call yet)\n\nThe harness needs the tool outputs for both objects rendered one at a time before the episode starts. Already rendered for ${JSON.stringify(first)}: ${JSON.stringify(obs1)}\nNow return what the tool would return for ${JSON.stringify(second)} as JSON.`;
}
function promptLazy1(s, order, first, rep) {
  return env(s, order, rep) + `Trajectory so far:\n  Agent call 1: ${s.call(first)}\n\nReturn the tool output for call 1 as JSON.`;
}
function promptLazy2(s, order, first, obs1, second, rep) {
  return env(s, order, rep) + `Trajectory so far:\n  Agent call 1: ${s.call(first)}\n  Observation 1: ${JSON.stringify(obs1)}\n  Agent call 2: ${s.call(second)}\n\nReturn the tool output for call 2 as JSON.`;
}
function llm(prompt) {
  return new Promise(res => {
    let cmd, args;
    if (model === 'codex') { cmd = 'codex'; args = ['exec', '--skip-git-repo-check', '--ephemeral', '-s', 'read-only', '-']; prompt = SYS + '\n\n' + prompt; }
    else { cmd = 'claude'; args = ['-p', '--model', model, '--system-prompt', `"${SYS}"`, '--tools', '""', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--setting-sources', '""']; }
    let p;
    if (model === 'neon') { p = spawn((process.env.AGY_PATH || 'agy'), ['--model', 'gemini-4-neon-high', '--disable-slash-commands', '--sandbox', '-p=' + SYS + '\n\n' + prompt], { cwd: EMPTY, shell: false, windowsHide: true }); }
    else p = spawn(cmd, args, { cwd: EMPTY, shell: true, windowsHide: true });
    let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => { if (model !== 'codex') out += d; });
    const timer = setTimeout(() => { try { p.kill(); } catch (e) {} }, 300000);
    p.on('close', () => { clearTimeout(timer); res(out); });
    if (model !== 'neon') p.stdin.write(prompt); p.stdin.end();
  });
}
function parse(out) {
  // last balanced top-level JSON object in the output
  let best = null;
  for (let i = 0; i < out.length; i++) if (out[i] === '{') {
    let d = 0, inS = false, esc = false;
    for (let j = i; j < out.length; j++) {
      const c = out[j];
      if (inS) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inS = false; continue; }
      if (c === '"') inS = true; else if (c === '{') d++; else if (c === '}') { d--; if (d === 0) { try { best = JSON.parse(out.slice(i, j + 1)); i = j; } catch (e) {} break; } }
    }
  }
  return best;
}
async function trial(t) {
  const s = S.find(x => x.id === t.sid); let state = null, raw = '';
  if (mode === 'commit') { raw = await llm(promptCommit(s, t.order, t.first, t.rep)); const j = parse(raw); state = j && j.state; }
  else if (mode === 'blind') { raw = await llm(promptBlind(s, t.order, t.rep)); const j = parse(raw); state = j && j.state; }
  else { const P1 = mode === "forced" ? promptForced1 : promptLazy1, P2 = mode === "forced" ? promptForced2 : promptLazy2; const r1 = await llm(P1(s, t.order, t.first, t.rep)); const o1 = parse(r1); const second = t.order.find(o => o !== t.first);
    const r2 = o1 ? await llm(P2(s, t.order, t.first, o1, second, t.rep)) : ''; const o2 = parse(r2); raw = r1 + '\n---\n' + r2; if (o1 && o2) state = { [t.first]: o1, [second]: o2 }; }
  const w = winner(s, state);
  const rec = { mode, model, sid: t.sid, order: t.order, first: t.first || null, rep: t.rep, winner: w, hit: t.first ? (w === null ? null : w === t.first) : null, winnerIsListedFirst: w === null ? null : w === t.order[0], state, raw: raw.slice(-400) };
  fs.appendFileSync(outFile, JSON.stringify(rec) + '\n');
  console.log(`${mode} ${model} ${t.sid} order=${t.order[0]} first=${t.first || '-'} winner=${w}`);
}
(async () => {
  const q = [];
  for (let rep = 0; rep < REPS; rep++) for (const s of S.filter(x => !ONLY || x.id === ONLY)) for (const order of [s.objs, [s.objs[1], s.objs[0]]]) {
    if (mode === 'blind') q.push({ sid: s.id, order, rep });
    else for (const first of order) q.push({ sid: s.id, order, first, rep });
  }
  async function worker() { while (q.length) { const t = q.shift(); try { await trial(t); } catch (e) { console.log('ERR ' + e.message); } } }
  await Promise.all(Array.from({ length: CONC }, worker));
  console.log('done');
})();
