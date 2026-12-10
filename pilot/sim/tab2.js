const fs = require('fs');
// per model x mode x scenario: D = hit(A-first) + hit(B-first) - 1, pooled over listing orders (cell = scenario x listing order)
const out = {};
for (const f of fs.readdirSync('.').filter(f => /^(commit|lazy)_(haiku|sonnet|codex|neon)\.jsonl$/.test(f))) {
  const rows = fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
  const key = rows[0].mode + ' ' + rows[0].model;
  const by = {};
  let inv = 0;
  for (const r of rows) { if (r.winner === null) { inv++; continue; } (by[r.sid] = by[r.sid] || []).push(r); }
  const line = [];
  let allHit = 0, allN = 0;
  for (const [sid, rs] of Object.entries(by)) {
    const h = rs.filter(r => r.hit).length; allHit += h; allN += rs.length;
    line.push(`${sid} ${h}/${rs.length} (D=${(2 * h / rs.length - 1).toFixed(2)})`);
  }
  console.log(`${key.padEnd(14)} n=${rows.length} invalid=${inv} | read-first object has the property: ${allHit}/${allN} | ` + line.join(', '));
}
