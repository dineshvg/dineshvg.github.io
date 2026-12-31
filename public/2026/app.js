const $ = (id) => document.getElementById(id);
const load = async (name) => (await fetch(`data/${name}.json`)).json();
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const DAY = 864e5;
const START = Date.UTC(2026, 0, 1);
const dayOf = (iso) => Math.round((Date.parse(iso) - START) / DAY) + 1;
const fmt = (day, opts = { day: 'numeric', month: 'long' }) =>
  new Date(START + (day - 1) * DAY).toLocaleDateString('en-GB', { timeZone: 'UTC', ...opts });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const [{ tracks, stops }, commits] = await Promise.all([load('stops'), load('commits')]);
// ai.json is empty until scripts/enrich.mjs has run with a Gemini key.
const ai = await load('ai').catch(() => null);
const trackById = Object.fromEntries(tracks.map((t) => [t.id, t]));
const stopById = Object.fromEntries(stops.map((s) => [s.id, s]));

const dots = tracks.flatMap((t, row) =>
  Object.entries(commits[t.id]).map(([date, n]) => ({ track: t.id, row, date, day: dayOf(date), n })));
const perDay = new Map();
for (const d of dots) perDay.set(d.day, (perDay.get(d.day) ?? 0) + d.n);
const total = (from, to) => [...perDay].reduce((sum, [d, n]) => sum + (d >= from && d <= to ? n : 0), 0);
const active = (from, to) => [...perDay.keys()].filter((d) => d >= from && d <= to).length;

$('summary').textContent =
  `Each circle is a day with commits to one of my side projects. ${total(1, 365)} commits, ${active(1, 365)} active days, ` +
  `and only one of those days before 29 September.`;
$('method').textContent =
  'Counts cover commits on the main branch of eight repositories up to 30 December 2026, without merge commits and bots. ' +
  'From private repositories the chart takes only dates and counts, and I chose and wrote their stories myself. My day job isn\'t part of this archive.';

/* Chart */
let today = 365;
function draw() {
  const box = $('chart');
  const w = box.clientWidth;
  const wide = w > 700;
  const rowH = wide ? 50 : 38;
  const h = rowH * tracks.length + 34;
  const x = (day) => 4 + ((day - 1) / 364) * (w - 18);
  const y = (row) => rowH * (row + 0.5);
  const scale = wide ? 2.9 : 1.75;
  const months = wide ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [0, 3, 6, 9];
  const parts = [];
  for (const m of months) {
    const day = Math.round((Date.UTC(2026, m, 1) - START) / DAY) + 1;
    parts.push(`<text x="${x(day)}" y="${h - 6}">${fmt(day, { month: 'short' })}</text>`);
  }
  tracks.forEach((t, row) => {
    const own = dots.filter((d) => d.track === t.id);
    const first = own[0].day;
    const end = Math.min(today, own.at(-1).day);
    const on = first <= today;
    const label = !wide && t.id === 'glasgang' ? 'Conduit / Glasgang' : t.name;
    parts.push(`<g style="color:var(--${t.id})" opacity="${on ? 1 : 0.28}">`);
    if (on) parts.push(`<line x1="${x(first)}" x2="${x(end)}" y1="${y(row)}" y2="${y(row)}" stroke="currentColor" stroke-width="4"/>`);
    const r0 = Math.sqrt(own[0].n) * scale + 3;
    parts.push(`<text class="name" text-anchor="end" x="${x(first) - r0 - 6}" y="${y(row) + 5}">${esc(label)}</text>`);
    for (const d of own) {
      if (d.day > today) continue;
      parts.push(`<circle class="dot" data-date="${d.date}" data-track="${t.id}" cx="${x(d.day)}" cy="${y(row)}" r="${Math.sqrt(d.n) * scale + 2}" fill="currentColor" fill-opacity=".82" stroke="var(--paving)"><title>${fmt(d.day)}: ${plural(d.n, 'commit')} to ${esc(t.name)}</title></circle>`);
    }
    parts.push('</g>');
  });
  if (today < 365) parts.push(`<line x1="${x(today)}" x2="${x(today)}" y1="0" y2="${h - 24}" stroke="var(--on)" stroke-width="2"/>`);
  box.innerHTML = `<svg height="${h}" role="img" aria-label="Commits per day in 2026 for seven side projects. Almost all of them fall between 29 September and 30 December. The slider below steps through the days.">${parts.join('')}</svg>`;

  const past = stops.filter((s) => dayOf(s.date) <= today);
  const last = past.at(-1);
  const started = tracks.filter((t) => dots.find((d) => d.track === t.id).day <= today).length;
  const count = total(1, today);
  $('day').setAttribute('aria-valuetext', `${fmt(today)}, ${plural(count, 'commit')} so far${last ? `. Latest moment: ${last.title}` : ''}`);
  $('readout').innerHTML = `<b>${fmt(today)}</b>: ${count ? `${plural(count, 'commit')} in ${plural(started, 'project')} so far.` : 'nothing yet.'}` +
    (last ? ` Latest moment: <a href="#${last.id}">${esc(last.title)}</a>` : '');
}
new ResizeObserver(draw).observe($('chart'));

