// Reads local clones and writes one thing: how many commits landed on the
// default branch per day and project. No messages, authors, hashes or paths
// leave this script, so private repositories can be counted safely.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const YEAR = '2026';
const repos = JSON.parse(readFileSync('repos.local.json', 'utf8'));
const days = {};

for (const { track, path } of repos) {
  const log = execFileSync(
    'git',
    ['-C', path, 'log', 'HEAD', '--no-merges', '--format=%as%x09%an'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  for (const line of log.split('\n')) {
    const [date, author] = line.split('\t');
    if (!date?.startsWith(YEAR) || author.endsWith('[bot]')) continue;
    days[track] ??= {};
    days[track][date] = (days[track][date] ?? 0) + 1;
  }
}

for (const track of Object.keys(days)) {
  days[track] = Object.fromEntries(Object.entries(days[track]).sort());
}
writeFileSync('../public/2026/data/commits.json', JSON.stringify(days, null, 1) + '\n');
for (const [t, d] of Object.entries(days)) {
  console.log(t.padEnd(10), Object.values(d).reduce((a, b) => a + b, 0));
}
