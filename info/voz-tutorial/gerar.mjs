// Gera os áudios das frases `voz` (pt-BR) dos tutoriais com Kokoro (voz pm_santa) → MP3 48 kbps.
// uso: node gerar.mjs <raiz do projeto> [--so-listar]
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { KokoroTTS } from 'kokoro-js';
import ESpeakNg from 'espeak-ng';
import { Mp3Encoder } from '@breezystack/lamejs';

const raiz = process.argv[2];
const soListar = process.argv.includes('--so-listar');
const VOZ = 'pm_santa';
const saida = join(raiz, 'app/public/voz-tutorial/santa');

/** FNV-1a 32 bits sobre as unidades UTF-16 (igual a `idVoz` em src/tutorial/vozTutorial.ts) */
function idVoz(t) {
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// frases: o 1.º `voz: '…'` de cada passo que não esteja dentro de `en: { … }`
const frases = new Map();
// os jogos e o tutorial da app (src/tutorial/app/tutorial.tsx)
const dir = join(raiz, 'src/jogos');
for (const j of [...readdirSync(dir), '../tutorial/app']) {
  const f = join(dir, j, 'tutorial.tsx');
  if (!existsSync(f)) continue;
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/voz: '((?:[^'\\]|\\.)*)'/g)) {
    const antes = src.slice(0, m.index);
    // dentro do `en: {` do mesmo passo (o `en` vem depois do início do passo)
    if (antes.lastIndexOf('en: {') > Math.max(antes.lastIndexOf('\n  {'), antes.lastIndexOf("voz: '"))) continue;
    const t = m[1].replace(/\\'/g, "'");
    frases.set(idVoz(t), { jogo: j, t });
  }
}
console.log('frases pt:', frases.size);
if (soListar) {
  for (const [k, v] of frases) console.log(k, v.jogo, v.t);
  process.exit(0);
}

async function fonemas(texto) {
  const es = await ESpeakNg({ arguments: ['--phonout', 'saida', '-q', '--ipa=3', '--sep=', '-v', 'pt-br', texto] });
  return es.FS.readFile('saida', { encoding: 'utf8' }).trim().split('\n').map((l) => l.trim()).filter(Boolean).join(' ');
}

const PONT = /(\s*[;:,.!?¡¿—…"«»“”()]+\s*)+/g;
async function fonemizar(texto) {
  let out = '';
  let ult = 0;
  for (const m of texto.matchAll(PONT)) {
    if (m.index > ult) out += await fonemas(texto.slice(ult, m.index));
    out += m[0];
    ult = m.index + m[0].length;
  }
  if (ult < texto.length) out += await fonemas(texto.slice(ult));
  // como o misaki (EspeakG2P) faz para o Kokoro
  return out.replace(/[͜͡]/g, '').replace(/ʲ/g, 'j').replace(/r/g, 'ɹ').replace(/x/g, 'k').replace(/ɬ/g, 'l').trim();
}

function mp3(f32, sr) {
  // corta silêncio das pontas e normaliza a -1 dBFS
  let a = 0, b = f32.length - 1;
  while (a < b && Math.abs(f32[a]) < 0.01) a++;
  while (b > a && Math.abs(f32[b]) < 0.01) b--;
  a = Math.max(0, a - Math.round(sr * 0.03));
  b = Math.min(f32.length - 1, b + Math.round(sr * 0.12));
  const s = f32.subarray(a, b + 1);
  let pico = 0;
  for (const x of s) pico = Math.max(pico, Math.abs(x));
  const k = pico > 0 ? 0.89 / pico : 1;
  const i16 = new Int16Array(s.length);
  for (let i = 0; i < s.length; i++) i16[i] = Math.max(-32768, Math.min(32767, Math.round(s[i] * k * 32767)));
  const enc = new Mp3Encoder(1, sr, 48);
  const partes = [];
  for (let i = 0; i < i16.length; i += 1152) partes.push(enc.encodeBuffer(i16.subarray(i, i + 1152)));
  partes.push(enc.flush());
  return { buf: Buffer.concat(partes.map((p) => Buffer.from(p.buffer, p.byteOffset, p.byteLength))), seg: s.length / sr };
}

mkdirSync(saida, { recursive: true });
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
const relatorio = [];
for (const [id, { jogo, t }] of frases) {
  const arq = join(saida, id + '.mp3');
  if (existsSync(arq)) continue;
  const ph = await fonemizar(t);
  const { input_ids } = tts.tokenizer(ph, { truncation: true });
  let audio = await tts.generate_from_ids(input_ids, { voice: VOZ, speed: 1 });
  let { buf, seg } = mp3(audio.audio, audio.sampling_rate);
  // o passo do tutorial dura 7 s: frases compridas um pouco mais rápidas (máx. 1,2×); mais que isso = encurtar o texto
  if (seg > 6.6) {
    audio = await tts.generate_from_ids(input_ids, { voice: VOZ, speed: Math.min(1.2, seg / 6.6) });
    ({ buf, seg } = mp3(audio.audio, audio.sampling_rate));
  }
  writeFileSync(arq, buf);
  relatorio.push(`${id}\t${jogo}\t${seg.toFixed(1)}s\t${t}`);
  console.log(id, jogo, seg.toFixed(1) + 's');
}
writeFileSync('relatorio.tsv', relatorio.join('\n'));
