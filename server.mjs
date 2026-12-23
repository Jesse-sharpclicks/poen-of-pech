/* Poen of Pech: knooppunt tussen de tv en de telefoons. Draait alleen op je eigen wifi. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const MAP = path.dirname(fileURLToPath(import.meta.url)),
  POORT = +process.env.POORT || 3113,
  STIL = process.argv.includes('--stil');
const SOORT = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
};

/* adressen op het thuisnetwerk, wifi eerst, nep-adapters en vpn niet */
const adressen = () => {
  const r = [];
  for (const [naam, l] of Object.entries(os.networkInterfaces()))
    for (const a of l) {
      if (a.family !== 'IPv4' || a.internal || a.address.startsWith('169.254')) continue;
      const nep = /vethernet|virtual|vmware|vbox|wsl|docker|nord|vpn|tap|tun|bluetooth|hyper-v/i.test(naam);
      r.push({
        naam,
        ip: a.address,
        w:
          (nep ? 10 : 0) +
          (/wi-?fi|wlan|wireless/i.test(naam) ? 0 : 1) +
          (/^(192\.168|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address) ? 0 : 5),
      });
    }
  return r
    .sort((a, b) => a.w - b.w)
    .filter((a, i, l) => a.w < 10 || l.every((q) => q.w >= 10))
    .map((a) => ({ naam: a.naam, ip: a.ip }));
};

const srv = http.createServer((q, s) => {
  let p;
  try {
    p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  } catch {
    s.writeHead(400).end();
    return;
  }
  if (p === '/net.json') {
    s.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(
      JSON.stringify({ poort: POORT, adressen: adressen() }),
    );
    return;
  }
  if (p === '/') p = '/index.html';
  if (p === '/t' || p === '/t/') p = '/telefoon.html';
  /* alleen het spel zelf, nooit iets anders uit de map */
  if (!/^\/(index\.html|telefoon\.html|onderdelen\/[\w./-]+)$/.test(p) || p.includes('..')) {
    s.writeHead(404).end('Niet gevonden');
    return;
  }
  const f = path.join(MAP, p);
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) {
      s.writeHead(404).end('Niet gevonden');
      return;
    }
    const h = {
        'content-type': SOORT[path.extname(f)] || 'application/octet-stream',
        'accept-ranges': 'bytes',
        'cache-control': 'no-cache',
      },
      m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || '');
    if (m && (m[1] || m[2])) {
      const van = m[1] ? +m[1] : Math.max(0, st.size - +m[2]),
        tot = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
      if (van > tot) {
        s.writeHead(416).end();
        return;
      }
      s.writeHead(206, { ...h, 'content-range': `bytes ${van}-${tot}/${st.size}`, 'content-length': tot - van + 1 });
      fs.createReadStream(f, { start: van, end: tot }).pipe(s);
    } else {
      s.writeHead(200, { ...h, 'content-length': st.size });
      fs.createReadStream(f).pipe(s);
    }
  });
});

