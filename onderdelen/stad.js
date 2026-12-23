/* Het stadje: speelbord, huizen, reuzenrad, molen, theater */
(function () {
  'use strict';
  const T = THREE,
    P = window.P,
    { mesh, mat, lak, goud, G, Bouw, C } = P;

  /* ---------- vakjes ---------- */
  P.VAK = {
    start: { naam: 'Start', kleur: '#18a07c' },
    poen: { naam: 'Poen', kleur: '#ffb52e' },
    klus: { naam: 'Klusje', kleur: '#ff7a3d' },
    rat: { naam: 'Rinus', kleur: '#7a6a86' },
    borrel: { naam: 'Rondje van de zaak', kleur: '#ee5f8c' },
    pech: { naam: 'Pech', kleur: '#3b6fc0' },
    kluis: { naam: 'Kluis', kleur: '#1f9b98' },
    gok: { naam: 'Kop of munt', kleur: '#c9302f' },
    jat: { naam: 'Jatten', kleur: '#46375a' },
    pijl: { naam: 'Vuurpijl', kleur: '#e8304f' },
  };
  P.BORD = [
    'start',
    'poen',
    'klus',
    'rat',
    'borrel',
    'pech',
    'kluis',
    'gok',
    'jat',
    'klus',
    'poen',
    'rat',
    'pijl',
    'kluis',
    'pech',
    'borrel',
    'gok',
    'klus',
    'jat',
    'poen',
  ];
  const OUTL = 'rgba(40,10,30,.9)';
  P.ikoon = (c, s, w) => {
    /* tekent in een vierkant van w bij w */
    const u = w / 100;
    c.save();
    c.scale(u, u);
    c.lineWidth = 5;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = OUTL;
    const vorm = (k, f, lijn = true) => {
        c.beginPath();
        f();
        c.fillStyle = k;
        c.fill();
        if (lijn) c.stroke();
      },
      cir = (x, y, a, b) => c.ellipse(x, y, a, b || a, 0, 0, 7),
      tk = (t, x, y, m, k) => {
        c.font = `400 ${m}px Bagel, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = k;
        c.fillText(t, x, y);
      };
    if (s === 'poen') {
      [
        [36, 66],
        [62, 58],
        [46, 38],
      ].forEach(([x, y], i) => {
        vorm('#ffd34d', () => cir(x, y, 24));
        vorm('#ffe693', () => cir(x, y, 15), false);
        tk('P', x, y + 2, 24, '#a85a10');
      });
    } else if (s === 'klus') {
      c.save();
      c.translate(50, 50);
      c.rotate(0.6);
      vorm('#d99a5b', () => c.roundRect(-6, -18, 12, 60, 5));
      vorm('#cfd8e4', () => {
        c.moveTo(-26, -34);
        c.lineTo(20, -34);
        c.quadraticCurveTo(32, -32, 32, -20);
        c.lineTo(14, -14);
        c.lineTo(-26, -14);
        c.closePath();
      });
      c.restore();
    } else if (s === 'rat') {
      vorm('#a79bb3', () => cir(26, 32, 17));
      vorm('#ff9fb0', () => cir(26, 32, 9), false);
      vorm('#a79bb3', () => cir(74, 32, 17));
      vorm('#ff9fb0', () => cir(74, 32, 9), false);
      vorm('#bdb2c8', () => {
        c.moveTo(50, 88);
        c.bezierCurveTo(20, 74, 18, 34, 50, 32);
        c.bezierCurveTo(82, 34, 80, 74, 50, 88);
      });
      c.fillStyle = '#2a1622';
      c.beginPath();
      c.roundRect(25, 45, 50, 15, 7);
      c.fill();
      c.fillStyle = '#fff';
      [40, 60].forEach((x) => {
        c.beginPath();
        cir(x, 52, 5.5);
        c.fill();
      });
      c.fillStyle = '#ff6f8c';
      c.beginPath();
      cir(50, 80, 6.5, 5);
      c.fill();
    } else if (s === 'borrel') {
      [
        [34, -0.22],
        [66, 0.22],
      ].forEach(([x, h]) => {
        c.save();
        c.translate(x, 50);
        c.rotate(h);
        vorm('#fff', () => {
          c.moveTo(-13, -36);
          c.lineTo(13, -36);
          c.lineTo(9, 6);
          c.quadraticCurveTo(0, 14, -9, 6);
          c.closePath();
        });
        vorm(
          '#ffd34d',
          () => {
            c.moveTo(-11, -22);
            c.lineTo(11, -22);
            c.lineTo(8, 5);
            c.quadraticCurveTo(0, 11, -8, 5);
            c.closePath();
          },
          false,
        );
        c.beginPath();
        c.moveTo(0, 12);
        c.lineTo(0, 34);
        c.moveTo(-10, 36);
        c.lineTo(10, 36);
        c.stroke();
        c.restore();
      });
      vorm('#ffe693', () => {
        for (let i = 0; i < 10; i++) {
          const a = i * 0.628,
            r = i % 2 ? 5 : 13;
          c[i ? 'lineTo' : 'moveTo'](50 + Math.sin(a) * r, 13 - Math.cos(a) * r);
        }
        c.closePath();
      });
    } else if (s === 'pech') {
      vorm('#dfe9f5', () => {
        c.moveTo(24, 58);
        c.bezierCurveTo(4, 56, 8, 32, 27, 34);
        c.bezierCurveTo(30, 12, 62, 10, 68, 30);
        c.bezierCurveTo(92, 26, 98, 56, 76, 58);
        c.closePath();
      });
      vorm('#ffd34d', () => {
        c.moveTo(54, 50);
        c.lineTo(38, 72);
        c.lineTo(50, 72);
        c.lineTo(42, 94);
        c.lineTo(66, 66);
        c.lineTo(54, 66);
        c.lineTo(62, 50);
        c.closePath();
      });
    } else if (s === 'kluis') {
      vorm('#cfd8e4', () => c.roundRect(12, 14, 76, 68, 10));
      vorm('#8fa3b8', () => c.roundRect(21, 23, 58, 50, 6));
      vorm('#ffd34d', () => cir(50, 48, 16));
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + 0.5;
        c.moveTo(50, 48);
        c.lineTo(50 + Math.cos(a) * 22, 48 + Math.sin(a) * 22);
      }
      c.stroke();
      vorm('#fff', () => cir(50, 48, 5));
      vorm('#6b7c90', () => c.roundRect(20, 82, 14, 8, 2));
      vorm('#6b7c90', () => c.roundRect(66, 82, 14, 8, 2));
    } else if (s === 'gok') {
      vorm('#ffd34d', () => cir(50, 50, 37));
      c.lineWidth = 3;
      vorm('#ffe693', () => cir(50, 50, 28));
      tk('?', 50, 53, 46, '#a85a10');
    } else if (s === 'jat') {
      vorm('#e3bd86', () => {
        c.moveTo(42, 34);
        c.bezierCurveTo(6, 56, 10, 92, 50, 90);
        c.bezierCurveTo(90, 92, 94, 56, 58, 34);
        c.closePath();
      });
      vorm('#e3bd86', () => {
        c.moveTo(42, 32);
        c.lineTo(32, 13);
        c.lineTo(50, 20);
        c.lineTo(68, 13);
        c.lineTo(58, 32);
        c.closePath();
      });
      vorm('#ee5f8c', () => c.roundRect(38, 28, 24, 8, 4));
      tk('P', 50, 64, 36, '#7a4a1c');
    } else if (s === 'pijl') {
      c.save();
      c.translate(50, 48);
      c.rotate(0.55);
      vorm('#ffb52e', () => {
        c.moveTo(-9, 30);
        c.lineTo(0, 54);
        c.lineTo(9, 30);
        c.closePath();
      });
      vorm('#fff3e2', () => {
        c.moveTo(-15, 30);
        c.lineTo(-15, -14);
        c.quadraticCurveTo(-12, -36, 0, -44);
        c.quadraticCurveTo(12, -36, 15, -14);
        c.lineTo(15, 30);
        c.closePath();
      });
      vorm('#e8304f', () => {
        c.moveTo(-14.6, -16);
        c.quadraticCurveTo(-12, -36, 0, -44);
        c.quadraticCurveTo(12, -36, 14.6, -16);
        c.closePath();
      });
      vorm('#8fd0ff', () => cir(0, 0, 8));
      c.restore();
    } else if (s === 'start') {
      vorm('#fff3e2', () => c.roundRect(24, 10, 8, 82, 4));
      vorm('#fff', () => c.rect(32, 16, 50, 36));
      c.fillStyle = '#24101a';
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) if ((i + j) % 2) c.fillRect(32 + i * 12.5, 16 + j * 12, 12.5, 12);
      c.strokeRect(32, 16, 50, 36);
    }
    c.restore();
  };
  P.ikoonUrl = (() => {
    const h = {};
    return (s) => {
      if (h[s]) return h[s];
      const c = document.createElement('canvas');
      c.width = c.height = 200;
      P.ikoon(c.getContext('2d'), s, 200);
      return (h[s] = c.toDataURL());
    };
  })();

  P.maakStad = () => {
    const g = new T.Group(),
      S = (P.stad = { groep: g }),
      sneeuw = '#fbf7ff',
      vol = new Bouw(),
      glans = new Bouw(),
      lamp = new Bouw();
    const LW = new T.Color(1.9, 1.25, 0.62),
      LK = ['#ff5a6e', '#ffd04f', '#4fd0a0', '#6cc0ff', '#ff9ad0'].map((k) => C(k).multiplyScalar(1.7));

    /* ---------- lucht ---------- */
    const lucht = P.doek(2048, 1024, (c, w, h) => {
      const l = c.createLinearGradient(0, 0, 0, h * 0.56);
      [
        [0, '#33538f'],
        [0.4, '#5f74ae'],
        [0.66, '#b583b0'],
        [0.84, '#f59c94'],
        [1, '#ffc79a'],
      ].forEach((q) => l.addColorStop(...q));
      c.fillStyle = l;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 340; i++) {
        c.globalAlpha = P.rnd(0.25, 0.95);
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(P.rnd(w), P.rnd(h * 0.34), P.rnd(0.6, 1.9), 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      const wolk = (x, y, s, k) => {
        c.fillStyle = k;
        for (let i = 0; i < 9; i++) {
          c.beginPath();
          c.ellipse(
            x + (i - 4) * 34 * s,
            y + Math.sin(i * 1.9) * 8 * s,
            44 * s,
            (18 + Math.sin(i * 0.8 + 0.4) * 13) * s,
            0,
            0,
            7,
          );
          c.fill();
        }
      };
      for (let i = 0; i < 16; i++)
        wolk(
          (i * 353) % w,
          h * (0.3 + ((i * 7) % 10) * 0.014),
          0.7 + (i % 4) * 0.28,
          i % 2 ? 'rgba(255,214,206,.34)' : 'rgba(255,176,170,.3)',
        );
      [
        ['#c98aa8', 0.475, 34],
        ['#a5709e', 0.492, 46],
        ['#7f5a91', 0.512, 58],
      ].forEach(([k, y, m], q) => {
        let x = 0,
          i = q * 7;
        while (x < w) {
          const b = 26 + ((i * 37) % 40),
            hh = 14 + ((i * 53) % m),
            t = h * y - hh;
          c.fillStyle = k;
          c.beginPath();
          c.moveTo(x, h * 0.62);
          c.lineTo(x, t);
          if (i % 3 === 0) c.lineTo(x + b / 2, t - 18);
          else if (i % 3 === 1) {
            c.lineTo(x + b * 0.3, t);
            c.lineTo(x + b * 0.3, t - 9);
            c.lineTo(x + b * 0.7, t - 9);
            c.lineTo(x + b * 0.7, t);
          }
          if (i % 17 === 5) {
            c.lineTo(x + b * 0.4, t - 20);
            c.lineTo(x + b * 0.5, t - 74);
            c.lineTo(x + b * 0.6, t - 20);
          }
          c.lineTo(x + b, t);
          c.lineTo(x + b, h * 0.62);
          c.fill();
          c.fillStyle = 'rgba(255,220,140,.8)';
          for (let r = 0; r < hh / 12; r++)
            for (let e = 6; e < b - 6; e += 9)
              if ((i * 7 + r * 5 + e * 3) % 5 < 2) c.fillRect(x + e, t + 8 + r * 12, 3.6, 5);
          x += b;
          i++;
        }
      });
    });
    const koepel = new T.Mesh(
      new T.SphereGeometry(110, 48, 32),
      new T.MeshBasicMaterial({ map: lucht, side: T.BackSide, fog: false }),
    );
    koepel.rotation.y = 1.1;
    koepel.position.y = -6;
    g.add(koepel);

    /* ---------- tafel en draaiend plateau ---------- */
    const kleed = P.doek(1024, 1024, (c, w) => {
      const l = c.createRadialGradient(512, 512, 90, 512, 512, 512);
      [
        [0, '#1c7f78'],
        [0.32, '#279087'],
        [0.62, '#7f9a98'],
        [1, '#d39aa0'],
      ].forEach((q) => l.addColorStop(...q));
      c.fillStyle = l;
      c.fillRect(0, 0, w, w);
      c.strokeStyle = 'rgba(255,255,255,.055)';
      c.lineWidth = 3;
      for (let i = -20; i < 40; i++) {
        c.beginPath();
        c.moveTo(i * 40, 0);
        c.lineTo(i * 40 + 1024, 1024);
        c.moveTo(i * 40 + 1024, 0);
        c.lineTo(i * 40, 1024);
        c.stroke();
      }
    });
    const tafel = mesh(
      new T.CircleGeometry(105, 64),
      new T.MeshStandardMaterial({ map: kleed, roughness: 0.95, envMapIntensity: 0.15 }),
      0,
      -1.72,
      0,
      g,
    );
    tafel.rotation.x = -1.5708;
    tafel.castShadow = false;
    const hout = lak('#b8254a'),
      gd = goud();
    mesh(new T.CylinderGeometry(11, 11.5, 1.1, 96), hout, 0, -1.05, 0, g);
    mesh(new T.CylinderGeometry(11.7, 11.9, 0.22, 96), gd, 0, -1.6, 0, g);
    mesh(new T.TorusGeometry(11.02, 0.11, 12, 120), gd, 0, -0.5, 0, g).rotation.x = 1.5708;
    const top = mesh(
      G.draai(
        [
          [10.9, -0.55],
          [10.98, -0.4],
          [10.86, -0.17],
          [10.5, -0.03],
          [9.8, 0.02],
          [0, 0.02],
        ],
        96,
      ),
      mat('#efe9fb', { roughness: 0.9, envMapIntensity: 0.35 }),
      0,
      0,
      0,
      g,
    );
    top.castShadow = false;
    const randl = [];
    for (let i = 0; i < 72; i++) randl.push((i / 72) * 6.2832);
    const rl = new T.InstancedMesh(G.bol(12), new T.MeshBasicMaterial(), 72),
      hp = new T.Object3D();
    randl.forEach((a, i) => {
      hp.position.set(Math.sin(a) * 11.28, -1.02, Math.cos(a) * 11.28);
      hp.scale.setScalar(0.13);
      hp.updateMatrix();
      rl.setMatrixAt(i, hp.matrix);
      rl.setColorAt(i, LW);
    });
    g.add(rl);
    /* spullen op tafel */
    const glas = (x, z, s) => {
      const q = new T.Group();
      q.position.set(x, -1.72, z);
      q.scale.setScalar(s);
      const gm =
        P._glas ||
        (P._glas = new T.MeshPhysicalMaterial({
          color: '#fff',
          roughness: 0.04,
          transparent: true,
          opacity: 0.26,
          envMapIntensity: 1.6,
          side: T.DoubleSide,
          depthWrite: false,
        }));
      mesh(
        G.draai([
          [0, 0.1],
          [1, 0.1],
          [1, 0.16],
          [0.12, 0.3],
          [0.1, 2.2],
          [0.5, 2.7],
          [0.8, 3.8],
          [0.8, 6],
        ]),
        gm,
        0,
        0,
        0,
        q,
        false,
      ).renderOrder = 3;
      mesh(
        G.draai([
          [0, 2.35],
          [0.42, 2.72],
          [0.72, 3.8],
          [0.74, 5.1],
          [0, 5.1],
        ]),
        P.gloei('#ffc659', 0.95),
        0,
        0,
        0,
        q,
        false,
      );
      g.add(q);
    };
    glas(-16.5, -6, 1.1);
    glas(-19, -2, 1);
    glas(17.5, -7, 1.15);
    for (let i = 0; i < 9; i++) {
      const a = [2.4, 2.75, -2.5, -2.2, 1.1, -1.05, 2.1, -0.62, 0.72][i],
        r = [16, 18, 17, 20, 16, 17, 21, 15.5, 15.8][i],
        n = 2 + (i % 4);
      for (let k = 0; k < n; k++)
        glans.voeg(
          G.cil(1, 1, 0.26, 32),
          k % 2 ? '#ffc24a' : '#ffd36e',
          Math.sin(a) * r + Math.sin(k * 3) * 0.1,
          -1.58 + k * 0.27,
          Math.cos(a) * r + Math.cos(k * 5) * 0.1,
        );
    }

    /* ---------- pad met vakjes ---------- */
    const N = P.BORD.length,
      vakken = (S.vakken = []);
    const punt = (i) => {
      const a = (i / N) * 6.2832 + 0.0,
        rx = 8.1 + Math.sin(a * 3 + 0.5) * 0.28,
        rz = 6.75 + Math.cos(a * 2) * 0.22;
      return [Math.sin(a) * -rx, Math.cos(a) * rz + 0.75];
    };
    for (let i = 0; i < 160; i++) {
      const [x, z] = punt((i / 160) * N);
      vol.voeg(G.cil(0.55, 0.6, 0.05, 18), '#e6cdb8', x, 0.035, z);
    }
    P.BORD.forEach((s, i) => {
      const [x, z] = punt(i),
        q = new T.Group();
      q.position.set(x, 0.06, z);
      const gr = s === 'start' || s === 'kluis' ? 1.1 : 1;
      mesh(G.cil(0.8 * gr, 0.86 * gr, 0.16, 44), lak('#fff6ea'), 0, 0.08, 0, q);
      mesh(G.ring(0.77 * gr, 0.045), gd, 0, 0.165, 0, q).rotation.x = 1.5708;
      const tx = P.doek(256, 256, (c, w) => {
        const k = C(P.VAK[s].kleur),
          l = c.createRadialGradient(128, 100, 10, 128, 128, 128);
        l.addColorStop(0, '#' + k.clone().lerp(C('#fff'), 0.22).getHexString());
        l.addColorStop(1, P.VAK[s].kleur);
        c.fillStyle = l;
        c.fillRect(0, 0, w, w);
        c.strokeStyle = 'rgba(255,255,255,.5)';
        c.lineWidth = 5;
        c.setLineDash([12, 10]);
        c.beginPath();
        c.arc(128, 128, 108, 0, 7);
        c.stroke();
        c.setLineDash([]);
        c.save();
        c.translate(45, 45);
        P.ikoon(c, s, 166);
        c.restore();
      });
      const v = mesh(
        G.schijf(0.75 * gr, 48),
        new T.MeshStandardMaterial({ map: tx, roughness: 0.45, envMapIntensity: 0.35 }),
        0,
        0.168,
        0,
        q,
      );
      v.rotation.x = -1.5708;
      v.castShadow = false;
      g.add(q);
      vakken.push({ soort: s, x, z, y: 0.23, q, i });
    });
    P.loop((dt, t) => {
      if (!g.visible) return;
      vakken.forEach((v) => {
        v.q.position.y = P.lerp(v.q.position.y, v.in ? 0.0 : 0.06, 1 - Math.pow(0.001, dt));
      });
    });

    /* ---------- grachtenpand ---------- */
    const gevel = {};
    const maakGevel = (soort, w, h) => {
      const k = soort + w.toFixed(2) + h.toFixed(2);
      if (gevel[k]) return gevel[k];
      const s = new T.Shape(),
        b = w / 2;
      s.moveTo(-b, 0);
      s.lineTo(-b, h);
      if (soort === 'trap') {
        const n = 3,
          dx = b / (n + 0.8),
          dy = 0.19;
        for (let i = 0; i < n; i++) {
          s.lineTo(-b + dx * i, h + dy * (i + 1));
          s.lineTo(-b + dx * (i + 1), h + dy * (i + 1));
        }
        s.lineTo(-b + dx * n, h + dy * 4);
        s.lineTo(b - dx * n, h + dy * 4);
        for (let i = n; i > 0; i--) {
          s.lineTo(b - dx * i, h + dy * i);
          s.lineTo(b - dx * (i - 1), h + dy * i);
        }
      } else if (soort === 'klok') {
        s.lineTo(-b, h + 0.1);
        s.bezierCurveTo(-b * 0.5, h + 0.12, -b * 0.62, h + 0.55, -b * 0.42, h + 0.62);
        s.bezierCurveTo(-b * 0.35, h + 0.86, b * 0.35, h + 0.86, b * 0.42, h + 0.62);
        s.bezierCurveTo(b * 0.62, h + 0.55, b * 0.5, h + 0.12, b, h + 0.1);
      } else if (soort === 'hals') {
        s.lineTo(-b, h + 0.08);
        s.quadraticCurveTo(-b * 0.5, h + 0.1, -b * 0.48, h + 0.5);
        s.lineTo(-b * 0.55, h + 0.52);
        s.lineTo(0, h + 0.82);
        s.lineTo(b * 0.55, h + 0.52);
        s.lineTo(b * 0.48, h + 0.5);
        s.quadraticCurveTo(b * 0.5, h + 0.1, b, h + 0.08);
      } else {
        s.lineTo(-b - 0.05, h);
        s.lineTo(-b - 0.05, h + 0.15);
        s.lineTo(b + 0.05, h + 0.15);
        s.lineTo(b + 0.05, h);
      }
      s.lineTo(b, h);
      s.lineTo(b, 0);
      s.closePath();
      return (gevel[k] = new T.ExtrudeGeometry(s, {
        depth: 0.12,
        bevelEnabled: true,
        bevelSize: 0.015,
        bevelThickness: 0.015,
        bevelSegments: 1,
        curveSegments: 6,
      }));
    };
    const dak = (() => {
        const s = new T.Shape();
        s.moveTo(-0.5, 0);
        s.lineTo(0, 1);
        s.lineTo(0.5, 0);
        s.closePath();
        const q = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
        q.translate(0, 0, -1);
        return q;
      })(),
      D = G.doos();
    let hn = 0;
    const huis = (x, z, ry, w, h, kl, soort, s = 1) => {
      hn++;
      const zet = (b) => b.zet(x, 0, z, ry, s);
      zet(vol);
      zet(lamp);
      zet(glans);
      const k = C(kl),
        donker = k.clone().multiplyScalar(0.72),
        wt = '#fff4e6';
      vol.voeg(D, donker, 0, h / 2, -0.6, w * 0.96, h, 1.1);
      vol.voeg(maakGevel(soort, w, h), k, 0, 0, -0.08);
      if (soort !== 'lijst') {
        vol.voeg(dak, sneeuw, 0, h, -0.05, w * 0.98, 0.66, 1.1);
      } else vol.voeg(D, sneeuw, 0, h + 0.06, -0.55, w, 0.12, 1.15);
      const th = soort === 'trap' ? 0.77 : soort === 'klok' ? 0.8 : soort === 'hals' ? 0.8 : 0.16;
      vol.voeg(D, sneeuw, 0, h + th + 0.03, -0.02, soort === 'lijst' ? w + 0.14 : w * 0.24, 0.075, 0.2);
      if (soort === 'trap')
        for (const m of [-1, 1])
          for (let i = 0; i < 3; i++)
            vol.voeg(
              D,
              sneeuw,
              m * (w / 2 - (i + 0.5) * (w / 2 / 3.8)),
              h + 0.19 * (i + 1) + 0.025,
              -0.02,
              w / 2 / 3.8,
              0.05,
              0.17,
            );
      vol.voeg(D, wt, 0, 0.16, 0.05, w * 1.02, 0.06, 0.08);
      const rijen = Math.floor((h - 0.75) / 0.56),
        kol = w > 1.05 ? 3 : 2;
      for (let r = 0; r < rijen; r++)
        for (let c = 0; c < kol; c++) {
          const wx = (c - (kol - 1) / 2) * ((w * 0.82) / kol),
            wy = 1.02 + r * 0.56,
            aan = (hn * 7 + r * 3 + c * 5) % 7 > 1;
          vol.voeg(D, wt, wx, wy, 0.055, 0.24, 0.38, 0.03);
          (aan ? lamp : glans).voeg(D, aan ? LW : '#6fa0c8', wx, wy, 0.075, 0.18, 0.31, 0.015);
          vol.voeg(D, wt, wx, wy + 0.02, 0.09, 0.02, 0.31, 0.012);
          vol.voeg(D, wt, wx, wy + 0.05, 0.09, 0.18, 0.02, 0.012);
          vol.voeg(D, sneeuw, wx, wy - 0.2, 0.09, 0.27, 0.035, 0.08);
        }
      if (soort !== 'lijst') {
        vol.voeg(D, wt, 0, h + 0.28, 0.05, 0.16, 0.26, 0.03);
        lamp.voeg(D, LW, 0, h + 0.28, 0.07, 0.11, 0.2, 0.015);
      }
      const dk = ['#1e6e63', '#a81c3a', '#22456f', '#7a3b1e'][hn % 4];
      vol.voeg(D, wt, -w * 0.22, 0.36, 0.05, 0.34, 0.62, 0.04);
      glans.voeg(D, dk, -w * 0.22, 0.33, 0.08, 0.26, 0.54, 0.03);
      lamp.voeg(D, LW, -w * 0.22, 0.64, 0.085, 0.22, 0.07, 0.02);
      vol.voeg(D, '#cbb9c4', -w * 0.22, 0.04, 0.2, 0.4, 0.08, 0.24);
      vol.voeg(D, wt, w * 0.22, 0.46, 0.055, w * 0.36, 0.42, 0.03);
      lamp.voeg(D, LW, w * 0.22, 0.46, 0.075, w * 0.31, 0.35, 0.015);
      const lui = C(['#ff6b7f', '#ffcf66', '#5cc7a8', '#7fb8ff'][hn % 4]);
      for (let i = 0; i < 4; i++)
        vol.voeg(D, i % 2 ? wt : lui, w * 0.22 + (i - 1.5) * w * 0.1, 0.74, 0.16, w * 0.1, 0.03, 0.26, 0.5);
      vol.voeg(D, donker, w * 0.3, h + 0.35, -0.6, 0.16, 0.7, 0.16);
      vol.voeg(D, sneeuw, w * 0.3, h + 0.72, -0.6, 0.2, 0.06, 0.2);
    };
    const pal = [
        '#e8697a',
        '#f2b04c',
        '#5aa6a0',
        '#d9583f',
        '#7c93cf',
        '#f0c9a4',
        '#c74d72',
        '#6fb58c',
        '#e98a56',
        '#a86fa0',
        '#4f8fb8',
      ],
      srt = ['trap', 'klok', 'hals', 'lijst', 'trap', 'klok', 'trap', 'hals'];
    for (let i = 0; i < 13; i++) {
      const a = -1.36 + i * 0.227,
        r = 9.75,
        w = [1.15, 0.95, 1.25, 1][i % 4];
      huis(
        Math.sin(a) * r * 1.0,
        -Math.cos(a) * r + 0.3,
        -a,
        w * 1.14,
        1.75 + ((i * 5) % 7) * 0.16,
        pal[i % pal.length],
        srt[i % srt.length],
        1.02,
      );
    }
    huis(-4.5, -1.2, 0.5, 1.1, 1.5, '#f0c04c', 'trap', 0.92);
    huis(-5.4, 0.55, 0.8, 1, 1.25, '#5aa6a0', 'klok', 0.88);
    P.sharpclicksKantoor(g, 5.05, 0.75, -0.42);
    huis(5.6, 2.5, -0.95, 1, 1.15, '#7c93cf', 'trap', 0.82);

    /* ---------- theater van Ollie ---------- */
    const th = new T.Group();
    th.position.set(0, 0, -2.3);
    g.add(th);
    const tvol = new Bouw(),
      tlamp = new Bouw();
    const cr = '#fff0dc',
      rd = '#c21c54';
    tvol.voeg(D, rd, 0, 1.15, -0.6, 3.7, 2.3, 2);
    tvol.voeg(D, cr, 0, 2.32, -0.55, 3.95, 0.16, 2.25);
    tvol.voeg(D, sneeuw, 0, 2.43, -0.55, 3.9, 0.08, 2.2);
    for (const x of [-1.6, -0.82, 0.82, 1.6]) {
      tvol.voeg(G.cil(0.12, 0.14, 1.9, 20), cr, x, 1.1, 0.62);
      tvol.voeg(D, cr, x, 2.1, 0.62, 0.36, 0.14, 0.36);
      tvol.voeg(D, cr, x, 0.1, 0.62, 0.38, 0.16, 0.38);
    }
    tvol.voeg(D, '#e6cdb8', 0, 0.05, 0.75, 4, 0.1, 1);
    tvol.voeg(D, '#d8bca8', 0, 0.02, 1.35, 2.2, 0.06, 0.4);
    tvol.voeg(D, '#d8234f', 0, 0.085, 1.1, 1.1, 0.03, 1.6);
    for (const x of [-0.38, 0, 0.38]) {
      tvol.voeg(D, '#8a1640', x, 0.72, 0.42, 0.34, 1.2, 0.05);
      tlamp.voeg(D, LW, x, 0.82, 0.45, 0.25, 0.85, 0.03);
      tvol.voeg(D, '#8a1640', x, 0.82, 0.47, 0.03, 0.85, 0.02);
    }
    for (const x of [-1.22, 1.22]) {
      tvol.voeg(D, cr, x, 1.1, 0.42, 0.5, 0.9, 0.05);
      tlamp.voeg(D, new T.Color(1.6, 0.9, 0.9), x, 1.1, 0.45, 0.42, 0.82, 0.03);
    }
    const dome = G.draai(
      [
        [1.25, 0],
        [1.25, 0.25],
        [1.18, 0.3],
        [1.1, 0.7],
        [0.8, 1.12],
        [0.35, 1.36],
        [0, 1.4],
      ],
      40,
    );
    tvol.voeg(dome, '#3aa58c', 0, 2.45, -0.55);
    for (let i = 0; i < 10; i++) {
      const a = i * 0.6283;
      tvol.voeg(G.bol(12), cr, Math.sin(a) * 1.2, 2.72, -0.55 + Math.cos(a) * 1.2, 0.1);
      tlamp.voeg(G.bol(10), LW, Math.sin(a) * 1.27, 2.58, -0.55 + Math.cos(a) * 1.27, 0.055);
    }
    S.kop = P.oliebol(0.55, th, 0, 4.3, -0.55);
    tvol.voeg(G.cil(0.16, 0.3, 0.2), '#ffc24a', 0, 3.86, -0.55);
    /* lichtbak */
    const bk = P.doek(1024, 300, (c, w, h) => {
      const l = c.createLinearGradient(0, 0, 0, h);
      l.addColorStop(0, '#fffbe9');
      l.addColorStop(1, '#ffe3ae');
      c.fillStyle = l;
      c.fillRect(0, 0, w, h);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '150px Bagel, sans-serif';
      c.fillStyle = '#b8123f';
      c.fillText('Poen of Pech', w / 2, h / 2 + 10);
    });
    mesh(G.rond(3.3, 1.02, 0.34, 0.12), gd, 0, 1.95, 1.02, th);
    mesh(
      G.vlak(3, 0.82),
      new T.MeshBasicMaterial({ map: bk, color: new T.Color(1.12, 1.08, 1) }),
      0,
      1.95,
      1.2,
      th,
      false,
    );
    const bl = [];
    for (let i = 0; i < 17; i++) for (const m of [-1, 1]) bl.push([-1.56 + i * 0.195, 1.95 + m * 0.46]);
    for (let i = 0; i < 4; i++) for (const m of [-1, 1]) bl.push([m * 1.57, 1.95 - 0.28 + i * 0.19]);
    const bi = new T.InstancedMesh(G.bol(10), new T.MeshBasicMaterial(), bl.length);
    bl.forEach(([x, y], i) => {
      hp.position.set(x, y, 1.21);
      hp.scale.setScalar(0.045);
      hp.updateMatrix();
      bi.setMatrixAt(i, hp.matrix);
      bi.setColorAt(i, LW);
    });
    th.add(bi);
    tvol.klaar(P.kleurmat({ roughness: 0.72 }), th);
    tlamp.klaar(P.lichtmat(), th, false).receiveShadow = false;

    /* ---------- reuzenrad ---------- */
    const rad = new T.Group();
    rad.position.set(4.6, 0, -3.5);
    rad.rotation.y = -0.42;
    g.add(rad);
    const wiel = new T.Group();
    wiel.position.y = 3.05;
    rad.add(wiel);
    const rb = new Bouw(),
      rlamp = new Bouw();
    for (const z of [-0.3, 0.3]) {
      rb.voeg(G.ring(2.25, 0.05, 64), '#fff4e6', 0, 0, z);
      rb.voeg(G.ring(1.5, 0.028, 56), '#ff9ab0', 0, 0, z);
      for (let i = 0; i < 10; i++) {
        const a = i * 0.6283;
        rb.voeg(D, '#fff4e6', Math.cos(a) * 1.12, Math.sin(a) * 1.12, z, 2.24, 0.045, 0.045, 0, 0, a);
      }
    }
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * 6.283;
      for (const z of [-0.36, 0.36]) rlamp.voeg(G.bol(8), LK[i % 5], Math.cos(a) * 2.25, Math.sin(a) * 2.25, z, 0.055);
    }
    rb.voeg(G.cil(0.2, 0.2, 0.9), '#ffc24a', 0, 0, 0, 1, 1, 1, 1.571);
    rb.klaar(P.kleurmat({ roughness: 0.35 }), wiel);
    rlamp.klaar(P.lichtmat(), wiel, false);
    for (const m of [-1, 1])
      for (const z of [-0.5, 0.5]) {
        const b = mesh(D, lak('#e8304f'), m * 0.62, 1.5, z, rad);
        b.scale.set(0.13, 3.25, 0.1);
        b.rotation.z = m * 0.4;
      }
    const bakjes = [];
    for (let i = 0; i < 10; i++) {
      const b = new T.Group(),
        k = ['#e8304f', '#ffc24a', '#2fa58c', '#4b9ae0', '#ff8fb0'][i % 5];
      mesh(
        G.draai(
          [
            [0, -0.52],
            [0.2, -0.5],
            [0.27, -0.3],
            [0.27, -0.26],
            [0.24, -0.26],
          ],
          20,
        ),
        lak(k),
        0,
        0,
        0,
        b,
      );
      mesh(G.kegel(0.3, 0.16, 20), lak('#fff4e6'), 0, 0.03, 0, b);
      mesh(G.cil(0.015, 0.015, 0.32, 6), lak('#fff4e6'), 0.2, -0.15, 0, b);
      mesh(G.cil(0.015, 0.015, 0.32, 6), lak('#fff4e6'), -0.2, -0.15, 0, b);
      if (i % 3 !== 1) P.oliebol(0.13, b, 0, -0.2, 0);
      rad.add(b);
      bakjes.push(b);
    }

    /* ---------- molen ---------- */
    const mo = new T.Group();
    mo.position.set(-5.2, 0, -4.4);
    mo.rotation.y = 0.5;
    g.add(mo);
    mesh(
      G.draai(
        [
          [1.02, 0],
          [0.95, 0.1],
          [0.62, 2.2],
          [0.58, 2.3],
          [0, 2.3],
        ],
        8,
      ),
      mat('#f6e4cf'),
      0,
      0,
      0,
      mo,
    );
    mesh(
      G.draai(
        [
          [1.25, 0],
          [1.25, 0.09],
          [0, 0.09],
        ],
        24,
      ),
      mat('#8a5a3c'),
      0,
      0.85,
      0,
      mo,
    );
    mesh(
      G.draai(
        [
          [0.66, 0],
          [0.62, 0.3],
          [0.3, 0.66],
          [0, 0.74],
        ],
        24,
      ),
      mat('#1f7f70'),
      0,
      2.3,
      0,
      mo,
    );
    mesh(G.bol(), mat(sneeuw, { roughness: 0.9 }), 0, 2.74, 0, mo).scale.set(0.48, 0.33, 0.48);
    for (let i = 0; i < 3; i++)
      mesh(D, P.gloei('#ffc070', 1.5), 0, [0.5, 1.35, 1.9][i], [0.88, 0.72, 0.62][i], mo, false).scale.set(
        0.2,
        0.26,
        0.05,
      );
    const wk = new T.Group();
    wk.position.set(0, 2.55, 0.82);
    mo.add(wk);
    const wb = new Bouw();
    for (let i = 0; i < 4; i++) {
      const a = i * 1.5708,
        co = Math.cos(a),
        si = Math.sin(a),
        pl = (x, y) => [x * co - y * si, x * si + y * co];
      let [x, y] = pl(0, 1.15);
      wb.voeg(D, '#7a3b1e', x, y, 0, 0.07, 2.2, 0.06, 0, 0, a);
      for (let j = 0; j < 7; j++) {
        [x, y] = pl(0.2, 0.55 + j * 0.26);
        wb.voeg(D, '#fff4e6', x, y, 0, 0.4, 0.03, 0.03, 0, 0, a);
      }
      [x, y] = pl(0.21, 1.32);
      wb.voeg(D, i % 2 ? '#fff4e6' : '#e8304f', x, y, -0.02, 0.38, 1.66, 0.015, 0, 0, a);
    }
    wb.voeg(G.bol(16), '#ffc24a', 0, 0, 0.04, 0.13);
    wb.klaar(P.kleurmat(), wk);
    mesh(G.cil(0.06, 0.06, 0.5), mat('#7a3b1e'), 0, 2.55, 0.55, mo).rotation.x = 1.571;

    /* ---------- ijsbaan ---------- */
    const ijs = mesh(
      new T.CircleGeometry(1, 64),
      new T.MeshPhysicalMaterial({
        color: '#6fb9dc',
        roughness: 0.16,
        clearcoat: 0.8,
        clearcoatRoughness: 0.06,
        envMapIntensity: 0.45,
      }),
      0.1,
      0.05,
      2.75,
      g,
    );
    ijs.scale.set(2.9, 1.75, 1);
    ijs.rotation.x = -1.5708;
    ijs.castShadow = false;
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * 6.283;
      vol
        .zet()
        .voeg(
          G.bol(12),
          sneeuw,
          0.1 + Math.cos(a) * 2.95,
          0.04,
          2.75 + Math.sin(a) * 1.8,
          0.17 + (i % 3) * 0.035,
          0.1,
          0.17,
        );
    }
    const sch = [];
    for (let i = 0; i < 5; i++) {
      const q = P.oliebol(0.24, g, 0, 0.24, 0);
      const sj = mesh(
        G.ring(0.165, 0.045, 24),
        lak(['#e8304f', '#2b86dd', '#18a07c', '#ffc24a', '#ee5f8c'][i]),
        0,
        -0.42,
        0,
        q,
      );
      sj.scale.setScalar(4.2);
      sj.rotation.x = 1.571;
      sch.push({ q, a: i * 1.26, v: 0.5 + (i % 3) * 0.17, r: 0.5 + (i % 2) * 0.3 });
    }

    /* ---------- bomen, lantaarns, slingers, kraam ---------- */
    [vol, lamp, glans].forEach((b) => b.zet());
    const boom = (x, z, s) => {
      if (vakken.some((v) => Math.abs(x - v.x * 0.97) < 0.62 && z > v.z && z - v.z < 1.9)) return;
      vol.voeg(G.cil(0.09, 0.12, 0.3, 10), '#7a4a34', x, 0.15 * s, z, s);
      [
        [0.62, 0.72, 0.55],
        [0.5, 0.62, 0.95],
        [0.36, 0.56, 1.32],
      ].forEach(([a, h, y], i) => {
        vol.voeg(G.kegel(1, 1, 14), i % 2 ? '#1f8068' : '#24917a', x, y * s, z, a * s, h * s, a * s);
        vol.voeg(G.kegel(1, 1, 14), sneeuw, x, (y + 0.1) * s, z, a * 0.74 * s, h * 0.74 * s, a * 0.74 * s);
        for (let j = 0; j < 6; j++) {
          const h2 = j * 1.047 + i;
          lamp.voeg(
            G.bol(6),
            LK[(i + j) % 5],
            x + Math.sin(h2) * a * 0.86 * s,
            (y - h * 0.36) * s,
            z + Math.cos(h2) * a * 0.86 * s,
            0.05 * s,
          );
        }
      });
      lamp.voeg(G.bol(8), LW, x, 1.64 * s, z, 0.08 * s);
    };
    [
      [-9.6, 2.2, 1],
      [-9.7, 4, 0.8],
      [9.7, 2.6, 1.05],
      [9.6, 4.3, 0.85],
      [-2.9, -3.7, 1],
      [2.55, -3.9, 1.05],
      [-6.6, 2.3, 0.75],
      [6.2, 4.1, 0.6],
      [-3.4, 0.3, 0.65],
      [3.3, 0.2, 0.6],
      [-8, 7.2, 0.75],
      [8, 7.1, 0.8],
      [-9, -0.3, 0.75],
      [9.35, -0.4, 0.7],
      [6.7, -1.6, 0.8],
      [-6.9, -1.6, 0.8],
      [-5.9, 3.7, 0.5],
      [-9.2, 5.8, 0.55],
      [9.1, 5.9, 0.6],
    ].forEach((b) => boom(...b));
    const lan = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283 + 0.15,
        x = Math.sin(a) * 10.05,
        z = Math.cos(a) * 8.6 + 1.15;
      if (z < -2 || Math.hypot(x, z) > 10.6 || (z > 5 && Math.abs(x) < 6.5)) continue;
      lan.push([x, z]);
      vol.voeg(G.cil(0.035, 0.05, 1.7, 10), '#24504a', x, 0.85, z);
      vol.voeg(G.kegel(0.17, 0.14, 12), '#24504a', x, 2, z);
      lamp.voeg(G.bol(14), LW, x, 1.82, z, 0.13);
    }
    lan.sort((a, b) => Math.atan2(a[0], a[1]) - Math.atan2(b[0], b[1]));
    for (let i = 0; i + 1 < lan.length; i++) {
      const [a, b] = [lan[i], lan[i + 1]];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 7) continue;
      for (let j = 1; j < 14; j++) {
        const k = j / 14;
        lamp.voeg(
          G.bol(7),
          LK[j % 5],
          P.lerp(a[0], b[0], k),
          1.72 - Math.sin(k * 3.1416) * 0.45,
          P.lerp(a[1], b[1], k),
          0.05,
        );
      }
    }
    /* sneeuwpop en cadeaus */
    const pop = (x, z, s) => {
      vol.voeg(G.bol(18), '#ffffff', x, 0.3 * s, z, 0.36 * s);
      vol.voeg(G.bol(18), '#ffffff', x, 0.78 * s, z, 0.26 * s);
      vol.voeg(G.bol(18), '#ffffff', x, 1.14 * s, z, 0.19 * s);
      vol.voeg(G.kegel(0.04, 0.2, 8), '#ff7a2e', x, 1.14 * s, z + 0.24 * s, s, s, s, 1.571);
      for (const m of [-1, 1]) glans.voeg(G.bol(8), '#24101a', x + m * 0.07 * s, 1.2 * s, z + 0.165 * s, 0.028 * s);
      glans.voeg(G.ring(0.2, 0.05, 20), '#e8304f', x, 0.97 * s, z, s, s, s, 1.571);
      vol.voeg(G.kegel(0.17, 0.3, 14), '#2b86dd', x, 1.42 * s, z, s);
    };
    pop(-3.55, 3.9, 0.9);
    pop(3.7, 4.3, 0.75);
    [
      [-1.5, 5.1, '#e8304f', '#ffd34d'],
      [1.7, 5.2, '#2b86dd', '#fff'],
      [7.4, -0.4, '#18a07c', '#ffd34d'],
      [-7.3, 0.3, '#ee5f8c', '#fff'],
      [-5.6, 8.35, '#ffc24a', '#e8304f'],
      [-6.1, 7.9, '#2b86dd', '#fff'],
      [5.5, 8.5, '#e8304f', '#fff'],
      [6, 8.0, '#18a07c', '#ffd34d'],
      [-1.9, 9.4, '#18a07c', '#fff'],
      [2.3, 9.5, '#ee5f8c', '#ffd34d'],
    ].forEach(([x, z, k, l], i) => {
      const s = 0.34;
      glans.voeg(D, k, x, s / 2 + 0.02, z, s, s, s, 0, i);
      glans.voeg(D, l, x, s / 2 + 0.02, z, s * 1.03, s * 1.03, 0.07, 0, i);
      glans.voeg(D, l, x, s / 2 + 0.02, z, 0.07, s * 1.03, s * 1.03, 0, i);
    });
    /* zuurstokken langs de voorkant */
    const zst = (() => {
      const p = [];
      for (let i = 0; i <= 10; i++) p.push(new T.Vector3(0, i * 0.075, 0));
      for (let i = 1; i <= 8; i++) {
        const a = (i / 8) * 3.3;
        p.push(new T.Vector3(0.16 - Math.cos(a) * 0.16, 0.75 + Math.sin(a) * 0.16, 0));
      }
      return new T.CatmullRomCurve3(p);
    })();
    [
      [-3.9, 9.15],
      [-0.35, 9.75],
      [0.35, 9.75],
      [3.9, 9.15],
      [-7.3, 6.6],
      [7.3, 6.6],
    ].forEach(([x, z], q) => {
      const n = 14;
      for (let i = 0; i < n; i++) {
        const a = zst.getPoint(i / n),
          b = zst.getPoint((i + 1) / n),
          d = new T.Vector3().subVectors(b, a),
          m = q % 2 ? 1 : -1;
        glans.voeg(
          G.capsule(0.05, 0.02),
          i % 2 ? '#fff' : '#e8304f',
          x + ((a.x + b.x) / 2) * m,
          (a.y + b.y) / 2,
          z,
          1,
          1.1,
          1,
          0,
          0,
          -Math.atan2(d.x, d.y) * m,
        );
      }
    });
    /* oliebollenkraam */
    const kx = -2.9,
      kz = 1.0;
    [vol, lamp, glans].forEach((b) => b.zet(kx, 0, kz, 0.55, 0.95));
    vol.voeg(D, '#fff4e6', 0, 0.35, 0, 1.5, 0.7, 0.8);
    for (let i = 0; i < 6; i++)
      vol.voeg(D, i % 2 ? '#fff4e6' : '#e8304f', -0.625 + i * 0.25, 0.35, 0.41, 0.25, 0.68, 0.02);
    for (const x of [-0.7, 0.7]) vol.voeg(D, '#fff4e6', x, 0.9, 0.32, 0.06, 1.1, 0.06);
    for (let i = 0; i < 8; i++)
      vol.voeg(D, i % 2 ? '#fff4e6' : '#e8304f', -0.7 + i * 0.2, 1.52, 0.22, 0.2, 0.05, 1.1, 0.32);
    vol.voeg(D, '#f2a07c', 0, 0.9, -0.38, 1.5, 1, 0.05);
    lamp.voeg(D, LW, 0, 1.28, 0.1, 1.2, 0.04, 0.1);
    [vol, lamp, glans].forEach((b) => b.zet());
    for (let i = 0; i < 8; i++) {
      const a = 0.55,
        lx = -0.5 + i * 0.14,
        lz = 0.28;
      P.oliebol(
        0.085,
        g,
        kx + (Math.cos(a) * lx + Math.sin(a) * lz) * 0.95,
        0.75 + (i % 2) * 0.02,
        kz + (-Math.sin(a) * lx + Math.cos(a) * lz) * 0.95,
      );
    }
    /* kluisjes bij de kluisvakken */
    vakken
      .filter((v) => v.soort === 'kluis')
      .forEach((v) => {
        const f = v.x < 0 ? 1 : 1,
          m = Math.hypot(v.x, v.z),
          x = v.x * (1 + 1.45 / m),
          z = v.z * (1 + 1.45 / m),
          ry = Math.atan2(-v.x, -v.z);
        [vol, glans].forEach((b) => b.zet(x, 0, z, ry, 1));
        glans.voeg(G.rond(1.05, 1.05, 0.8, 0.1), '#3aa8a4', 0, 0.62, 0);
        glans.voeg(G.rond(0.8, 0.8, 0.08, 0.08), '#cfd8e4', 0, 0.62, 0.42);
        glans.voeg(G.ring(0.2, 0.04, 28), '#ffc24a', 0, 0.62, 0.49);
        for (let i = 0; i < 3; i++) glans.voeg(D, '#ffc24a', 0, 0.62, 0.49, 0.42, 0.035, 0.035, 0, 0, i * 1.047);
        vol.voeg(G.rond(1, 0.9, 0.16, 0.1), sneeuw, 0, 1.19, 0, 1, 0.85, 1, 1.571);
        [vol, glans].forEach((b) => b.zet());
      });
    /* rattenhol */
    const rh = vakken[3],
      hx = rh.x * 1.2,
      hz = rh.z * 1.02;
    S.hol = [hx, hz];
    vol.voeg(G.bol(20), '#cfc2de', hx, 0, hz, 0.62, 0.62, 0.5);
    vol.voeg(G.bol(20), '#2a1420', hx + 0.14, 0.1, hz + 0.3, 0.34, 0.36, 0.24, 0, 0.3);
    vol.voeg(G.bol(12), sneeuw, hx - 0.1, 0.56, hz - 0.05, 0.42, 0.12, 0.36);

    vol.klaar(P.kleurmat({ roughness: 0.72 }), g);
    glans.klaar(P.kleurmat({ roughness: 0.26, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.55 }), g);
    const lm = lamp.klaar(P.lichtmat(), g, false);
    lm.receiveShadow = false;

    /* sneeuw */
    const ns = P.rustig ? 0 : 420,
      sp = new Float32Array(ns * 3),
      sv = [];
    for (let i = 0; i < ns; i++) {
      sp[i * 3] = P.rnd(-16, 16);
      sp[i * 3 + 1] = P.rnd(0, 13);
      sp[i * 3 + 2] = P.rnd(-13, 14);
      sv.push(P.rnd(0.4, 1));
    }
    const sg = new T.BufferGeometry();
    sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    const sneeuwval = new T.Points(
      sg,
      new T.PointsMaterial({
        map: P.gloedtex,
        size: 0.16,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        color: '#ffffff',
      }),
    );
    sneeuwval.frustumCulled = false;
    g.add(sneeuwval);

    /* vuurwerk in de verte */
    const vuur = [];
    S.vuurpijl = (x = P.rnd(-26, 26), y = P.rnd(10, 17), z = -34, gr = 1) => {
      const n = 60,
        a = new Float32Array(n * 3),
        v = [],
        ge = new T.BufferGeometry();
      for (let i = 0; i < n; i++) {
        const h = P.rnd(6.283),
          q = Math.acos(P.rnd(-1, 1)),
          s = P.rnd(3.2, 4.6) * gr;
        v.push(Math.sin(q) * Math.cos(h) * s, Math.cos(q) * s, Math.sin(q) * Math.sin(h) * s);
        a.set([x, y, z], i * 3);
      }
      ge.setAttribute('position', new T.BufferAttribute(a, 3));
      const p = new T.Points(
        ge,
        new T.PointsMaterial({
          map: P.gloedtex,
          size: 0.8 * gr,
          color: P.kiesUit(LK),
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          fog: false,
        }),
      );
      p.frustumCulled = false;
      g.add(p);
      vuur.push({ p, v, a, t: 0 });
    };
    let vt = 3;
    S.feest = 0;

    /* pionnen en dobbelsteen */
    S.pion = [P.maakPion(0), P.maakPion(1)];
    S.pion.forEach((p) => {
      p.groep.scale.setScalar(1.12);
      g.add(p.groep);
    });
    S.plekVan = (i, team) => {
      const v = vakken[i % N],
        a = Math.atan2(v.x, v.z - 0.75);
      return [v.x + Math.cos(a) * (team ? 0.33 : -0.33), v.y, v.z - Math.sin(a) * (team ? 0.33 : -0.33)];
    };
    S.zetPion = (t, i) => {
      S.pion[t].groep.position.set(...S.plekVan(i, t));
    };
    const ds = P.doek(1, 1, () => {}),
      dm = [1, 6, 2, 5, 3, 4]; /* volgorde +x -x +y -y +z -z krijgt ogen */
    const zijde = (n) =>
      new T.MeshPhysicalMaterial({
        roughness: 0.22,
        clearcoat: 0.8,
        envMapIntensity: 0.6,
        map: P.doek(256, 256, (c, w) => {
          c.fillStyle = '#fffaf2';
          c.fillRect(0, 0, w, w);
          c.fillStyle = n === 1 ? '#e8304f' : '#2a1622';
          const q = {
            1: [[1, 1]],
            2: [
              [0, 0],
              [2, 2],
            ],
            3: [
              [0, 0],
              [1, 1],
              [2, 2],
            ],
            4: [
              [0, 0],
              [2, 0],
              [0, 2],
              [2, 2],
            ],
            5: [
              [0, 0],
              [2, 0],
              [0, 2],
              [2, 2],
              [1, 1],
            ],
            6: [
              [0, 0],
              [2, 0],
              [0, 1],
              [2, 1],
              [0, 2],
              [2, 2],
            ],
          }[n];
          q.forEach(([x, y]) => {
            c.beginPath();
            c.arc(68 + x * 60, 68 + y * 60, n === 1 ? 38 : 24, 0, 7);
            c.fill();
          });
        }),
      });
    const dob = new T.Group();
    const vier = G.rond(1, 1, 1, 0.16);
    mesh(vier, lak('#fffaf2'), 0, 0, 0, dob).scale.setScalar(0.985);
    const vl = G.vlak(0.82, 0.82);
    [
      [0.5, 0, 0, 0, 1.571],
      [-0.5, 0, 0, 0, -1.571],
      [0, 0.5, 0, -1.571, 0],
      [0, -0.5, 0, 1.571, 0],
      [0, 0, 0.5, 0, 0],
      [0, 0, -0.5, 0, 3.1416],
    ].forEach(([x, y, z, rx, ry], i) => {
      const f = mesh(vl, zijde(dm[i]), x, y, z, dob, false);
      f.rotation.set(rx, ry, 0);
    });
    dob.visible = false;
    g.add(dob);
    S.dobbelsteen = dob;
    const op = {
      1: [0, 0, 1.5708],
      6: [0, 0, -1.5708],
      2: [0, 0, 0],
      5: [3.1416, 0, 0],
      3: [-1.5708, 0, 0],
      4: [1.5708, 0, 0],
    };
    S.gooi = async (n) => {
      dob.visible = true;
      dob.scale.setScalar(1.05);
      const eq = new T.Quaternion()
          .setFromEuler(new T.Euler(0, 0.35, 0))
          .multiply(new T.Quaternion().setFromEuler(new T.Euler(...op[n]))),
        as = new T.Vector3(-1, 0.3, -0.4).normalize(),
        rq = new T.Quaternion(),
        x0 = P.rnd(-1, 1);
      let hit = 0;
      await P.tween(
        1.5,
        (e, k) => {
          const a = Math.pow(1 - k, 1.6);
          dob.position.set(
            P.lerp(0.1, x0, a),
            0.57 + Math.abs(Math.cos(k * 3.1416 * 2.5)) * 3.6 * Math.pow(1 - k, 1.7),
            P.lerp(2.75, 8.5, a),
          );
          rq.setFromAxisAngle(as, a * 21);
          dob.quaternion.copy(rq).multiply(eq);
          const b = Math.floor(k * 2.5 + 0.5);
          if (b > hit) {
            hit = b;
            P.geluid && P.geluid.klop(1 - k);
            P.schok(0.12 * (1 - k));
          }
        },
        P.E.lin,
      );
      await P.tween(0.35, (e) => dob.scale.setScalar(1.05 + Math.sin(e * 3.14) * 0.22));
    };
    S.dobWeg = () =>
      P.tween(0.3, (e) => {
        dob.scale.setScalar(Math.max(0.001, 1.05 * (1 - e)));
        if (e >= 1) dob.visible = false;
      });
    S.hup = async (t, van, naar, hoog = 1, duur = 0.36) => {
      const p = S.pion[t].groep,
        a = p.position.clone(),
        b = S.plekVan(naar, t),
        dx = b[0] - a.x,
        dz = b[2] - a.z,
        h0 = p.rotation.y;
      let h1 = Math.atan2(dx, dz);
      while (h1 - h0 > 3.1416) h1 -= 6.2832;
      while (h1 - h0 < -3.1416) h1 += 6.2832;
      await P.tween(
        duur,
        (e, k) => {
          p.position.set(a.x + dx * k, P.lerp(a.y, b[1], k) + Math.sin(k * 3.1416) * hoog, a.z + dz * k);
          p.rotation.y = P.lerp(h0, h1, Math.min(1, k * 1.6));
          const s = 1.12 * (1 + Math.sin(k * 3.1416) * 0.12);
          p.scale.set(1.12, s, 1.12);
        },
        P.E.lin,
      );
      vakken.forEach((v) => {
        v.in = v.i === naar % N;
      });
      P.los(
        P.tween(0.18, (e) => {
          const q = Math.sin(e * 3.1416) * 0.2;
          p.scale.set(1.12 * (1 + q), 1.12 * (1 - q), 1.12 * (1 + q));
        }),
      );
    };
    S.draaiNaarVoren = (t) => {
      const p = S.pion[t].groep,
        a = p.rotation.y;
      return P.los(
        P.tween(0.4, (e) => {
          p.rotation.y = P.lerp(a, 0, e);
        }),
      );
    };
    S.vlieg = async (t, naar) => {
      const p = S.pion[t].groep,
        a = p.position.clone(),
        b = S.plekVan(naar, t),
        rk = new T.Group();
      mesh(
        G.draai([
          [0, 0],
          [0.2, 0],
          [0.24, 0.15],
          [0.24, 0.8],
          [0, 1.25],
        ]),
        lak('#e8304f'),
        0,
        0,
        0,
        rk,
      );
      mesh(G.kegel(0.27, 0.4), lak('#fff4e6'), 0, 1.1, 0, rk);
      const vm = P.gloed('#ffb347', 1.6, 1, rk, 0, -0.2, 0);
      rk.position.set(0, -0.2, -0.34);
      p.add(rk);
      await P.tween(
        2.1,
        (e, k) => {
          p.position.set(
            P.lerp(a.x, b[0], P.E.io(P.klem((k - 0.15) / 0.85))),
            P.lerp(a.y, b[1], k) + Math.sin(k * 3.1416) * 5.2,
            P.lerp(a.z, b[2], P.E.io(P.klem((k - 0.15) / 0.85))),
          );
          p.rotation.z = Math.sin(k * 3.1416 * 2) * 0.5;
          vm.scale.setScalar(1.2 + Math.random() * 0.8);
        },
        P.E.lin,
      );
      p.rotation.z = 0;
      rk.removeFromParent();
      vakken.forEach((v) => {
        v.in = v.i === naar % N;
      });
    };

    /* Rinus op het bord */
    S.rinus = P.maakRat({ zak: 1 });
    S.rinus.groep.scale.setScalar(1.05);
    S.rinus.groep.visible = false;
    g.add(S.rinus.groep);
    S.ratLoop = async (x, z, snel = 5.5) => {
      const r = S.rinus,
        p = r.groep,
        ax = p.position.x,
        az = p.position.z,
        d = Math.hypot(x - ax, z - az);
      if (d < 0.05) return;
      p.rotation.y = Math.atan2(x - ax, z - az);
      r.loop = 1;
      await P.tween(d / snel, (e, k) => p.position.set(P.lerp(ax, x, k), 0.1, P.lerp(az, z, k)), P.E.lin);
      r.loop = 0;
    };
    S.ratUit = async () => {
      const r = S.rinus;
      r.groep.visible = true;
      r.groep.position.set(hx * 0.94, 0.1, hz * 0.94);
      r.groep.scale.setScalar(0.01);
      await P.tween(0.35, (e) => r.groep.scale.setScalar(Math.max(0.01, 1.05 * e)), P.E.terug);
    };
    S.ratNaar = async (i) => {
      const v = vakken[i % N];
      if (!S.rinus.groep.visible) await S.ratUit();
      await S.ratLoop(v.x * 0.84, (v.z - 0.75) * 0.84 + 0.75 + 0.5);
      S.rinus.groep.rotation.y = 0.1;
    };
    S.ratWeg = async () => {
      const r = S.rinus;
      if (!r.groep.visible) return;
      r.houding = 'loop';
      await S.ratLoop(hx * 0.94, hz * 0.94, 8);
      await P.tween(0.2, (e) => r.groep.scale.setScalar(Math.max(0.01, 1.05 * (1 - e))));
      r.groep.visible = false;
      r.houding = 'rust';
    };

    /* camera's */
    /* gebouwen die voor een vakje staan zakken even weg */
    const wijk = [
      [th, [9, 10, 11]],
      [mo, [7, 8, 9]],
      [rad, [11, 12, 13]],
    ].map(([q, vk]) => ({ q, vk, k: 1, doel: 1 }));
    S.ruim = (i, direct) =>
      wijk.forEach((w) => {
        w.doel = w.vk.includes(i) ? 0 : 1;
        if (direct) w.k = w.doel;
      });
    P.loop((dt) => {
      if (!g.visible) return;
      wijk.forEach((w) => {
        const d = w.doel - w.k;
        if (d) w.k = Math.abs(d) < 0.004 ? w.doel : w.k + d * Math.min(1, dt * 7);
        w.q.visible = w.k > 0.02;
        w.q.scale.set(0.6 + 0.4 * w.k, Math.max(0.01, w.k), 0.6 + 0.4 * w.k);
      });
    });
    S.overzicht = (d = 1.8) => (S.ruim(-1), P.camNaar)([0, 9.6, 21.4], [0, 0.55, 0.2], d, 35);
    S.volg = (i, d = 0.9) => {
      const v = vakken[i % N];
      S.ruim(i % N);
      return P.camNaar(
        [v.x * 0.72, v.z < -3 ? 7 : 5.0, v.z + (v.z < -3 ? 7.4 : 8.4)],
        [v.x * 0.86, 0.55, v.z * 0.92 - 0.3],
        d,
        34,
      );
    };
    S.dichtbij = (i, d = 1) => {
      const v = vakken[i % N];
      S.ruim(i % N);
      return P.camNaar(
        [v.x * 0.92, v.z < -3 ? 4.2 : 3.0, v.z + (v.z < -3 ? 5.4 : 5.9)],
        [v.x * 0.97, 0.85, v.z],
        d,
        33,
      );
    };
    S.licht = () =>
      P.licht({
        boven: '#cfd8ff',
        onder: '#f0a9a8',
        hemel: 0.82,
        zon: '#ffd9b0',
        kracht: 1.95,
        van: [-11, 15, 10],
        bereik: 14,
        ver: 50,
        mist: '#f0a596',
        mistvan: 34,
        misttot: 105,
        tegen: '#ff8fb8',
        tegenk: 0.9,
        tegenvan: [9, 6, -14],
      });

    const w1 = new T.Color(),
      d1 = new T.Color();
    P.loop((dt, t) => {
      if (!g.visible) return;
      wiel.rotation.z = t * 0.16;
      bakjes.forEach((b, i) => {
        const a = i * 0.6283 + t * 0.16;
        b.position.set(Math.cos(a) * 2.25, 3.05 + Math.sin(a) * 2.25, 0);
        b.rotation.z = Math.sin(t * 1.3 + i) * 0.08;
      });
      wk.rotation.z = -t * 0.5;
      S.kop.rotation.y = t * 0.5;
      S.kop.position.y = 4.3 + Math.sin(t * 1.4) * 0.04;
      sch.forEach((s, i) => {
        s.a += dt * s.v;
        s.q.position.set(
          0.1 + Math.cos(s.a) * 2.75 * s.r,
          0.31 + Math.abs(Math.sin(t * 3 + i)) * 0.03,
          2.75 + Math.sin(s.a) * 1.6 * s.r,
        );
        s.q.rotation.set(0.7, 0, Math.sin(t * 3 + i) * 0.3);
      });
      for (let i = 0; i < bl.length; i++) {
        const k = (Math.floor(t * 5) + i) % 3 === 0 ? 1.7 : 0.55;
        bi.setColorAt(i, w1.copy(LW).multiplyScalar(k));
      }
      bi.instanceColor.needsUpdate = true;
      for (let i = 0; i < 72; i++)
        rl.setColorAt(i, d1.copy(LW).multiplyScalar((Math.floor(t * 4) + i) % 4 === 0 ? 1.7 : 0.6));
      rl.instanceColor.needsUpdate = true;
      for (let i = 0; i < ns; i++) {
        sp[i * 3 + 1] -= sv[i] * dt * 0.8;
        sp[i * 3] += Math.sin(t * 0.7 + i) * dt * 0.22;
        if (sp[i * 3 + 1] < 0) sp[i * 3 + 1] = 13;
      }
      if (ns) sg.attributes.position.needsUpdate = true;
      vt -= dt;
      if (vt < 0 && !P.rustig) {
        S.vuurpijl();
        vt = S.feest ? P.rnd(0.2, 0.6) : P.rnd(3.5, 8);
      }
      for (let i = vuur.length - 1; i >= 0; i--) {
        const f = vuur[i];
        f.t += dt;
        const rem = Math.pow(0.32, dt);
        for (let j = 0; j < f.v.length; j += 3) {
          f.v[j] *= rem;
          f.v[j + 1] = f.v[j + 1] * rem - 1.1 * dt;
          f.v[j + 2] *= rem;
          f.a[j] += f.v[j] * dt;
          f.a[j + 1] += f.v[j + 1] * dt;
          f.a[j + 2] += f.v[j + 2] * dt;
        }
        f.p.geometry.attributes.position.needsUpdate = true;
        f.p.material.opacity = P.klem(1.25 - f.t * 0.5);
        if (f.t > 2.5) {
          g.remove(f.p);
          f.p.geometry.dispose();
          f.p.material.dispose();
          vuur.splice(i, 1);
        }
      }
    });
    return S;
  };
})();
