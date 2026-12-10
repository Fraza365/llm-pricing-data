// Pulls the current prices from boring-web.com, writes prices.json / prices.csv, refreshes the
// table in README.md and, when anything changed, adds a dated line to CHANGES.md.
// Run daily by .github/workflows/sync.yml; works locally too: node scripts/sync.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const BASE = 'https://boring-web.com/data';
const get = async (f) => {
  const res = await fetch(`${BASE}/${f}`, { headers: { 'user-agent': 'llm-pricing-data-sync' } });
  if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
  return res.text();
};

const json = await get('prices.json');
const csv = await get('prices.csv');
const next = JSON.parse(json);
const prev = existsSync('prices.json') ? JSON.parse(readFileSync('prices.json', 'utf8')) : null;

const usd = (n) => `$${n < 0.1 ? n.toFixed(3).replace(/0$/, '') : n % 1 ? n.toFixed(2) : n}`;
const pair = (m) => `${usd(m.input)} / ${usd(m.output)}`;

// What changed since the last snapshot, in plain words (used for CHANGES.md and the commit message).
const changes = [];
if (prev) {
  const before = new Map(prev.models.map((m) => [m.id, m]));
  const after = new Map(next.models.map((m) => [m.id, m]));
  for (const [id, m] of after) {
    const o = before.get(id);
    if (!o) changes.push(`Added ${m.name} (${m.provider}): ${pair(m)}`);
    else if (o.input !== m.input || o.output !== m.output) changes.push(`${m.name}: ${pair(o)} → ${pair(m)}`);
    else if (!o.scheduled_change && m.scheduled_change)
      changes.push(`${m.name}: change announced for ${m.scheduled_change.from}, ${pair(m)} → ${pair(m.scheduled_change)}`);
  }
  for (const [id, o] of before) if (!after.has(id)) changes.push(`Removed ${o.name} (${o.provider})`);
}

writeFileSync('prices.json', json);
writeFileSync('prices.csv', csv);

// README table between the markers.
const rows = next.models.map(
  (m) =>
    `| ${m.name} | ${m.provider} | ${usd(m.input)} | ${usd(m.output)} | ${usd(m.cached_input)} | ${m.per_word_is_estimate ? '≈' : ''}${usd(m.output_per_1m_words)} | ${
      m.scheduled_change ? `${pair(m.scheduled_change)} from ${m.scheduled_change.from}` : ''
    } |`,
);
const table = [
  `Prices in USD per 1M tokens, standard tier. Last checked against the official pricing pages: **${next.prices_checked}**.`,
  '',
  '| Model | Provider | Input | Output | Cached input | Output per 1M words | Scheduled change |',
  '|---|---|---:|---:|---:|---:|---|',
  ...rows,
].join('\n');
const readme = readFileSync('README.md', 'utf8');
// Function replacers: prices like "$3" would otherwise be read as capture-group references.
const MARKERS = /<!-- prices:start -->[\s\S]*?<!-- prices:end -->/;
if (!MARKERS.test(readme)) throw new Error('README price markers not found');
const updated = readme.replace(MARKERS, () => `<!-- prices:start -->\n${table}\n<!-- prices:end -->`);
writeFileSync('README.md', updated);

if (changes.length) {
  const today = new Date().toISOString().slice(0, 10);
  const log = readFileSync('CHANGES.md', 'utf8');
  const entry = changes.map((c) => `- ${today}: ${c}`).join('\n');
  writeFileSync('CHANGES.md', log.replace('<!-- changes:start -->\n', () => `<!-- changes:start -->\n${entry}\n`));
}
if (process.env.COMMIT_MSG_FILE) {
  writeFileSync(process.env.COMMIT_MSG_FILE, changes.length ? `Prices: ${changes.join('; ')}` : 'Prices: refresh');
}
console.log(changes.length ? changes.join('\n') : 'No price changes.');
