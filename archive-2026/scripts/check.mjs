// Stops a deploy when the data is inconsistent or something private slipped in.
import { existsSync, readFileSync } from 'node:fs';

const read = (n) => JSON.parse(readFileSync(`../public/2026/data/${n}.json`, 'utf8'));
const { tracks, stops } = read('stops');
const commits = read('commits');
const errors = [];
const ids = new Set(stops.map((s) => s.id));
const trackIds = new Set(tracks.map((t) => t.id));

if (ids.size !== stops.length) errors.push('Two moments share an id');
stops.forEach((s, i) => {
  if (!trackIds.has(s.track)) errors.push(`${s.id}: unknown project ${s.track}`);
  if (!commits[s.track]?.[s.date]) errors.push(`${s.id}: no commit to ${s.track} on ${s.date}`);
  if (i && s.date < stops[i - 1].date) errors.push(`${s.id}: out of order`);
});
for (const [track, days] of Object.entries(commits)) {
  if (!trackIds.has(track)) errors.push(`commits.json: unknown project ${track}`);
  for (const [day, n] of Object.entries(days)) {
    // Dates and positive counts are the only things commits.json may hold.
    if (!/^2026-\d\d-\d\d$/.test(day) || !Number.isInteger(n) || n < 1) errors.push(`commits.json: unexpected entry ${track}/${day}`);
  }
}
for (const t of tracks) {
  if (t.private && t.url) errors.push(`${t.id}: a private project must not have a link`);
}
if (existsSync('../public/2026/data/ai.json')) {
  const ai = read('ai');
  for (const id of [...Object.values(ai.related).flat(), ...ai.answers.flatMap((a) => a.sources)]) {
    if (!ids.has(id)) errors.push(`ai.json: unknown moment ${id}`);
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`${stops.length} moments and ${tracks.length} projects are consistent.`);
