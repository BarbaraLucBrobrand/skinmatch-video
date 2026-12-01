// Writes out/skinmatch-linkedin.srt from src/captions.json (same timings as the video).
// The link comes from APP_URL in src/config.ts.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const { fps, blocks } = JSON.parse(readFileSync('src/captions.json', 'utf8'));
const config = readFileSync('src/config.ts', 'utf8');
const url = config.match(/APP_URL\s*=\s*'([^']+)'/)?.[1];
if (!url) throw new Error('APP_URL not found in src/config.ts');
const link = url.replace(/^https?:\/\//, '').replace(/\/$/, '');

const stamp = (frame) => {
  const ms = Math.round((frame / fps) * 1000);
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)},${pad(ms % 1000, 3)}`;
};

const sorted = [...blocks].sort((a, b) => a.from - b.from);
const cues = sorted.map((b, i) => {
  const text = (b.srt ?? b.lines.map((l) => l.text).join('\n')).replace('{link}', link);
  // A cue ends when the next one starts, so they never overlap.
  const end = Math.min(b.to, sorted[i + 1]?.from ?? b.to);
  return `${i + 1}\n${stamp(b.from)} --> ${stamp(end)}\n${text}\n`;
});

mkdirSync('out', { recursive: true });
writeFileSync('out/skinmatch-linkedin.srt', cues.join('\n'));
console.log(`saved out/skinmatch-linkedin.srt (${cues.length} captions)`);
