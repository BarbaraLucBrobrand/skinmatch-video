// Checks the rendered video: length, size, streams, and saves stills at the storyboard times.
// Run after `npm run render`:  npm run check   (extra times: npm run check -- 8.5 20)

import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';

const VIDEO = 'out/skinmatch-linkedin.mp4';
const TIMES = [0, 3, 6, 12, 17, 24, 29, 31, 33, 37, 42, ...process.argv.slice(2).map(Number)];

const run = (tool, args) => execFileSync('npx', ['remotion', tool, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

mkdirSync('out/stills', { recursive: true });

const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_name,codec_type,width,height,r_frame_rate', '-of', 'json', VIDEO]));
const duration = Number(probe.format.duration);
const mb = statSync(VIDEO).size / 1024 / 1024;
console.log(`Length: ${duration.toFixed(2)} s ${duration >= 40 && duration <= 46 ? 'OK' : '– outside 40–46 s!'}`);
console.log(`Size:   ${mb.toFixed(1)} MB ${mb < 30 ? 'OK' : '– over 30 MB!'}`);
for (const s of probe.streams) {
  console.log(`Stream: ${s.codec_type} ${s.codec_name}${s.width ? ` ${s.width}×${s.height} @ ${s.r_frame_rate}` : ''}`);
}

for (const t of TIMES) {
  const name = `out/stills/t${String(t).replace('.', '_').padStart(2, '0')}s.png`;
  run('ffmpeg', ['-y', '-v', 'error', '-ss', String(t), '-i', VIDEO, '-frames:v', '1', name]);
  console.log(`saved ${name}`);
}