/* ---------- websocket, zonder extra pakketten ---------- */
const raam = (d, op = 1) => {
  const b = Buffer.isBuffer(d) ? d : Buffer.from(d),
    n = b.length;
  let k;
  if (n < 126) k = Buffer.from([128 | op, n]);
  else if (n < 65536) {
    k = Buffer.alloc(4);
    k[0] = 128 | op;
    k[1] = 126;
    k.writeUInt16BE(n, 2);
  } else {
    k = Buffer.alloc(10);
    k[0] = 128 | op;
    k[1] = 127;
    k.writeBigUInt64BE(BigInt(n), 2);
  }
  return Buffer.concat([k, b]);
};
let tv = null;
const tels = new Map();
const naar = (c, m) => {
  if (c && !c.weg) c.sok.write(raam(JSON.stringify(m)));
};
srv.on('upgrade', (q, sok) => {
  const u = new URL(q.url, 'http://x'),
    sl = q.headers['sec-websocket-key'];
  if (u.pathname !== '/lijn' || !sl) {
    sok.destroy();
    return;
  }
  /* alleen pagina's van dit adres mogen meepraten */
  const o = q.headers.origin;
  if (o && new URL(o).host !== q.headers.host) {
    sok.destroy();
    return;
  }
  sok.write(
    'HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' +
      crypto
        .createHash('sha1')
        .update(sl + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
        .digest('base64') +
      '\r\n\r\n',
  );
  sok.setNoDelay(true);
  const c = {
    sok,
    rol: u.searchParams.get('rol') === 'tv' ? 'tv' : 'tel',
    id:
      String(u.searchParams.get('id') || '')
        .replace(/[^\w-]/g, '')
        .slice(0, 40) || crypto.randomUUID(),
    leeft: Date.now(),
  };
  let buf = Buffer.alloc(0),
    deel = [];
  const weg = () => {
    if (c.weg) return;
    c.weg = true;
    sok.destroy();
    if (c === tv) {
      tv = null;
      tels.forEach((t) => naar(t, { t: 'geentv' }));
    } else if (tels.get(c.id) === c) {
      tels.delete(c.id);
      naar(tv, { t: 'af', van: c.id });
    }
  };
  c.weggooien = weg;
  const bericht = (s) => {
    let m;
    try {
      m = JSON.parse(s);
    } catch {
      return;
    }
    if (!m || typeof m !== 'object') return;
    if (c.rol === 'tv') {
      if (c !== tv) return;
      if (m.naar === '*') tels.forEach((t) => naar(t, m.m));
      else naar(tels.get(m.naar), m.m);
    } else naar(tv, { ...m, van: c.id });
  };
  sok.on('data', (d) => {
    c.leeft = Date.now();
    buf = Buffer.concat([buf, d]);
    if (buf.length > 1e6) return weg();
    while (buf.length >= 2) {
      const op = buf[0] & 15,
        fin = buf[0] & 128,
        mask = buf[1] & 128;
      let n = buf[1] & 127,
        i = 2;
      if (n === 126) {
        if (buf.length < 4) return;
        n = buf.readUInt16BE(2);
        i = 4;
      } else if (n === 127) {
        if (buf.length < 10) return;
        n = Number(buf.readBigUInt64BE(2));
        i = 10;
      }
      if (!mask || n > 1e6) return weg();
      if (buf.length < i + 4 + n) return;
      const mk = buf.subarray(i, i + 4),
        p = Buffer.from(buf.subarray(i + 4, i + 4 + n));
      for (let j = 0; j < n; j++) p[j] ^= mk[j & 3];
      buf = buf.subarray(i + 4 + n);
      if (op === 8) return weg();
      if (op === 9) {
        sok.write(raam(p, 10));
        continue;
      }
      if (op === 10) continue;
      deel.push(p);
      if (fin) {
        bericht(Buffer.concat(deel).toString());
        deel = [];
      }
    }
  });
  sok.on('close', weg);
  sok.on('error', weg);
  sok.on('end', weg);
  if (c.rol === 'tv') {
    const oud = tv;
    tv = c;
    if (oud) {
      naar(oud, { t: 'anderetv' });
      setTimeout(oud.weggooien, 200);
    }
    tels.forEach((t) => {
      naar(tv, { t: 'op', van: t.id });
      naar(t, { t: 'tv' });
    });
  } else {
    const oud = tels.get(c.id);
    tels.set(c.id, c);
    if (oud) oud.weggooien();
    naar(tv, { t: 'op', van: c.id });
    naar(c, { t: tv ? 'tv' : 'geentv' });
  }
});
setInterval(() => {
  const nu = Date.now();
  [tv, ...tels.values()].forEach((c) => {
    if (!c) return;
    if (nu - c.leeft > 11000) c.weggooien();
    else c.sok.write(raam('', 9));
  });
}, 4000);

/* ---------- tv-venster openen: eigen venster, vol scherm, geluid mag meteen ---------- */
const open = () => {
  if (STIL) return;
  const x = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]
      .filter(Boolean)
      .flatMap((b) => [b + '/Google/Chrome/Application/chrome.exe', b + '/Microsoft/Edge/Application/msedge.exe'])
      .find((f) => fs.existsSync(f)),
    u = 'http://localhost:' + POORT;
  if (x)
    spawn(
      x,
      [
        '--app=' + u,
        '--start-fullscreen',
        '--autoplay-policy=no-user-gesture-required',
        '--no-first-run',
        '--no-default-browser-check',
        '--user-data-dir=' + path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'PoenOfPechSpel'),
      ],
      { detached: true, stdio: 'ignore' },
    ).unref();
  else console.log('\n  Open zelf in je browser: ' + u);
};
srv.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.log('\n  Poen of Pech draait al. Ik open het venster opnieuw.');
    open();
    setTimeout(() => process.exit(0), 1500);
  } else {
    console.error(e.message);
    process.exit(1);
  }
});
srv.listen(POORT, '0.0.0.0', () => {
  const a = adressen();
  console.log(
    '\n  POEN OF PECH DRAAIT\n\n  Laat dit venster open zolang jullie spelen.\n\n  Telefoons: ' +
      (a.length
        ? a.map((q) => `http://${q.ip}:${POORT}/t  (${q.naam})`).join('\n             ')
        : 'geen netwerk gevonden, zet de wifi aan') +
      '\n\n  Stoppen: sluit dit venster.\n',
  );
  open();
});
