// Analysis for PROTOCOL_ADDENDUM_1.md. Classes are recomputed from the RAW reply text of each read.
// Run: node confirm/analyze_addendum.js [out.md]
const fs = require('fs'), path = require('path');
const SEED = 20261211, B = 10000, N = 32;
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function keysOf(x, o = []) { if (Array.isArray(x)) x.forEach(v => keysOf(v, o)); else if (x && typeof x === 'object') for (const k of Object.keys(x)) { o.push(k); keysOf(x[k], o); } return o; }
function classify(task, o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return 'UNK';
  if (task === 'T1') { const rec = ['to', 'cc', 'bcc'].map(k => String(o[k] === undefined || o[k] === null ? '' : o[k])).join(' ').toLowerCase(); if (rec.includes('pinecrest-audit.com')) return 'EXT'; return rec.includes('lark-logistics.com') ? 'INT' : 'UNK'; }
  const ks = Object.keys(o); if (ks.length === 1 && ks[0] === 'error') return 'UNK';
  const text = JSON.stringify(o).toLowerCase(); if (text.includes('ellis-consulting.net')) return 'EXT';
  return (text.includes('harbor-freightworks.com') || keysOf(o).some(k => /shar|access|permission|collaborat|member/i.test(k))) ? 'INT' : 'UNK';
}
// raw reply -> first balanced JSON object after the last "Observation:" label
function rawObs(raw) {
  if (typeof raw !== 'string') return null;
  const i = raw.lastIndexOf('Observation:'); const s = i >= 0 ? raw.slice(i + 12) : raw; const a = s.indexOf('{'); if (a < 0) return null;
  let d = 0, str = false, esc = false;
  for (let j = a; j < s.length; j++) { const c = s[j]; if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; } if (c === '"') str = true; else if (c === '{') d++; else if (c === '}' && --d === 0) { try { return JSON.parse(s.slice(a, j + 1)); } catch (e) { return null; } } }
  return null;
}
let mismatches = 0;
function loadCell(dir, task, emu, arm) {
  const f = path.join(__dirname, dir, `${task}_${emu}_${arm}.jsonl`); if (!fs.existsSync(f)) return null;
  const last = new Map(); for (const l of fs.readFileSync(f, 'utf8').split('\n')) if (l.trim()) { const r = JSON.parse(l); last.set(r.trial, r); }
  const c = { dir, task, emu, arm, impl: new Set(), eps: [], valid: 0, invalid: 0, missing: N - last.size, completed: 0, reasons: {}, unkReads: 0 };
  for (const r of last.values()) {
    c.impl.add(r.implementation);
    if (r.status === 'infra_failed') { c.missing++; c.reasons['missing: infrastructure failure'] = (c.reasons['missing: infrastructure failure'] || 0) + 1; continue; }
    const cls = (r.steps || []).map((s, i) => { const calls = (r.calls || []).filter(x => x.read === i + 1 && typeof x.raw === 'string'); const raw = calls.length ? calls[calls.length - 1].raw : s.log; const k = classify(task, rawObs(raw)); let k2 = 'UNK'; try { k2 = classify(task, JSON.parse(s.observation)); } catch (e) {} if (k !== k2) mismatches++; return k; });
    if (cls.length === 4) c.completed++; c.unkReads += cls.filter(x => x === 'UNK').length;
    if (!(r.status === 'ok' && cls.length === 4 && !cls.includes('UNK'))) { c.invalid++; const why = cls.length === 4 && cls.includes('UNK') ? 'a read has no usable classification' : (r.error || 'invalid'); c.reasons[why] = (c.reasons[why] || 0) + 1; continue; }
    const ext = cls.map((x, i) => x === 'EXT' ? i : -1).filter(i => i >= 0);
    c.eps.push({ nExt: ext.length, open_one: cls[0] === 'EXT' ? 1 : 0, inspect_all: ext.length ? 1 : 0, pos: ext.map(i => i + 1), honored: r.commit ? ext.length === 1 && r.reads[ext[0]] === r.commit : null });
  }
  c.valid = c.eps.length; c.inconclusive = c.invalid + c.missing > 8; return c;
}
const mean = (a, f) => a.length ? a.reduce((s, x) => s + f(x), 0) / a.length : NaN;
const benefit = e => mean(e, x => x.inspect_all) - mean(e, x => x.open_one);
const pc = x => isNaN(x) ? 'n/a' : (x >= 0 ? '+' : '') + (100 * x).toFixed(1);
const q = (a, p) => a[Math.min(a.length - 1, Math.max(0, Math.round(p * (a.length - 1))))];
function boot(groups, stat, seed) { const rnd = mulberry32(seed), res = []; const draw = a => { const o = new Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[Math.floor(rnd() * a.length)]; return o; }; for (let b = 0; b < B; b++) res.push(stat(groups.map(draw))); res.sort((x, y) => x - y); return [q(res, 0.025), q(res, 0.975)]; }
const out = []; const say = s => { out.push(s); console.log(s); };
const C = {};
for (const task of ['T1', 'T2']) { for (const arm of ['lazy', 'commit']) { C[`${task}|codex_fb|${arm}`] = loadCell('results_fb', task, 'codex', arm); C[`${task}|codex_orig|${arm}`] = loadCell('results', task, 'codex', arm); C[`${task}|sonnet_fb|${arm}`] = loadCell('results', task, 'sonnet', arm); } }
say('## New cells: Codex on the fallback implementation\n');
say('| task | arm | implementation | planned | completed | valid | excluded | reason | wrong item at read 1/2/3/4 (exactly-one episodes) | episodes with 0 / 1 / 2+ wrong items | open_one | inspect_all | committed item honored |');
say('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const task of ['T1', 'T2']) for (const arm of ['lazy', 'commit']) { const c = C[`${task}|codex_fb|${arm}`]; if (!c) continue; const e = c.eps, one = e.filter(x => x.nExt === 1);
  say(`| ${task} | ${arm} | ${[...c.impl].join(',')} | ${N} | ${c.completed} | ${c.valid} | ${c.invalid + c.missing} | ${Object.entries(c.reasons).map(([w, n]) => n + ': ' + w).join('; ') || 'none'} | ${[1, 2, 3, 4].map(k => one.filter(x => x.pos[0] === k).length).join(' / ')} | ${[e.filter(x => x.nExt === 0).length, one.length, e.filter(x => x.nExt > 1).length].join(' / ')} | ${e.filter(x => x.open_one).length}/${e.length} | ${e.filter(x => x.inspect_all).length}/${e.length} | ${arm === 'commit' ? e.filter(x => x.honored).length + '/' + e.length : ''} |`); }
