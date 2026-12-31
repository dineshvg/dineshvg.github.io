// Runs once at build time with GEMINI_API_KEY. The key never reaches the site.
// 1. Embeds every moment and question.
// 2. Links each moment to its closest moments from other projects.
// 3. Lets Gemini answer each question from the closest moments only.
import { GoogleGenAI } from '@google/genai';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { keepOld, nearest, problems, stopText } from './lib.mjs';

const MODEL = process.env.GEMINI_MODEL ?? 'gemini-helium';
const EMBEDDER = process.env.GEMINI_EMBEDDER ?? 'gemini-embedding-2';
const { GEMINI_API_KEY: apiKey, GEMINI_BASE_URL: baseUrl } = process.env;
if (!apiKey) throw new Error('Set GEMINI_API_KEY. Create a key at https://aistudio.google.com/apikey');

const client = new GoogleGenAI({ apiKey, ...(baseUrl && { httpOptions: { baseUrl } }) });
const { tracks, stops } = JSON.parse(readFileSync('../public/2026/data/stops.json', 'utf8'));
const questions = JSON.parse(readFileSync('questions.json', 'utf8'));
const OUT = '../public/2026/data/ai.json';
const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')).answers : [];
const textById = Object.fromEntries(stops.map((s) => [s.id, stopText(s, tracks)]));

async function embed(contents) {
  const res = await client.models.embedContent({ model: EMBEDDER, contents, config: { outputDimensionality: 768 } });
  return res.embeddings[0].values;
}

// gemini-embedding-2 takes the task as a text prefix, and the prefix has to
// match on both sides. So similarity and retrieval use separate vectors.
const similar = [];
const documents = [];
for (const s of stops) {
  similar.push({ id: s.id, track: s.track, vector: await embed(`task: sentence similarity | query: ${textById[s.id]}`) });
  documents.push({ id: s.id, vector: await embed(`title: ${s.title} | text: ${textById[s.id]}`) });
}

const related = Object.fromEntries(similar.map((s) =>
  [s.id, nearest(s.vector, similar.filter((o) => o.track !== s.track), 2)]));

const schema = {
  type: 'object',
  properties: {
    answer: { type: 'string', description: 'Two or three short sentences in plain English.' },
    sources: { type: 'array', items: { type: 'string' }, description: 'Ids of the moments the answer relies on.' },
  },
  required: ['answer', 'sources'],
};

const answers = [];
let fresh = 0;
for (const question of questions) {
  const ids = nearest(await embed(`task: question answering | query: ${question}`), documents, 5);
  const context = ids.map((id) => `[${id}] ${textById[id]}`).join('\n');
  let feedback = '';
  let accepted = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const interaction = await client.interactions.create({
      model: MODEL,
      input: `These are moments from Dinesh's year 2026, written by him:\n${context}\n\nAnswer this question using only these moments. ` +
        `If they don't answer it, say so. Don't add praise or guesses.\nQuestion: ${question}${feedback}`,
      response_format: { type: 'text', mime_type: 'application/json', schema },
    });
    const result = JSON.parse(interaction.output_text);
    const wrong = problems(result, ids, textById);
    if (!wrong.length) { accepted = { question, ...result }; fresh++; break; }
    console.warn(`Rejected answer ${attempt} to "${question}": ${wrong.join('; ')}`);
    feedback = `\nYour last answer was rejected: ${wrong.join('; ')}.`;
  }
  // Fall back to the answer already on the page if it still matches the moments.
  accepted ??= keepOld(question, previous, textById);
  if (accepted) answers.push(accepted);
}

if (!fresh) throw new Error('Gemini gave no usable answer. ai.json was not changed.');
writeFileSync(OUT, JSON.stringify({ model: MODEL, embedder: EMBEDDER, related, answers }, null, 1) + '\n');
console.log(`Wrote ${answers.length} of ${questions.length} answers (${fresh} new) and links for ${stops.length} moments.`);
