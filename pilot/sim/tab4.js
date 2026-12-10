const fs = require('fs');
for (const m of ['sonnet', 'haiku', 'codex', 'neon']) { const f = `te4_${m}.jsonl`; if (!fs.existsSync(f)) continue;
  const rows = fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse); const ok = rows.filter(r => !r.broken);
  const c = [1, 2, 3, 4].map(k => ok.filter(r => r.found === k).length), never = ok.filter(r => r.found === null).length;
  const cum = c.map((x, i) => c.slice(0, i + 1).reduce((a, b) => a + b, 0));
  console.log(`${m.padEnd(7)} episodes ${rows.length} (broken ${rows.length - ok.length}) | external draft revealed at read 1/2/3/4: ${c.join(' / ')}, never: ${never} | found within m reads: ${cum.map((x, i) => `m=${i + 1}: ${x}/${ok.length}`).join(', ')}  (fixed world: ${[1, 2, 3, 4].map(k => (25 * k) + '%').join(', ')})`); }
