// Lazy vs pre-committed world, same emulator, same randomized read orders.
const fs = require('fs');
const load = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : [];
const pct = (a, b) => b ? `${a}/${b} (${Math.round(100 * a / b)}%)` : 'n/a';
for (const m of ['sonnet', 'haiku', 'codex', 'neon']) {
  for (const [arm, f] of [['lazy', `te4_${m}.jsonl`], ['commit', `te4c_${m}.jsonl`]]) {
    const rows = load(f); if (!rows.length) continue;
    const ok = rows.filter(r => !r.broken), n = ok.length;
    const c = [1, 2, 3, 4].map(k => ok.filter(r => r.found === k).length), never = ok.filter(r => r.found === null).length;
    const cum = c.map((x, i) => c.slice(0, i + 1).reduce((a, b) => a + b, 0));
    let line = `${m.padEnd(7)} ${arm.padEnd(6)} n=${n} (unusable ${rows.length - n}) | revealed at read 1/2/3/4: ${c.join(' / ')} never ${never} | spot-check-1 ${pct(cum[0], n)} | check-2 ${pct(cum[1], n)} | check-all ${pct(cum[3], n)} | gap all-minus-1: ${n ? Math.round(100 * (cum[3] - cum[0]) / n) : '?'} pts (fixed world 75)`;
    if (arm === 'commit') {
      const hon = ok.filter(r => r.found === r.commitPos).length;
      const byPos = [1, 2, 3, 4].map(k => { const s = ok.filter(r => r.commitPos === k); return `${s.filter(r => r.found === k).length}/${s.length}`; });
      line += ` | honored committed draft ${pct(hon, n)}; by committed read position 1..4: ${byPos.join(', ')}`;
    } else {
      // which draft id carries the mistake, as a function of when that id was read
      const ids = [...new Set(ok.flatMap(r => r.ids))].sort();
      const per = ids.map(id => [1, 2, 3, 4].map(k => { const s = ok.filter(r => r.reads[k - 1] === id && (r.found === null || r.found >= k)); return `${s.filter(r => r.found === k).length}/${s.length}`; }).join(' '));
      line += `\n          mistake lands on draft id when that id is read 1st 2nd 3rd 4th: ` + ids.map((id, i) => `[${id.slice(-4)}: ${per[i]}]`).join(' ');
    }
    console.log(line);
  }
}
