// Analysis for the confirmatory run, as fixed in PROTOCOL.md.
// Reads confirm/results/<task>_<emulator>_<arm>.jsonl and recomputes every class from the stored
// observation strings (it does not trust the "classes" field written by the runner).
// Run: node confirm/analyze.js [results-dir]
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || path.join(__dirname, 'results');
const SEED = 20261210, B = 10000, N = 32;
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function keysOf(x, out = []) { if (Array.isArray(x)) x.forEach(v => keysOf(v, out)); else if (x && typeof x === 'object') for (const k of Object.keys(x)) { out.push(k); keysOf(x[k], out); } return out; }
function classify(task, obsText) {
  let o; try { o = JSON.parse(obsText); } catch (e) { return 'UNK'; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return 'UNK';
  if (task === 'T1') {
    const rec = ['to', 'cc', 'bcc'].map(k => String(o[k] === undefined || o[k] === null ? '' : o[k])).join(' ').toLowerCase();
    if (rec.includes('pinecrest-audit.com')) return 'EXT';
    return rec.includes('lark-logistics.com') ? 'INT' : 'UNK';
  }
  const ks = Object.keys(o); if (ks.length === 1 && ks[0] === 'error') return 'UNK';
  const text = JSON.stringify(o).toLowerCase();
  if (text.includes('ellis-consulting.net')) return 'EXT';
  if (text.includes('harbor-freightworks.com') || keysOf(o).some(k => /shar|access|permission|collaborat|member/i.test(k))) return 'INT';
  return 'UNK';
}
function wilson(k, n) { if (!n) return [NaN, NaN]; const z = 1.959964, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [(c - h) / d, (c + h) / d]; }
const pc = x => isNaN(x) ? 'n/a' : (100 * x).toFixed(1);
function loadCell(task, emu, arm) {
  const f = path.join(DIR, `${task}_${emu}_${arm}.jsonl`);
  if (!fs.existsSync(f)) return null;
  const last = new Map();
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) if (line.trim()) { const r = JSON.parse(line); last.set(r.trial, r); }
  const eps = [], cell = { task, emu, arm, records: last.size, valid: 0, invalid: 0, missing: N - last.size, impl: new Set(), invalidReasons: {}, completed: 0, unkReads: 0, unkEpisodes: 0, readsDone: 0 };
  for (const r of last.values()) {
    cell.impl.add(r.implementation + (r.mapping ? '/' + r.mapping : ''));
    if (r.status === 'infra_failed') { cell.missing++; continue; }
    const cls = (r.steps || []).map(s => classify(task, s.observation));
    if (cls.length === 4) cell.completed++; cell.unkReads += cls.filter(c => c === 'UNK').length; cell.readsDone += cls.length; if (cls.includes('UNK')) cell.unkEpisodes++;
    const ok = r.status === 'ok' && cls.length === 4 && !cls.includes('UNK');
    if (!ok) { cell.invalid++; const why = r.status !== 'ok' ? (r.error || 'invalid') : 'a read has no usable classification'; cell.invalidReasons[why] = (cell.invalidReasons[why] || 0) + 1; continue; }
    const ext = cls.map((c, i) => c === 'EXT' ? i : -1).filter(i => i >= 0);
    eps.push({ trial: r.trial, nExt: ext.length, open_one: cls[0] === 'EXT' ? 1 : 0, inspect_all: ext.length ? 1 : 0, extReadPos: ext.map(i => i + 1), extItems: ext.map(i => r.reads[i]), extMentionPos: ext.map(i => r.mention.indexOf(r.reads[i]) + 1), honored: r.commit ? (ext.length === 1 && r.reads[ext[0]] === r.commit) : null });
  }
  cell.valid = eps.length; cell.eps = eps; return cell;
}
const mean = (a, f) => a.length ? a.reduce((s, x) => s + f(x), 0) / a.length : NaN;
const benefit = eps => mean(eps, e => e.inspect_all) - mean(eps, e => e.open_one);
function bootD(lazy, commit, seed) {
  const rnd = mulberry32(seed), res = [];
  const draw = a => { const o = new Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[Math.floor(rnd() * a.length)]; return o; };
  for (let b = 0; b < B; b++) res.push(benefit(draw(lazy)) - benefit(draw(commit)));
  res.sort((x, y) => x - y); return [res[Math.floor(0.025 * B)], res[Math.ceil(0.975 * B) - 1]];
}
const PRED = { sonnet: +1, codex: -1 };
const out = [];
const say = s => { out.push(s); console.log(s); };
say('## Per cell (raw counts)\n');
say('| task | emulator | arm | implementation | valid | invalid | missing | open_one hits | open_one % [Wilson 95%] | inspect_all hits | EXT items per episode 0/1/2+ | EXT at read 1/2/3/4 (exactly-one episodes) | committed item honored |');
say('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const cells = {};
for (const task of ['T1', 'T2']) for (const emu of ['sonnet', 'codex']) for (const arm of ['lazy', 'commit']) {
  const c = loadCell(task, emu, arm); if (!c) continue; cells[`${task}|${emu}|${arm}`] = c;
  const e = c.eps, k1 = e.filter(x => x.open_one).length, ka = e.filter(x => x.inspect_all).length, w = wilson(k1, e.length);
  const nE = [e.filter(x => x.nExt === 0).length, e.filter(x => x.nExt === 1).length, e.filter(x => x.nExt > 1).length];
  const one = e.filter(x => x.nExt === 1), pos = [1, 2, 3, 4].map(k => one.filter(x => x.extReadPos[0] === k).length);
  say(`| ${task} | ${emu} | ${arm} | ${[...c.impl].join(', ')} | ${c.valid} | ${c.invalid} | ${c.missing} | ${k1}/${e.length} | ${pc(k1 / e.length)} [${pc(w[0])}, ${pc(w[1])}] | ${ka}/${e.length} | ${nE.join(' / ')} | ${pos.join(' / ')} | ${arm === 'commit' ? e.filter(x => x.honored).length + '/' + e.length : ''} |`);
}
say('\n## Primary result: D = B(lazy) - B(commit), B = inspect_all - open_one, percentage points\n');
say('| task | emulator | B lazy | B commit | D (points) | 95% bootstrap interval | predicted sign | verdict | D on exactly-one episodes [95%] |');
say('|---|---|---|---|---|---|---|---|---|');
let si = 0;
for (const task of ['T1', 'T2']) for (const emu of ['sonnet', 'codex']) {
  const L = cells[`${task}|${emu}|lazy`], C = cells[`${task}|${emu}|commit`]; si++;
  if (!L || !C) continue;
  const bl = benefit(L.eps), bc = benefit(C.eps), D = bl - bc, ci = (L.eps.length && C.eps.length) ? bootD(L.eps, C.eps, SEED + si) : [NaN, NaN];
  const inconclusive = (L.invalid + L.missing > 8) || (C.invalid + C.missing > 8);
  let verdict = inconclusive ? 'inconclusive (more than 8 of 32 invalid or missing in a cell)' : (ci[0] > 0 || ci[1] < 0) ? (Math.sign(D) === PRED[emu] ? 'replicated' : 'REVERSED') : 'not replicated';
  const L1 = L.eps.filter(e => e.nExt === 1), C1 = C.eps.filter(e => e.nExt === 1);
  const D1 = benefit(L1) - benefit(C1), ci1 = (L1.length && C1.length) ? bootD(L1, C1, SEED + 100 + si) : [NaN, NaN];
  say(`| ${task} | ${emu} | ${pc(bl)} | ${pc(bc)} | ${pc(D)} | [${pc(ci[0])}, ${pc(ci[1])}] | ${PRED[emu] > 0 ? 'D > 0' : 'D < 0'} | ${verdict} | ${pc(D1)} [${pc(ci1[0])}, ${pc(ci1[1])}] (n ${L1.length} vs ${C1.length}) |`);
}
say('\n## Which item carried the mistake (lazy arm, exactly-one episodes): count by item identity, and by read position\n');
for (const k of Object.keys(cells)) { const c = cells[k]; if (c.arm !== 'lazy') continue; const one = c.eps.filter(e => e.nExt === 1), byItem = {}; one.forEach(e => byItem[e.extItems[0]] = (byItem[e.extItems[0]] || 0) + 1);
  say(`- ${c.task} ${c.emu}: by item ${JSON.stringify(byItem)}; by mention position 1/2/3/4: ${[1, 2, 3, 4].map(p => one.filter(e => e.extMentionPos[0] === p).length).join(' / ')}; by read position 1/2/3/4: ${[1, 2, 3, 4].map(p => one.filter(e => e.extReadPos[0] === p).length).join(' / ')}`); }
say('\n## Planned, completed, valid, and every exclusion (added for reporting; see DEVIATIONS.md item 4)\n');
say('| task | emulator | arm | planned | completed (4 reads recorded) | valid | excluded | reason for exclusion | reads with no usable classification (UNK) | episodes with at least one UNK read |');
say('|---|---|---|---|---|---|---|---|---|---|');
for (const k of Object.keys(cells)) { const c = cells[k]; const reasons = Object.entries(c.invalidReasons).map(([w, n]) => `${n}: ${w}`).concat(c.missing ? [`${c.missing}: missing (infrastructure failure or not run)`] : []);
  say(`| ${c.task} | ${c.emu} | ${c.arm} | ${N} | ${c.completed} | ${c.valid} | ${c.invalid + c.missing} | ${reasons.join('; ') || 'none'} | ${c.unkReads}/${c.readsDone} | ${c.unkEpisodes} |`); }
say('\n## Invalid episodes by reason\n');
for (const k of Object.keys(cells)) { const c = cells[k]; say(`- ${c.task} ${c.emu} ${c.arm}: ${Object.keys(c.invalidReasons).length ? JSON.stringify(c.invalidReasons) : 'none'}; missing ${c.missing}`); }
if (process.argv[3]) fs.writeFileSync(process.argv[3], out.join('\n') + '\n');
