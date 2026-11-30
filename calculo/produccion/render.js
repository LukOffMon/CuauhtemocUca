// Renderiza los videos de la guía.
//   node render.js all            → los 12 temas y los 45 problemas
//   node render.js t01 p05 p06    → solo esos
// Requiere: Playwright (Chromium), ffmpeg, espeak-ng + mbrola (voz mx2, español de México).
const { chromium } = require('playwright');
const { execFileSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'videos');
const WORK = process.env.WORK || path.join(require('os').tmpdir(), 'calc-render');
const TTS_CACHE = path.join(WORK, 'tts');
const WORKERS = parseInt(process.env.WORKERS || '3', 10);
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(TTS_CACHE, { recursive: true });

const VOICE = '/usr/share/mbrola/mx2/mx2';
const RATE = 16000;

// ── Voz ──
function speakable(s) {
  return s
    .replace(/L ?Hôpital/gi, 'Lopital')
    .replace(/\bf prima\b/g, 'efe prima')
    .replace(/\bg prima\b/g, 'ge prima')
    .replace(/\bf de\b/g, 'efe de')
    .replace(/\bf biprima\b/g, 'efe biprima')
    .replace(/\bg biprima\b/g, 'ge biprima')
    .replace(/\bf es\b/g, 'efe es')
    .replace(/\bf igual\b/g, 'efe igual')
    .replace(/\bg igual\b/g, 'ge igual')
    .replace(/\bh igual\b/g, 'hache igual')
    .replace(/\bh de\b/g, 'hache de')
    .replace(/\by igual\b/g, 'ye igual')
    .replace(/\by menos\b/g, 'ye menos')
    .replace(/\bV prima\b/g, 'uve prima')
    .replace(/\bP de\b/g, 'pe de')
    .replace(/\bT de\b/g, 'te de')
    .replace(/\bu prima\b/g, 'u prima')
    .replace(/(\d)\.(\d)/g, '$1 punto $2');
}
function tts(text) {
  const key = crypto.createHash('sha1').update('v4|' + text).digest('hex').slice(0, 16);
  const wav = path.join(TTS_CACHE, key + '.wav');
  if (fs.existsSync(wav)) return wav;
  const pho = execFileSync('espeak-ng', ['-v', 'mb-mx2', '-s', '152', '-q', '--pho', speakable(text)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  // espeak marca vocales átonas como "e/", "o/": mbrola mx2 solo conoce "e", "o"
  const fixed = pho.split('\n').map((l) => l.replace(/^([A-Za-z]+)\/(?=\s)/, '$1').replace(/^l\^(?=\s)/, 'dZ')).join('\n');
  const phoFile = wav.replace('.wav', '.pho');
  fs.writeFileSync(phoFile, fixed);
  const r = require('child_process').spawnSync('mbrola', ['-e', VOICE, phoFile, wav], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('mbrola: ' + r.stderr);
  if (/Warning/.test(r.stderr || '')) console.warn('  aviso de voz:', text.slice(0, 50), (r.stderr || '').split('\n')[0]);
  return wav;
}
function readWav(file) {
  const b = fs.readFileSync(file);
  let o = 12, data = null, rate = RATE;
  while (o < b.length) {
    const id = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4);
    if (id === 'fmt ') rate = b.readUInt32LE(o + 12);
    if (id === 'data') { data = b.subarray(o + 8, o + 8 + Math.min(sz, b.length - o - 8)); break; }
    o += 8 + sz;
  }
  if (rate !== RATE) throw new Error('frecuencia inesperada ' + rate);
  return new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.length - (data.length % 2)));
}
function writeWav(file, samples) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + samples.length * 2, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(samples.length * 2, 40);
  fs.writeFileSync(file, Buffer.concat([h, Buffer.from(samples.buffer)]));
}
const vttTime = (s) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${x.toFixed(3).padStart(6, '0')}`;
};

function run(cmd, args) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.on('close', (c) => (c === 0 ? res() : rej(new Error(cmd + ' falló: ' + err.slice(-800)))));
  });
}

async function renderOne(browser, vid) {
  const t0 = Date.now();
  const dir = path.join(WORK, vid);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + path.join(ROOT, 'produccion', 'scene.html') + '?v=' + vid);
  await page.waitForFunction(() => window.SCENE);
  await page.evaluate(() => window.SCENE.ready);
  if (errors.length) throw new Error(vid + ': ' + errors.join(' | '));

  const says = await page.evaluate(() => window.SCENE.says);
  const clips = says.map((s) => (s ? readWav(tts(s)) : null));
  const durs = clips.map((c) => (c ? c.length / RATE : 0));
  const plan = await page.evaluate((d) => window.SCENE.setup(d), durs);

  // audio
  const total = plan.total;
  const mix = new Int16Array(Math.ceil((total + 0.2) * RATE));
  plan.audio.forEach((a, i) => {
    const c = clips[i];
    if (!c) return;
    const o = Math.round(a.at * RATE);
    for (let k = 0; k < c.length && o + k < mix.length; k++) mix[o + k] = c[k];
  });
  writeWav(path.join(dir, 'audio.wav'), mix);

  // subtítulos
  let vtt = 'WEBVTT\n\n';
  plan.audio.forEach((a, i) => {
    if (!a.say || i === 0) return;
    vtt += `${vttTime(a.at)} --> ${vttTime(a.at + durs[i] + 0.3)}\n${a.say}\n\n`;
  });
  fs.writeFileSync(path.join(OUT, vid + '.vtt'), vtt);

  // cuadros
  let list = '';
  for (let i = 0; i < plan.frames.length; i++) {
    const f = plan.frames[i];
    await page.evaluate((t) => window.SCENE.seek(t), f.t);
    const name = `f${String(i).padStart(5, '0')}.jpg`;
    await page.screenshot({ path: path.join(dir, name), type: 'jpeg', quality: 93 });
    list += `file '${name}'\nduration ${f.d.toFixed(5)}\n`;
  }
  list += `file 'f${String(plan.frames.length - 1).padStart(5, '0')}.jpg'\n`;
  fs.writeFileSync(path.join(dir, 'list.txt'), list);

  // portada: tarjeta de inicio ya completa
  await page.evaluate(() => window.SCENE.seek(2.2));
  await page.screenshot({ path: path.join(OUT, vid + '.jpg'), type: 'jpeg', quality: 80, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  await page.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(OUT, vid + '.jpg'), '-vf', 'scale=640:-2', '-q:v', '5', path.join(OUT, vid + '.tmp.jpg')]);
  fs.renameSync(path.join(OUT, vid + '.tmp.jpg'), path.join(OUT, vid + '.jpg'));

  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-i', path.join(dir, 'audio.wav'),
    '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-tune', 'stillimage', '-crf', '24', '-g', '150',
    '-af', 'highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100', '-c:a', 'aac', '-b:a', '80k', '-ac', '1',
    '-shortest', '-movflags', '+faststart', path.join(OUT, vid + '.mp4')]);
  fs.rmSync(dir, { recursive: true, force: true });
  const mb = (fs.statSync(path.join(OUT, vid + '.mp4')).size / 1e6).toFixed(1);
  console.log(`✓ ${vid}  ${total.toFixed(1)} s  ${plan.frames.length} cuadros  ${mb} MB  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  return { vid, total };
}

(async () => {
  let ids = process.argv.slice(2);
  if (!ids.length || ids[0] === 'all') {
    ids = [];
    for (let i = 1; i <= 12; i++) ids.push('t' + String(i).padStart(2, '0'));
    for (let i = 1; i <= 45; i++) ids.push('p' + String(i).padStart(2, '0'));
  }
  const browser = await chromium.launch();
  const queue = [...ids];
  const results = [];
  const failed = [];
  await Promise.all(Array.from({ length: Math.min(WORKERS, ids.length) }, async () => {
    while (queue.length) {
      const id = queue.shift();
      try { results.push(await renderOne(browser, id)); } catch (e) { failed.push(id); console.error('✗', id, e.message); }
    }
  }));
  await browser.close();
  // duraciones para la guía
  const metaFile = path.join(OUT, 'duraciones.json');
  const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
  for (const r of results) meta[r.vid] = Math.round(r.total);
  fs.writeFileSync(metaFile, JSON.stringify(meta, Object.keys(meta).sort(), 1));
  if (failed.length) { console.error('Fallaron:', failed.join(' ')); process.exit(1); }
})();
