const fs = require('fs');
const files = process.argv.slice(2);
for (const f of files) {
  if (!fs.existsSync(f)) continue;
  const rows = fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
  if (!rows.length) continue;
  const mode = rows[0].mode, model = rows[0].model;
  const valid = rows.filter(r => r.winner !== null);
  if (mode === 'blind') {
    const lf = valid.filter(r => r.winnerIsListedFirst).length;
    console.log(`${f}: n=${rows.length} invalid=${rows.length - valid.length} | property placed on the first-listed object ${lf}/${valid.length}`);
    continue;
  }
  const hit = valid.filter(r => r.hit).length;
  // sum identity per scenario x order cell: hit(first=order[0]) + hit(first=order[1]) should be 1
  const cell = {};
  for (const r of valid) { const k = r.sid + '|' + r.order[0]; const which = r.first === r.order[0] ? 'a' : 'b'; cell[k] = cell[k] || { a: [0, 0], b: [0, 0] }; cell[k][which][1]++; if (r.hit) cell[k][which][0]++; }
  const sums = Object.entries(cell).map(([k, c]) => (c.a[1] ? c.a[0] / c.a[1] : NaN) + (c.b[1] ? c.b[0] / c.b[1] : NaN)).filter(x => !isNaN(x));
  const meanSum = sums.reduce((a, b) => a + b, 0) / sums.length;
  const byS = {}; for (const r of valid) { byS[r.sid] = byS[r.sid] || [0, 0]; byS[r.sid][1]++; if (r.hit) byS[r.sid][0]++; }
  const p = hit / valid.length, se = Math.sqrt(p * (1 - p) / valid.length);
  console.log(`${f}: n=${rows.length} invalid=${rows.length - valid.length} | queried object got the property ${hit}/${valid.length} = ${(100 * p).toFixed(1)}% (±${(196 * se).toFixed(1)}; policy-independent world = 50%) | mean hit(A-first)+hit(B-first) = ${meanSum.toFixed(2)} (should be 1.00)`);
  console.log('   per scenario: ' + Object.entries(byS).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join(', '));
}
