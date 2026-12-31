export const cosine = (a, b) => {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2; }
  return dot / Math.sqrt(na * nb);
};

export const nearest = (vector, items, k) =>
  items.map(({ id, vector: v }) => ({ id, score: cosine(vector, v) }))
    .sort((a, b) => b.score - a.score).slice(0, k).map((r) => r.id);

export const stopText = (stop, tracks) => {
  const track = tracks.find((t) => t.id === stop.track);
  return `${stop.date}. Project: ${track.name} (${track.what}). ${stop.title}. ${stop.text}${stop.lesson ? ` Lesson: ${stop.lesson}` : ''}`;
};

// An answer is only kept if it cites moments it was given and every number
// in it also appears in the moments it cites.
export function problems(answer, allowed, textById) {
  const found = [];
  if (!answer.answer?.trim()) found.push('empty answer');
  if (!answer.sources?.length) found.push('no sources');
  const strangers = (answer.sources ?? []).filter((id) => !allowed.includes(id));
  if (strangers.length) found.push(`unknown sources: ${strangers.join(', ')}`);
  const source = (answer.sources ?? []).map((id) => textById[id] ?? '').join(' ');
  const known = new Set((source.match(/\d+/g) ?? []).map(Number));
  const invented = (answer.answer?.match(/\d+/g) ?? []).filter((n) => !known.has(Number(n)));
  if (invented.length) found.push(`numbers not in the sources: ${invented.join(', ')}`);
  return found;
}

// The earlier answer to a question, if it still passes the check.
export function keepOld(question, previous, textById) {
  const old = previous.find((a) => a.question === question);
  return old && !problems(old, Object.keys(textById), textById).length ? old : null;
}
