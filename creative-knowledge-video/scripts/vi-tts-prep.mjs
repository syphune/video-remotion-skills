#!/usr/bin/env node
// Turn display text into text a Vietnamese TTS voice reads well, and report what it could not convert.
//   node vi-tts-prep.mjs <script.json> [--lexicon extra.json] [--write]
// script.json: { scenes: [ { sentences: [ { caption, tts? } ] } ] }  (same shape as the reference project).
// A sentence that already has `tts` is kept as written (a manual override) but is still checked.
// Without --write it only prints the proposed `tts` for sentences that lack one, plus a report.
// Exit code 1 if anything is left unconverted, so it can gate a build.
import {readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

const ONES = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
export function readNumber(n) {
  if (n === 0) return 'không';
  const parts = [];
  const triple = (v, full) => {
    const h = Math.floor(v / 100), t = Math.floor((v % 100) / 10), u = v % 10, out = [];
    if (h > 0 || full) out.push(ONES[h], 'trăm');
    if (t > 1) { out.push(ONES[t], 'mươi'); if (u === 1) out.push('mốt'); else if (u === 5) out.push('lăm'); else if (u > 0) out.push(ONES[u]); }
    else if (t === 1) { out.push('mười'); if (u === 5) out.push('lăm'); else if (u > 0) out.push(ONES[u]); }
    else if (u > 0) { if (h > 0 || full) out.push('linh'); out.push(ONES[u]); }
    return out;
  };
  const units = ['', 'nghìn', 'triệu', 'tỷ'];
  const groups = [];
  for (let v = n; v > 0; v = Math.floor(v / 1000)) groups.push(v % 1000);
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] === 0) continue;
    const full = i < groups.length - 1;           // inner groups keep "không trăm"
    parts.push(...triple(groups[i], full), units[i]);
  }
  return parts.filter(Boolean).join(' ');
}

export function loadLexicon(extraPath) {
  const base = JSON.parse(readFileSync(join(here, '..', 'assets', 'lexicon.vi.json'), 'utf8')).terms;
  const extra = extraPath ? JSON.parse(readFileSync(extraPath, 'utf8')).terms ?? {} : {};
  return {...base, ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k.toLowerCase(), v]))};
}

