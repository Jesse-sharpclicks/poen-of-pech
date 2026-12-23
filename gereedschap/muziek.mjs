/* Maakt de twee muziekjes van het spel, helemaal uit rekenwerk.
   Gebruik: node gereedschap/muziek.mjs   (ffmpeg moet geïnstalleerd zijn)

   muziek1: Auld Lang Syne, traditioneel (Schotland, 18e eeuw)
   muziek2: In de hal van de bergkoning, Edvard Grieg (1843-1907), uit Peer Gynt
   Beide melodieën zijn rechtenvrij. Het arrangement valt onder dezelfde MIT-licentie als de code. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SR = 44100,
  UIT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'onderdelen', 'stem');
const NOOT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/* 'F#4' naar toonhoogte in halve tonen */
const midi = (n) => {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n);
  return 12 * (+m[3] + 1) + NOOT[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
};
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let zaad = 7;
const ruis = () => (zaad = (zaad * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff - 1;

/* klanken: tijd in seconden, toonhoogte in hertz, lengte van de noot */
const KLANK = {
  doosje: (t, f) =>
    (Math.sin(6.2832 * f * t) * Math.exp(-t * 3.2) +
      0.35 * Math.sin(6.2832 * f * 3 * t) * Math.exp(-t * 7) +
      0.16 * Math.sin(6.2832 * f * 6.1 * t) * Math.exp(-t * 16)) *
    Math.min(1, t * 400),
  trekzak: (t, f, d) => {
    let s = 0;
    for (const [v, a] of [
      [0.997, 0.5],
      [1.003, 0.5],
    ])
      for (let h = 1; h < 8; h++) s += (a * Math.sin(6.2832 * f * v * h * t)) / h ** 1.35;
    return s * 0.62 * Math.min(1, t * 28) * Math.min(1, Math.max(0, (d - t) * 16));
  },
  pluk: (t, f) => {
    let s = 0;
    for (let h = 1; h < 7; h++) s += (Math.sin(6.2832 * f * h * t) * Math.exp(-t * (5 + h * 3))) / h;
    return s * Math.min(1, t * 500);
  },
  tuba: (t, f, d) => {
    let s = 0;
    for (let h = 1; h < 6; h++) s += Math.sin(6.2832 * f * h * t) / h ** 1.7;
    return s * Math.min(1, t * 60) * Math.exp(-t * 2.2) * Math.min(1, Math.max(0, (d - t) * 20));
  },
  bel: (t) =>
    (Math.sin(6.2832 * 5210 * t) + Math.sin(6.2832 * 6870 * t) + Math.sin(6.2832 * 8130 * t) + ruis() * 0.8) *
    0.25 *
    Math.exp(-t * 26),
  tik: (t) => ruis() * Math.exp(-t * 90),
  boem: (t) => Math.sin(6.2832 * (52 * t + 1.6 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 11),
};

/* spelband die rond loopt: wat over het eind heen klinkt, komt aan het begin terug */
const band = (duur) => {
  const n = Math.round(duur * SR),
    L = new Float64Array(n),
    R = new Float64Array(n);
  return {
    L,
    R,
    speel(klank, start, toon, d, hard, pan = 0) {
      const f = typeof toon === 'string' ? hz(midi(toon)) : toon ? hz(toon) : 0,
        van = Math.round(start * SR),
        m = Math.round((['trekzak', 'tuba'].includes(klank) ? d : Math.max(d, 1.6)) * SR),
        l = hard * Math.cos(((pan + 1) * Math.PI) / 4),
        r = hard * Math.sin(((pan + 1) * Math.PI) / 4);
      for (let i = 0; i < m; i++) {
        const s = KLANK[klank](i / SR, f, d),
          q = (((van + i) % n) + n) % n;
        L[q] += s * l;
        R[q] += s * r;
      }
    },
  };
};
/* zaaltje: een paar echo's die ook rondlopen */
const zaal = (b, sterk) => {
  const n = b.L.length,
    l0 = b.L.slice(),
    r0 = b.R.slice();
  [
    [0.031, 0.5],
    [0.047, 0.42],
    [0.071, 0.34],
    [0.109, 0.26],
    [0.163, 0.18],
    [0.241, 0.11],
  ].forEach(([t, a], j) => {
    const v = Math.round(t * SR),
      A = j % 2 ? r0 : l0,
      B = j % 2 ? l0 : r0;
    for (let i = 0; i < n; i++) {
      const q = (i - v + n) % n;
      b.L[i] += A[q] * a * sterk;
      b.R[i] += B[q] * a * sterk;
    }
  });
};
/* het spel laat eind en begin 1,4 seconde overvloeien: die staan er dus dubbel op */
const OVERVLOEI = 1.4;
const schrijf = (naam, b) => {
  const n = b.L.length,
    m = n + Math.round(OVERVLOEI * SR);
  let top = 0;
  for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(b.L[i]), Math.abs(b.R[i]));
  const w = Buffer.alloc(44 + m * 4);
  w.write('RIFF', 0);
  w.writeUInt32LE(36 + m * 4, 4);
  w.write('WAVEfmt ', 8);
  w.writeUInt32LE(16, 16);
  w.writeUInt16LE(1, 20);
  w.writeUInt16LE(2, 22);
  w.writeUInt32LE(SR, 24);
  w.writeUInt32LE(SR * 4, 28);
  w.writeUInt16LE(4, 32);
  w.writeUInt16LE(16, 34);
  w.write('data', 36);
  w.writeUInt32LE(m * 4, 40);
  for (let i = 0; i < m; i++) {
    w.writeInt16LE(Math.round((b.L[i % n] / top) * 29000), 44 + i * 4);
    w.writeInt16LE(Math.round((b.R[i % n] / top) * 29000), 46 + i * 4);
  }
  const tijdelijk = path.join(os.tmpdir(), naam + '.wav');
  fs.writeFileSync(tijdelijk, w);
  /* eerst meten, dan in één keer op -20 LUFS zetten, zodat de overvloeiing gelijk blijft */
  const meet = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', tijdelijk, '-af', 'ebur128', '-f', 'null', '-'], {
    encoding: 'utf8',
    maxBuffer: 1e9,
  });
  const I = +[...meet.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)[1];
  const db = -20 - I;
  execFileSync('ffmpeg', [
    ...['-y', '-v', 'error', '-i', tijdelijk, '-af', `volume=${db.toFixed(2)}dB`],
    ...['-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '128k', path.join(UIT, naam + '.mp3')],
  ]);
  fs.unlinkSync(tijdelijk);
  console.log(naam, (m / SR).toFixed(1) + ' s', db.toFixed(1) + ' dB');
};

/* ---------- Auld Lang Syne, in F, met een oom-pa eronder ---------- */
{
  const T = 60 / 108,
    b = band(32 * 4 * T);
  /* [noot, tellen], begint met een opmaat van één tel */
  const COUPLET =
      'C4 1 F4 1.5 F4 .5 F4 1 A4 1 G4 1.5 F4 .5 G4 1 A4 1 F4 1.5 F4 .5 A4 1 C5 1 D5 3 D5 1 C5 1.5 A4 .5 A4 1 F4 1 G4 1.5 F4 .5 G4 1 A4 1 F4 1.5 D4 .5 D4 1 C4 1 F4 3',
    REFREIN =
      'D5 1 C5 1.5 A4 .5 A4 1 F4 1 G4 1.5 F4 .5 G4 1 D5 1 C5 1.5 A4 .5 A4 1 C5 1 D5 3 D5 1 C5 1.5 A4 .5 A4 1 F4 1 G4 1.5 F4 .5 G4 1 A4 1 F4 1.5 D4 .5 D4 1 C4 1 F4 3';
  const lied = (COUPLET + ' ' + REFREIN).split(' ');
  if (lied.reduce((a, x, i) => a + (i % 2 ? +x : 0), 0) !== 64) throw Error('lied klopt niet');
  const swing = (t) => {
    const h = Math.floor(t),
      r = t - h;
    return (h + (Math.abs(r - 0.5) < 0.01 ? 0.64 : r)) * T;
  };
  for (const keer of [0, 1]) {
    let t = keer * 64 - 1;
    for (let i = 0; i < lied.length; i += 2) {
      const n = lied[i],
        d = +lied[i + 1],
        s = swing(t),
        e = swing(t + d) - s,
        refrein = i >= COUPLET.split(' ').length;
      if (keer) {
        b.speel('trekzak', s, n, e * 0.94, 0.2, -0.25);
        if (refrein) b.speel('doosje', s, midi(n) + 12, e, 0.2, 0.35);
      } else {
        b.speel('doosje', s, midi(n) + 12, e, 0.42, 0.15);
        if (refrein) b.speel('pluk', s, n, e, 0.16, -0.3);
      }
      t += d;
    }
  }
  const AKK = {
    F: ['F2', 'C2', 'A3', 'C4', 'F4'],
    C: ['C2', 'G2', 'Bb3', 'C4', 'E4'],
    B: ['Bb1', 'F2', 'Bb3', 'D4', 'F4'],
    D: ['D2', 'A1', 'A3', 'D4', 'F4'],
  };
  const schema = ['F', 'C', 'F', 'B', 'F', 'C', 'BC', 'F'];
  for (let m = 0; m < 32; m++) {
    const q = schema[m % 8];
    for (let k = 0; k < 4; k++) {
      const a = AKK[q.length > 1 ? q[k >> 1] : q],
        s = (m * 4 + k) * T;
      if (k % 2 === 0) b.speel('tuba', s, a[q.length > 1 ? 0 : k >> 1], T * 0.8, 0.34);
      else a.slice(2).forEach((n, i) => b.speel('pluk', s + i * 0.006, n, T, 0.13, 0.3 - i * 0.3));
      b.speel('bel', s, 0, 0.2, k % 2 ? 0.1 : 0.05, 0.4);
      if (k % 2) b.speel('bel', s + T * 0.64, 0, 0.2, 0.045, 0.4);
    }
  }
  zaal(b, 0.4);
  schrijf('muziek1', b);
}

/* ---------- Bergkoning, in b klein, op de tenen ---------- */
{
  const T = 60 / 126,
    b = band(28 * 4 * T);
  const A = 'B2 C#3 D3 E3 F#3 D3 F#3:2 F3 C#3 F3:2 E3 C3 E3:2 B2 C#3 D3 E3 F#3 D3 F#3 B3 A3 F#3 D3 F#3 A3:4',
    B2 = 'F#3 G#3 A#3 B3 C#4 A#3 C#4:2 D4 A#3 D4:2 C#4 A#3 C#4:2 F#3 G#3 A#3 B3 C#4 A#3 C#4:2 D4 A#3 D4:2 C#4:4';
  /* zeven zinnen van vier maten: melodie, octaaf erbij, begeleiding */
  const vorm = [
    [A, 0, 0],
    [A, 12, 0],
    [B2, 0, 1],
    [B2, 12, 1],
    [A, 12, 0],
    [A, 24, 0],
    [null, 0, 0],
  ];
  vorm.forEach(([l, op, laag], z) => {
    const z0 = z * 16;
    if (l) {
      let t = 0;
      for (const w of l.split(' ')) {
        const [n, d = 1] = w.split(':'),
          s = (z0 + t / 2) * T,
          m = midi(n);
        b.speel('pluk', s, m + op, 0.3, 0.34, -0.2);
        if (op) b.speel('pluk', s + 0.008, m + op - 12, 0.3, 0.2, 0.25);
        if (op > 12) b.speel('doosje', s, m + op, 0.3, 0.09, 0.4);
        t += +d;
      }
      if (t !== 32) throw Error('zin klopt niet: ' + t);
    }
    for (let k = 0; k < 16; k++) {
      const s = (z0 + k) * T,
        g = laag ? ['F#2', 'C#2'] : ['B1', 'F#2'],
        a = laag ? ['A#3', 'C#4'] : ['B3', 'D4'];
      if (k % 2 === 0) b.speel('tuba', s, g[(k >> 1) % 2], T * 0.55, 0.3);
      else a.forEach((n) => b.speel('pluk', s, n, 0.2, l ? 0.07 : 0.12, 0.3));
      b.speel('tik', s + T / 2, 0, 0.1, z > 1 ? 0.05 : 0.025, 0.5);
      if (z > 2 && k % 4 === 0) b.speel('boem', s, 0, 0.4, 0.26);
    }
  });
  zaal(b, 0.35);
  schrijf('muziek2', b);
}