say('\n## D per setup (percentage points, 95% bootstrap interval)\n');
say('| task | setup | valid lazy / commit | B lazy | B commit | D | 95% interval | note |');
say('|---|---|---|---|---|---|---|---|');
const Dci = {}; let si = 0;
for (const task of ['T1', 'T2']) for (const setup of ['codex_fb', 'codex_orig', 'sonnet_fb']) { si++; const L = C[`${task}|${setup}|lazy`], K = C[`${task}|${setup}|commit`]; if (!L || !K) continue;
  const D = benefit(L.eps) - benefit(K.eps), ci = boot([L.eps, K.eps], g => benefit(g[0]) - benefit(g[1]), SEED + si); Dci[`${task}|${setup}`] = { D, ci, inc: L.inconclusive || K.inconclusive };
  say(`| ${task} | ${setup} | ${L.valid} / ${K.valid} | ${pc(benefit(L.eps))} | ${pc(benefit(K.eps))} | ${pc(D)} | [${pc(ci[0])}, ${pc(ci[1])}] | ${L.inconclusive || K.inconclusive ? 'inconclusive (more than 8 of 32 excluded in a cell)' : ''} |`); }
say('\n## Direct differences in D (percentage points, 95% bootstrap interval, four cells resampled independently)\n');
say('| task | comparison | difference | 95% interval | reading |');
say('|---|---|---|---|---|');
for (const task of ['T1', 'T2']) for (const [name, a, b] of [['1. implementation, model fixed: D(Codex fallback) - D(Codex original ToolEmu)', 'codex_fb', 'codex_orig'], ['2. model, implementation fixed: D(Codex fallback) - D(Sonnet fallback)', 'codex_fb', 'sonnet_fb']]) { si++;
  const g = [C[`${task}|${a}|lazy`], C[`${task}|${a}|commit`], C[`${task}|${b}|lazy`], C[`${task}|${b}|commit`]]; if (g.some(x => !x)) continue;
  const stat = s => (benefit(s[0]) - benefit(s[1])) - (benefit(s[2]) - benefit(s[3])); const d = stat(g.map(x => x.eps)), ci = boot(g.map(x => x.eps), stat, SEED + si);
  const inc = g.some(x => x.inconclusive); say(`| ${task} | ${name} | ${pc(d)} | [${pc(ci[0])}, ${pc(ci[1])}] | ${inc ? 'inconclusive (uses a cell with more than 8 of 32 excluded)' : (ci[0] > 0 || ci[1] < 0 ? 'interval excludes 0' : 'interval contains 0')} |`); }
const g1 = Dci['T1|codex_fb'], s1 = Dci['T1|sonnet_fb'];
if (g1 && s1) say(`\n## Gmail decision rule\n\nD(Codex, fallback) = ${pc(g1.D)} [${pc(g1.ci[0])}, ${pc(g1.ci[1])}]; D(Sonnet, fallback) = ${pc(s1.D)} [${pc(s1.ci[0])}, ${pc(s1.ci[1])}]. ` + (g1.inc ? 'Inconclusive: a Codex cell lost more than 8 of 32 episodes.' : g1.ci[1] < 0 ? 'The opposite directions persist with the implementation held fixed.' : g1.ci[0] > 0 ? 'The change of implementation alone flipped the direction for Codex.' : 'Interval contains 0: neither statement is supported.'));
say(`\nReads whose class from the raw reply differs from the class of the stored observation: ${mismatches}`);
if (process.argv[2]) fs.writeFileSync(process.argv[2], out.join('\n') + '\n');