let timer;
const stop = () => { clearInterval(timer); timer = null; $('play').textContent = 'Play the year'; };
$('day').addEventListener('input', (e) => { stop(); today = +e.target.value; draw(); });
$('play').addEventListener('click', () => {
  if (timer) return stop();
  if (today >= 365) today = 1;
  $('play').textContent = 'Pause';
  timer = setInterval(() => {
    today = Math.min(365, today + 1);
    $('day').value = today;
    draw();
    if (today === 365) stop();
  }, 45);
});
$('chart').addEventListener('click', (e) => {
  const { track, date } = e.target.dataset ?? {};
  if (!track) return;
  const near = stops.filter((s) => s.track === track)
    .sort((a, b) => Math.abs(dayOf(a.date) - dayOf(date)) - Math.abs(dayOf(b.date) - dayOf(date)))[0];
  goTo(near.id);
});

/* Timeline */
let only = null;
function goTo(id) {
  only = null;
  $('find').value = '';
  renderStops();
  document.querySelectorAll('#stops .now').forEach((n) => n.classList.remove('now'));
  const el = document.getElementById(id);
  el.classList.add('now');
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' });
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"], button[data-stop]');
  if (!a) return;
  const id = a.dataset.stop ?? a.hash.slice(1);
  if (stopById[id]) { e.preventDefault(); goTo(id); }
});

// The longest silence before a day, measured across all projects.
function silenceBefore(day) {
  const earlier = [...perDay.keys()].filter((d) => d < day);
  return earlier.length ? day - Math.max(...earlier) - 1 : day - 1;
}
function renderStops() {
  const q = $('find').value.trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  const shown = stops.filter((s) => {
    const hay = [s.title, s.text, s.lesson, trackById[s.track].name].join(' ').toLowerCase();
    return (!only || s.track === only) && words.every((w) => hay.includes(w));
  });
  const plain = !only && !q;
  let html = '';
  let from = 0;
  for (const s of shown) {
    const day = dayOf(s.date);
    if (plain) {
      // Show the longest gap since the previous moment if it lasted over three weeks.
      const gaps = [...perDay.keys()].filter((d) => d > from && d <= day).map((d) => silenceBefore(d));
      const gap = Math.max(0, ...gaps);
      if (gap > 21) html += `<li class="gap"><span></span><div class="body">${gap} days without a commit</div></li>`;
      from = day;
    }
    const t = trackById[s.track];
    const n = commits[s.track][s.date];
    const related = (ai?.related?.[s.id] ?? []).filter((id) => stopById[id]);
    html += `<li id="${s.id}" style="--c:var(--${s.track})"><time datetime="${s.date}">${fmt(day)}<small>${n ? plural(n, 'commit') : ''}</small></time>
      <div class="body"><p class="track">${esc(t.name)}</p><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>
      ${s.lesson ? `<p class="lesson">${esc(s.lesson)}</p>` : ''}
      <div class="links">${s.link ? `<a href="${esc(s.link.url)}">${esc(s.link.label)}</a>` : ''}
      ${related.map((id) => `<button type="button" data-stop="${id}">Related: ${esc(stopById[id].title)}</button>`).join('')}</div></div></li>`;
  }
  $('stops').innerHTML = html;
  $('none').hidden = shown.length > 0;
  $('filters').innerHTML = [{ id: null, name: 'All projects' }, ...tracks].map((t) =>
    `<button type="button" data-track="${t.id ?? ''}" aria-pressed="${only === t.id}" ${t.id ? `style="--c:var(--${t.id})"` : ''}>${esc(t.name)}</button>`).join('');
}
$('filters').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  only = b.dataset.track || null;
  renderStops();
  document.querySelector(`#filters [data-track="${only ?? ''}"]`).focus();
});
$('find').addEventListener('input', renderStops);
renderStops();
if (stopById[location.hash.slice(1)]) goTo(location.hash.slice(1));

/* Pace before and after Agent Board went public */
const cut = dayOf('2026-12-23');
const q4 = dayOf('2026-09-29');
const pace = [
  { cls: 'was', label: '29 September to 22 December', from: q4, to: cut - 1 },
  { cls: '', label: '23 to 30 December, with Agent Board public', from: cut, to: 364 },
].map((p) => ({ ...p, v: total(p.from, p.to) / active(p.from, p.to), days: active(p.from, p.to) }));
$('bars').innerHTML = pace.map((p) =>
  `<div class="bar ${p.cls}"><span>${p.label}<br><span class="note">Commits per active day, over ${p.days} active days</span></span><b>${p.v.toFixed(1)}</b><i style="width:${(p.v / Math.max(...pace.map((a) => a.v))) * 100}%"></i></div>`).join('');

/* Answers written by Gemini at build time */
if (ai?.answers?.length) {
  $('ask').hidden = false;
  $('asknote').textContent = `Pick a question. Gemini (${ai.model}) wrote the answers in advance from the moments below, and each one links to the moments it used.`;
  $('questions').innerHTML = ai.answers.map((a, i) => `<button type="button" data-q="${i}" aria-pressed="false">${esc(a.question)}</button>`).join('');
  $('questions').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    $('questions').querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', o === b));
    const a = ai.answers[+b.dataset.q];
    $('answer').innerHTML = `<p>${esc(a.answer)}</p><div class="links">${a.sources.filter((id) => stopById[id]).map((id) =>
      `<button type="button" data-stop="${id}">${esc(stopById[id].title)}</button>`).join('')}</div>`;
  });
}