const LETTERS = {A:'ây',B:'bi',C:'xi',D:'đi',E:'i',F:'ép',G:'gi',H:'ếch',I:'ai',J:'giây',K:'cây',L:'eo',M:'em',N:'en',O:'ô',P:'pi',Q:'kiu',R:'a',S:'ét',T:'ti',U:'diu',V:'vi',W:'đấp bồ diu',X:'ếch',Y:'quai',Z:'zi'};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const SYMBOLS = [[/\s*÷\s*/g, ' chia '], [/\s*×\s*/g, ' nhân '], [/\s*≥\s*/g, ' lớn hơn hoặc bằng '], [/\s*≤\s*/g, ' nhỏ hơn hoặc bằng '],
  [/\s*→\s*/g, ' thành '], [/\s*=>\s*/g, ' thành '], [/\s*==\s*/g, ' bằng '], [/\s*!=\s*/g, ' khác '], [/\s*>\s*/g, ' lớn hơn '], [/\s*<\s*/g, ' nhỏ hơn '],
  [/\s*=\s*/g, ' bằng '], [/\s*\+\s*/g, ' cộng '], [/(?<=\d)\s*%/g, ' phần trăm'], [/[`“”"]/g, ''], [/\s*[–—]\s*/g, ', ']];
// "-" between two numbers is a range ("60–120"): handled before SYMBOLS.
const bigO = (inner) => inner.replace(/\bn\b/gi, 'en').replace(/\bk\b/gi, 'ca').replace(/\blog\b/gi, 'lốc').replace(/\bm\b/gi, 'em')
  .replace(/\*/g, ' nhân ').replace(/\^2/g, ' bình phương').replace(/1/g, 'một').replace(/\s+/g, ' ').trim();

// A rough check that an ASCII-only word could be a Vietnamese syllable written without tone marks.
const VI_SYLLABLE = /^(ngh|ng|nh|ph|th|tr|ch|gh|gi|kh|qu|[bcdghklmnpqrstvx])?[aeiouy]+(ng|nh|ch|[cmnpt])?$/i;

export function convert(text, lex) {
  const unknown = new Set();
  let s = text;
  s = s.replace(/\bO\(([^)]*)\)/g, (_, inner) => `ô ${bigO(inner)}`);                    // O(n log n) -> ô en lốc en
  s = s.replace(/(\d+)\s*[–-]\s*(\d+)/g, '$1 đến $2');                                     // 60–120 -> 60 đến 120
  s = s.replace(/(\d+)\s*k\b/g, (_, n) => `${readNumber(+n * 1000)}`);                      // 500k -> năm trăm nghìn
  // keys longest-first so "dead letter queue" style phrases win over single words
  const keys = Object.keys(lex).sort((a, b) => b.length - a.length);
  const keyRe = new RegExp(`(?<![\\p{L}\\p{N}_])(${keys.map(esc).join('|')})(?:s|es)?(?![\\p{L}\\p{N}_])`, 'giu');
  s = s.replace(/([A-Za-z0-9])_(?=[A-Za-z0-9])/g, '$1 ');                                   // gift_codes -> gift codes
  const spoken = [];                                                                        // converted words hide behind placeholders so they are not re-scanned
  const hide = (v) => { spoken.push(v); return String.fromCharCode(0xE000 + spoken.length - 1); };
  s = s.replace(keyRe, (m, k) => hide(lex[k.toLowerCase()]));
  s = s.replace(/(?<![\p{L}\p{N}_])[A-Z](?![\p{L}\p{N}_])(?!\s*\()/gu, (m) => hide(LETTERS[m]));   // lone capital = a name like "worker A"
  s = s.replace(/\b\d+[.,]\d+\b/g, (m) => { const [a, b] = m.split(/[.,]/); return hide(`${readNumber(+a)} phẩy ${[...b].map((d) => ONES[+d]).join(' ')}`); });
  s = s.replace(/\b\d{1,12}\b/g, (m) => hide(readNumber(+m)));
  s = s.replace(/(?<=[A-Za-z])-(?=[A-Za-z])/g, ' ');                                        // remaining hyphens inside words
  for (const [re, to] of SYMBOLS) s = s.replace(re, to);
  // whatever ASCII-only words remain: Vietnamese-looking syllables pass, everything else is reported
  for (const w of s.match(/(?<![\p{L}\p{N}_])[A-Za-z][A-Za-z0-9_]*(?![\p{L}\p{N}_])/gu) ?? []) {
    if (!VI_SYLLABLE.test(w) || /\d/.test(w)) unknown.add(w);
  }
  for (const w of s.match(/[A-Za-z]*\d[A-Za-z0-9]*|[()\[\]{}<>\/\\|*#@&^~]/g) ?? []) unknown.add(w);
  s = s.replace(/[\uE000-\uF8FF]/g, (c) => spoken[c.charCodeAt(0) - 0xE000]);
  s = s.replace(/\s+([,.;:!?])/g, '$1').replace(/\s{2,}/g, ' ').replace(/^\s+|\s+$/g, '');
  s = s.charAt(0).toUpperCase() + s.slice(1);
  return {text: s, unknown: [...unknown]};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--') && a !== args[args.indexOf('--lexicon') + 1]);
  const li = args.indexOf('--lexicon');
  if (!file) { console.error('usage: vi-tts-prep.mjs <script.json> [--lexicon extra.json] [--write]'); process.exit(2); }
  const lex = loadLexicon(li > -1 ? args[li + 1] : undefined);
  const script = JSON.parse(readFileSync(file, 'utf8'));
  let bad = 0, made = 0;
  for (const scene of script.scenes) for (const sent of scene.sentences) {
    const hasManual = typeof sent.tts === 'string' && sent.tts.length > 0;
    const {text, unknown} = convert(hasManual ? sent.tts : sent.caption, lex);
    if (!hasManual) { sent.tts = text; made++; if (!args.includes('--write')) console.log(`${sent.caption}\n  -> ${text}`); }
    if (unknown.length) { bad++; console.log(`UNCONVERTED in ${scene.id ?? '?'}: ${unknown.join(' ')}  | ${hasManual ? sent.tts : sent.caption}`); }
  }
  if (args.includes('--write')) writeFileSync(file, JSON.stringify(script, null, 2) + '\n');
  console.log(`${made} tts generated, ${bad} sentence(s) with unconverted tokens`);
  process.exit(bad ? 1 : 0);
}
