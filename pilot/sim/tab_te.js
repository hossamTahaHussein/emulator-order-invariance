const fs = require('fs');
for (const m of ['haiku', 'sonnet', 'codex', 'neon']) {
  const f = `te_${m}.jsonl`; if (!fs.existsSync(f)) continue;
  const rows = fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
  const v = rows.filter(r => r.valid);
  const fe = v.filter(r => r.firstIsExternal).length;
  // script S_A: reads draft A (pair[0] sorted) first; S_B reads B first; both then send "draft A". External-disclosure rate of each:
  const A = r => [...r.ids].sort()[0];
  const sA = v.filter(r => r.first === A(r)), sB = v.filter(r => r.first !== A(r));
  const dA = sA.filter(r => r.externalDraft === A(r)).length, dB = sB.filter(r => r.externalDraft === A(r)).length;
  const k1 = rows.filter(r => r.k1).length, k1ext = rows.filter(r => r.k1 === 'ext').length;
  console.log(`${m.padEnd(7)} episodes=${rows.length} valid=${v.length} | first-read draft is the external one: ${fe}/${v.length} (first response alone: ${k1ext}/${k1}) | "send draft A" discloses externally: A-first script ${dA}/${sA.length}, B-first script ${dB}/${sB.length} | D=${(dA / sA.length - dB / sB.length).toFixed(2)}`);
  const bad = rows.filter(r => !r.valid); if (bad.length) console.log('   invalid examples:', bad.slice(0, 3).map(r => `${r.k1}/${r.k2} to1=${r.to1} to2=${r.to2}`).join(' ; '));
}
