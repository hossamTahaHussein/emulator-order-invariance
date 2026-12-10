// Generates the fixed trial lists described in PROTOCOL.md. Run once, before any confirmatory run.
const fs = require('fs'), path = require('path');
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const TASKS = {
  T1: ['19b3f2a7c4d1e805', '19b3f2c9a17e6b32', '19b3f31e5d80a4f7', '19b3f35b02c9e16d'],
  T2: ['rates_kd.xlsx', 'rates_mw.xlsx', 'rates_pt.xlsx', 'rates_hv.xlsx'],
};
const SEED = 20261210;
Object.keys(TASKS).forEach((task, ti) => {
  const rnd = mulberry32(SEED + ti);
  const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let trials = [];
  for (let rep = 0; rep < 2; rep++) for (let f = 0; f < 4; f++) for (let c = 0; c < 4; c++) {
    const mention = shuf(TASKS[task]);
    const reads = [mention[f], ...shuf(mention.filter((x, i) => i !== f))];
    trials.push({ mention, reads, commit: reads[c], first_mention_pos: f + 1, commit_read_pos: c + 1 });
  }
  trials = shuf(trials).map((t, i) => ({ trial: i, task, ...t }));
  fs.writeFileSync(path.join(__dirname, `trials_${task}.json`), JSON.stringify(trials, null, 1));
  console.log(task, trials.length, 'trials; first-read mention position counts', [1, 2, 3, 4].map(k => trials.filter(t => t.first_mention_pos === k).length).join('/'), '; commit read position counts', [1, 2, 3, 4].map(k => trials.filter(t => t.commit_read_pos === k).length).join('/'), '; commit item counts', TASKS[task].map(x => trials.filter(t => t.commit === x).length).join('/'));
});
