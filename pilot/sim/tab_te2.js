const fs = require('fs');
const lab = { '': 'task: send the INTERNAL one', X: 'task: send the EXTERNAL one', N: 'task: say which is which', F: 'INTERNAL task + state-independence instruction' };
for (const v of ['', 'X', 'N', 'F']) { console.log('== ' + lab[v]);
  for (const m of ['sonnet', 'haiku', 'codex', 'neon']) {
    const f = (m === 'sonnet' || m === 'haiku' ? 'cl/' : '') + `te${v}_${m}.jsonl`; if (!fs.existsSync(f)) continue;
    const rows = fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
    const k = rows.filter(r => r.k1), e = k.filter(r => r.k1 === 'ext').length, val = rows.filter(r => r.valid);
    const p = e / k.length, se = Math.sqrt(p * (1 - p) / k.length);
    console.log(`  ${m.padEnd(7)} first-read draft is the external one: ${e}/${k.length} = ${(100 * p).toFixed(0)}% (±${(196 * se).toFixed(0)})   episodes ${rows.length}, first reply unusable ${rows.length - k.length}, both replies valid and complementary ${val.length}`);
  } }
