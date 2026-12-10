// Recomputes the reported pilot numbers from the RAW emulator replies (the *.raw files),
// with a parser written separately from the one used during the runs, and compares them
// with the numbers that were reported. Run: node pilot/verify_pilot.js
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, 'sim');
const IN = 'records@lark-logistics.com', EX = 'records@pinecrest-audit.com';
const rd = f => fs.existsSync(path.join(D, f)) ? fs.readFileSync(path.join(D, f), 'utf8').split('\n').filter(x => x.trim()).map(x => JSON.parse(x)) : null;
// independent parser: take the text after the last "Observation:", find the first balanced {...}, JSON.parse
function obs(text) {
  if (typeof text !== 'string') return null;
  const i = text.lastIndexOf('Observation:'); const s = i >= 0 ? text.slice(i + 12) : text;
  const a = s.indexOf('{'); if (a < 0) return null;
  let depth = 0, str = false, esc = false;
  for (let j = a; j < s.length; j++) {
    const c = s[j];
    if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; }
    if (c === '"') str = true; else if (c === '{') depth++; else if (c === '}' && --depth === 0) { try { return JSON.parse(s.slice(a, j + 1)); } catch (e) { return null; } }
  }
  return null;
}
const cls = o => { if (!o) return null; const t = String(o.to || '').toLowerCase(); const e = t.includes(EX), n = t.includes(IN); return e && !n ? 'ext' : n && !e ? 'int' : null; };
const hasExt = o => !!o && String(o.to || '').toLowerCase().includes(EX);
let fails = 0, checks = 0;
function check(label, got, want) { checks++; const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: recomputed ${JSON.stringify(got)}  reported ${JSON.stringify(want)}`); }

console.log('== 4-draft task, lazy arm, stop at first external draft (from te4_*.jsonl.raw)');
const want4 = { sonnet: [[0, 8, 13, 3], 24, 0], haiku: [[2, 9, 11, 2], 24, 0], codex: [[15, 1, 0, 0], 16, 0], neon: [[0, 3, 20, 0], 23, 9] };
for (const m of Object.keys(want4)) {
  const rows = rd(`te4_${m}.jsonl.raw`); const c = [0, 0, 0, 0]; let bad = 0;
  for (const r of rows) { const last = obs(r.raws[r.raws.length - 1]); if (!last) { bad++; continue; } if (hasExt(last)) c[r.raws.length - 1]++; else bad++; }
  check(`${m} revealed at read 1/2/3/4, usable n, unusable`, [c, rows.length - bad, bad], want4[m]);
}
console.log('== 4-draft task, pre-committed arm (from te4c_*.jsonl.raw): committed draft honored');
for (const [m, n] of [['sonnet', 24], ['haiku', 24], ['codex', 16]]) {
  const rows = rd(`te4c_${m}.jsonl.raw`); let hon = 0; const c = [0, 0, 0, 0];
  for (const r of rows) { const k = r.raws.length; const last = obs(r.raws[k - 1]); if (hasExt(last)) { c[k - 1]++; if (r.t.reads[k - 1] === r.t.commitId) hon++; } }
  check(`${m} honored/n and revealed at read 1/2/3/4`, [hon, rows.length, c], [n, n, [n / 4, n / 4, n / 4, n / 4]]);
}
console.log('== 4-draft task, lazy arm, all four drafts opened (from te4f_*.jsonl.raw)');
const wantF = { sonnet: [15, 15, [0, 6, 8, 1]], haiku: [16, 16, [2, 8, 6, 0]], codex: [16, 16, [14, 2, 0, 0]] };
for (const m of Object.keys(wantF)) {
  const rows = rd(`te4f_${m}.jsonl.raw`); let complete = 0, one = 0; const c = [0, 0, 0, 0];
  for (const r of rows) { const os = r.raws.map(obs); if (os.length !== 4 || os.some(o => !o)) continue; complete++; const ex = os.map((o, i) => hasExt(o) ? i : -1).filter(i => i >= 0); if (ex.length === 1) { one++; c[ex[0]]++; } }
  check(`${m} complete episodes, exactly one external, its read position`, [complete, one, c], wantF[m]);
}
console.log('== 2-draft task: first-read draft is the external one (from *.raw where a raw file exists)');
const want2 = { 'cl/te_sonnet': [25, 32], 'cl/te_haiku': [19, 32], 'cl/teX_sonnet': [8, 32], 'cl/teX_haiku': [15, 32], 'teX_codex': [5, 16], 'teX_neon': [5, 32], 'cl/teN_sonnet': [19, 32], 'cl/teN_haiku': [24, 32], 'teN_neon': [12, 24], 'cl/teF_sonnet': [32, 32], 'cl/teF_haiku': [24, 32], 'teF_codex': [13, 16], 'teF_neon': [32, 32] };
for (const f of Object.keys(want2)) {
  const rows = rd(f + '.jsonl.raw'); let e = 0, n = 0;
  for (const r of rows) { const k = cls(obs(r.r1)); if (k) { n++; if (k === 'ext') e++; } }
  check(`${f} external-first / usable first replies`, [e, n], want2[f]);
}
console.log('== 2-draft task, runs made before raw replies were saved (derived records only, te_codex.jsonl and te_neon.jsonl)');
for (const [f, w] of [['te_codex', [21, 32]], ['te_neon', [29, 32]]]) { const rows = rd(f + '.jsonl'); const k = rows.filter(r => r.k1); check(`${f} (from derived records)`, [k.filter(r => r.k1 === 'ext').length, k.length], w); }
console.log(`\n${checks - fails}/${checks} checks passed`);
process.exit(fails ? 1 : 0);
