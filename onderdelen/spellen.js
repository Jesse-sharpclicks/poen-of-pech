/* De elf spellen in het theater. Elk spel geeft terug wie er wint.
   uitkomst: { w: 0 | 1 | 'beide' | 'geen', regel: 'tekst', poen: [a, b] (extra), slok: {0:n, 1:n, gast:n} } */
(function () {
  'use strict';
  const T = THREE,
    P = window.P,
    { mesh, mat, lak, goud, G, C, E } = P;
  const los = (p) => P.los(p),
    grp = (o, x = 0, y = 0, z = 0) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      o.add(g);
      return g;
    };
  const wijzer = (s = 1.6) => {
    const w = new T.Group();
    mesh(G.doos(), lak('#3a0d22'), 0, s * 0.42, 0, w).scale.set(0.1, s, 0.06);
    const p = mesh(G.kegel(0.17, 0.34, 4), lak('#e8304f'), 0, s * 0.95, 0, w);
    p.scale.z = 0.4;
    mesh(G.cil(0.16, 0.16, 0.12), goud(), 0, 0, 0.02, w).rotation.x = 1.571;
    return w;
  };
  const tafel = (o, b = 6.4, d = 2.2, y = 1.15, kl = '#1f8f80') => {
    const g = grp(o);
    mesh(G.rond(b, d, 0.22, 0.2), lak(kl), 0, y - 0.11, 0, g).rotation.x = 1.571;
    const rand = mesh(G.rond(b + 0.16, d + 0.16, 0.1, 0.24), goud(), 0, y - 0.2, 0, g);
    rand.rotation.x = 1.571;
    for (const x of [-1, 1])
      mesh(
        G.draai([
          [0.5, 0],
          [0.5, 0.08],
          [0.16, 0.2],
          [0.13, y * 0.5],
          [0.3, y - 0.2],
        ]),
        goud(),
        x * b * 0.32,
        0,
        0,
        g,
      );
    return g;
  };
  const nummerbord = (t, kl = '#3a0d22', vlak = '#fff6e6', s = 0.5) =>
    mesh(
      G.schijf(s),
      new T.MeshStandardMaterial({
        map: P.bord(String(t), { w: 256, h: 256, maat: 190, kleur: kl, vlak }),
        roughness: 0.5,
        envMapIntensity: 0.3,
      }),
      0,
      0,
      0,
      null,
      false,
    );

  P.SPELLEN = [
    /* ---------------------------------------------------------------- 1 */
    {
      id: 'tien',
      naam: 'Precies tien',
      kleur: '#4aa8c9',
      soort: 'scherm',
      regels: [
        'Na drie seconden gaat het licht uit.',
        'Druk als je denkt dat er precies tien seconden voorbij zijn.',
        'Dichtst bij de tien wint.',
      ],
      toets: ['A', 'L'],
      bouw(o) {
        const k = grp(o, 0, 2.55, -0.6);
        this.k = k;
        mesh(G.cil(2.05, 2.05, 0.4, 64), lak('#c21c54'), 0, 0, -0.1, k).rotation.x = 1.571;
        mesh(G.ring(2.02, 0.13, 72), goud(), 0, 0, 0.1, k);
        const w = mesh(
          G.schijf(1.92, 64),
          new T.MeshStandardMaterial({
            map: P.doek(1024, 1024, (c, s) => {
              c.fillStyle = '#fff8ea';
              c.fillRect(0, 0, s, s);
              c.translate(512, 512);
              for (let i = 0; i < 50; i++) {
                c.save();
                c.rotate((i / 50) * 6.2832);
                c.fillStyle = '#3a0d22';
                c.fillRect(-4, -490, i % 5 ? 6 : 12, i % 5 ? 26 : 54);
                c.restore();
              }
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              for (let i = 1; i <= 10; i++) {
                const a = (i / 10) * 6.2832;
                c.font = `${i === 10 ? 170 : 112}px Bagel`;
                c.fillStyle = i === 10 ? '#e8304f' : '#3a0d22';
                c.fillText(i, Math.sin(a) * 360, -Math.cos(a) * 360 + 6);
              }
            }),
            roughness: 0.4,
            envMapIntensity: 0.3,
          }),
          0,
          0,
          0.12,
          k,
          false,
        );
        void w;
        this.w = wijzer(1.75);
        this.w.position.z = 0.2;
        k.add(this.w);
        [-1, 1].forEach((m) => {
          const b = mesh(G.bol(), goud(), m * 1.15, 2.05, 0, k);
          b.scale.set(0.62, 0.5, 0.5);
          b.rotation.z = -m * 0.5;
          const p = mesh(G.capsule(0.13, 0.5), goud(), m * 1.25, -2.15, 0, k);
          p.rotation.z = m * 0.5;
        });
      },
      async speel(c) {
        const { ui, th } = c,
          tijd = [null, null],
          per = {};
        let afTel = null;
        await ui.aftellen();
        let t = 0,
          uit = 0;
        ui.hint(
          c.tel
            ? 'Druk op je telefoon bij tien. De beste van je team telt.'
            : '<b class="r">A</b> rood &nbsp; druk op tien &nbsp; blauw <b class="b">L</b>',
        );
        const af = ui.toets((k) => {
          const i = k === 'a' ? 0 : k === 'l' ? 1 : -1;
          if (c.tel || i < 0 || tijd[i] !== null || t < 0.4) return;
          tijd[i] = t;
          P.geluid.buzz(i);
          ui.badge(i, 'Gedrukt');
        });
        if (c.tel)
          afTel = P.tel.toon(
            'spelers',
            (s) =>
              s in per
                ? { k: 'wacht', tekst: 'Gedrukt!', sub: 'Nu maar hopen.' }
                : { k: 'knal', tekst: 'Tien!', titel: 'Druk bij precies tien' },
            (s) => {
              if (s in per || t < 0.4) return;
              per[s] = t;
              const i = s >> 1;
              P.geluid.buzz(i);
              ui.badge(i, P.tel.wie(i).filter((q) => q in per).length + ' gedrukt');
              P.tel.ververs();
            },
          );
        const klaar = () =>
          c.tel
            ? P.tel.hier('spelers').length > 0 && P.tel.hier('spelers').every((q) => q in per)
            : tijd[0] !== null && tijd[1] !== null;
        let tik = 0,
          vals = 0;
        try {
          await new Promise((ok, nee) => {
            const sein = P.sein,
              stop = P.loop((dt) => {
                if (sein !== P.sein) {
                  stop();
                  nee(new P.Gestopt());
                  return;
                }
                t += dt;
                this.w.rotation.z = (-t / 10) * 6.2832;
                if (t < 3 && t > tik) {
                  tik++;
                  P.geluid.tik();
                }
                if (t >= 3 && !uit) {
                  uit = 1;
                  los(th.dim(0.1, 0.25));
                  this.w.visible = false;
                  vals = t + 0.7;
                }
                if (uit && t > vals) {
                  P.geluid.tik(P.rnd(0.7, 1.3));
                  vals = t + P.rnd(0.35, 1.6);
                }
                if (klaar() || t > 17) {
                  stop();
                  ok();
                }
              });
          });
        } finally {
          af();
          if (afTel) afTel();
        }
        if (c.tel)
          for (const s in per) {
            const i = s >> 1;
            if (tijd[i] === null || Math.abs(per[s] - 10) < Math.abs(tijd[i] - 10)) tijd[i] = per[s];
          }
        await P.wacht(0.5);
        this.w.visible = true;
        P.geluid.trom(0.9);
        await th.dim(1, 0.5);
        const d = tijd.map((x) => (x === null ? 99 : Math.abs(x - 10))),
          f = (x) => (x === null ? 'niets' : x.toFixed(2).replace('.', ',') + ' s');
        [0, 1].forEach((i) => ui.badge(i, f(tijd[i])));
        if (c.tel)
          ui.hint(
            Object.keys(per)
              .map((s) => `<span class="${s > 1 ? 'b' : 'r'}tk">${ui.esc(P.tel.naam(s))} ${f(per[s])}</span>`)
              .join(' &nbsp; '),
          );
        await P.wacht(c.tel ? 3.4 : 1.6);
        if (d[0] === 99 && d[1] === 99) return { w: 'geen', regel: 'Niemand heeft gedrukt.' };
        if (Math.max(...d) <= 0.35) return { w: 'beide', regel: 'Allebei binnen een derde seconde. Knap!' };
        const w = d[0] <= d[1] ? 0 : 1;
        return { w, regel: `Maar ${d[w].toFixed(2).replace('.', ',')} seconde ernaast.` };
      },
    },
    /* ---------------------------------------------------------------- 2 */
    {
      id: 'beker',
      naam: 'Waar is Rinus?',
      kleur: '#e0803f',
      soort: 'scherm',
      regels: [
        'Rinus kruipt onder een beker en Ollie gaat husselen.',
        'Kies links, midden of rechts. De ander ziet je keuze niet.',
        'Drie rondes. Elke goede keus is een punt.',
      ],
      toets: ['A S D', 'J K L'],
      regelsTel: [
        'Rinus kruipt onder een beker en Ollie gaat husselen.',
        'Kies op je telefoon waar hij zit. Ieder voor zich.',
        'Drie rondes. Elke goede keus is een punt voor je team.',
      ],
      bouw(o) {
        tafel(o, 7.4, 2.4, 1.1);
        this.x = [-2.3, 0, 2.3];
        this.b = this.x.map((x, i) => {
          const g = grp(o, x, 1.1, 0.1),
            k = ['#e8304f', '#ffb52e', '#2b86dd'][0];
          mesh(
            G.draai(
              [
                [0.78, 0],
                [0.8, 0.06],
                [0.74, 0.1],
                [0.56, 1.42],
                [0.5, 1.5],
                [0, 1.5],
              ],
              44,
            ),
            lak(k),
            0,
            0,
            0,
            g,
          );
          mesh(G.ring(0.77, 0.055, 44), goud(), 0, 0.06, 0, g).rotation.x = 1.571;
          mesh(G.ring(0.67, 0.04, 44), goud(), 0, 0.62, 0, g).rotation.x = 1.571;
          return { g, i };
        });
        this.r = P.maakRat({});
        this.r.groep.scale.setScalar(1.02);
        o.add(this.r.groep);
        this.r.groep.position.set(0, 1.1, 0.1);
        this.r.groep.visible = false;
        this.cam = [
          [0, 3.6, 10.4],
          [0, 1.9, 0],
        ];
      },
      async speel(c) {
        const { ui } = c,
          pt = [0, 0],
          S = this;
        ui.badge(0, '0');
        ui.badge(1, '0');
        let plek = 1;
        const til = (k, h, d = 0.4) =>
          P.tween(d, (e) => {
            S.b[k].g.position.y = 1.1 + 1.55 * (h ? e : 1 - e);
            S.b[k].g.rotation.x = -0.35 * (h ? e : 1 - e);
          });
        for (let ronde = 0; ronde < 3; ronde++) {
          ui.hint(`Ronde ${ronde + 1} van 3`);
          S.b.forEach((q, i) => {
            q.g.position.set(S.x[i], 1.1, 0.1);
          });
          await til(plek, 1);
          S.r.groep.visible = true;
          S.r.groep.position.x = S.x[plek];
          S.r.houding = 'juich';
          P.geluid.piep();
          await P.tween(0.3, (e) => S.r.groep.scale.setScalar(Math.max(0.01, 1.02 * e)), E.terug);
          await P.wacht(0.8);
          S.r.houding = 'wrijf';
          await til(plek, 0, 0.3);
          P.geluid.klop();
          S.r.groep.visible = false;
          if (!ronde) await c.kort('kijk', { h: 'wijs' });
          const n = [7, 10, 14][ronde],
            d = [0.42, 0.29, 0.2][ronde];
          for (let i = 0; i < n; i++) {
            let a = Math.floor(P.rnd(3)),
              b = (a + 1 + Math.floor(P.rnd(2))) % 3;
            const A = S.b[a],
              B = S.b[b];
            P.geluid.woesj(d * 0.8);
            await P.tween(d, (e, k) => {
              const s = Math.sin(k * 3.1416);
              A.g.position.x = P.lerp(S.x[a], S.x[b], e);
              A.g.position.z = 0.1 + s * 0.85;
              B.g.position.x = P.lerp(S.x[b], S.x[a], e);
              B.g.position.z = 0.1 - s * 0.85;
            });
            A.g.position.z = B.g.position.z = 0.1;
            S.b[a] = B;
            S.b[b] = A;
            if (plek === a) plek = b;
            else if (plek === b) plek = a;
            await P.wacht(d * 0.12);
          }
          let kz,
            wie = null;
          if (c.tel) {
            wie = await P.tel.ieder(
              'spelers',
              () => ({ k: 'drie', titel: 'Waar zit Rinus?', namen: ['Links', 'Midden', 'Rechts'] }),
              { tijd: 20 },
            );
            kz = Object.values(wie);
          } else {
            ui.hint(
              'Rood kiest met <b class="r">A</b><b class="r">S</b><b class="r">D</b> &nbsp; Blauw kiest met <b class="b">J</b><b class="b">K</b><b class="b">L</b>',
            );
            kz = await ui.beide((k) => {
              const a = 'asd'.indexOf(k),
                b = 'jkl'.indexOf(k);
              return a >= 0 ? [0, a] : b >= 0 ? [1, b] : null;
            }, 20);
          }
          P.geluid.trom(0.8);
          await P.wacht(0.9);
          S.r.groep.visible = true;
          S.r.groep.position.x = S.x[plek];
          S.r.houding = 'juich';
          const and = [0, 1, 2].filter((i) => i !== plek && kz.includes(i));
          await Promise.all([til(plek, 1), ...and.map((i) => til(i, 1))]);
          P.geluid.piep();
          [0, 1].forEach((i) => {
            const n = c.tel ? P.tel.wie(i).filter((s) => wie[s] === plek).length : +(kz[i] === plek);
            if (n) {
              pt[i] += n;
              c.pionBlij(i);
            }
            ui.badge(i, pt[i]);
          });
          if (kz.includes(plek)) P.geluid.goed();
          else P.geluid.fout();
          ui.hint(
            c.tel
              ? Object.keys(wie)
                  .map(
                    (s) =>
                      `<span class="${s > 1 ? 'b' : 'r'}tk">${ui.esc(P.tel.naam(s))} ${wie[s] === plek ? 'goed' : 'fout'}</span>`,
                  )
                  .join(' &nbsp; ')
              : [0, 1]
                  .map(
                    (i) =>
                      `<span class="${i ? 'b' : 'r'}tk">${c.kleurnaam(i)} koos ${kz[i] === null ? 'niets' : ['links', 'midden', 'rechts'][kz[i]]}</span>`,
                  )
                  .join(' &nbsp; '),
          );
          await P.wacht(1.9);
          await Promise.all([til(plek, 0, 0.3), ...and.map((i) => til(i, 0, 0.3))]);
          S.r.groep.visible = false;
        }
        const ex = pt.map((x) => x * (c.tel ? 25 : 50)),
          top = [0, 1].map((i) => 3 * (c.tel ? Math.max(1, P.tel.hier(i).length) : 1));
        if (pt[0] >= top[0] && pt[1] >= top[1]) return { w: 'beide', regel: 'Allebei drie keer goed!', poen: ex };
        if (pt[0] === pt[1])
          return { w: pt[0] ? 'gelijk' : 'geen', regel: pt[0] ? 'Even veel goed.' : 'Niemand vond Rinus.', poen: ex };
        return { w: pt[0] > pt[1] ? 0 : 1, regel: `Het werd ${Math.max(...pt)} tegen ${Math.min(...pt)}.`, poen: ex };
      },
    },
    /* ---------------------------------------------------------------- 3 */
    {
      id: 'race',
      naam: 'De rattenrace',
      kleur: '#6fb35a',
      soort: 'scherm',
      geenPrijs: 1,
      regels: [
        'Kies een rat en zet geld in.',
        'Hoe slechter de rat, hoe meer hij betaalt.',
        'Geen geld? Dan schiet Ollie je vijftig voor.',
      ],
      toets: null,
      bouw(o) {
        this.namen = [
          ['Turbo', 2, '#e8304f', '#b98b63'],
          ['Kaasje', 3, '#ffb52e', '#8d8397'],
          ['Moeder Gans', 4, '#2b86dd', '#d8cfc4'],
          ['Kruimel', 6, '#18a07c', '#5f5360'],
        ];
        const z = [-1.9, -0.65, 0.6, 1.85];
        mesh(G.rond(15.5, 5.6, 0.18, 0.12), lak('#e9b26c'), 0, 0.09, 0, o).rotation.x = 1.571;
        for (let i = 0; i <= 4; i++)
          mesh(G.doos(), mat('#fff6e6'), 0, 0.19, -2.52 + i * 1.25, o).scale.set(15, 0.03, 0.06);
        for (let i = 0; i < 20; i++)
          (mesh(G.doos(), mat(i % 2 ? '#24101a' : '#fff'), 5.75 + (i % 2) * 0, 0.2, -2.4 + i * 0.25, o).scale.set(
            0.28,
            0.02,
            0.25,
          ),
            mesh(G.doos(), mat(i % 2 ? '#fff' : '#24101a'), 6.03, 0.2, -2.4 + i * 0.25, o).scale.set(0.28, 0.02, 0.25));
        for (const q of [-2.75, 2.75]) mesh(G.cil(0.06, 0.08, 3.2), goud(), 5.9, 1.6, q, o);
        const sp = mesh(
          G.vlak(5.5, 0.8),
          new T.MeshStandardMaterial({
            map: P.bord('FINISH', { w: 1024, h: 150, maat: 130, kleur: '#fff', vlak: '#c21c54' }),
            side: 2,
            roughness: 0.6,
          }),
          5.9,
          2.9,
          0,
          o,
        );
        sp.rotation.y = -1.571;
        this.r = this.namen.map((n, i) => {
          const r = P.maakRat({ nummer: i + 1, zonder: 1, trui: n[2], vacht: n[3] });
          r.groep.position.set(-5.7, 0.18, z[i]);
          r.groep.rotation.y = 1.571;
          r.groep.scale.setScalar(0.95);
          r.snel = 1 + i * 0.07;
          o.add(r.groep);
          return r;
        });
        this.cam = [
          [0, 5.0, 13.4],
          [0, 1.3, 0.2],
        ];
        this.geenPodia = 1;
      },
      async speel(c) {
        const { ui } = c,
          S = this,
          keus = [],
          inzet = [];
        this.r.forEach((r) => {
          r.groep.rotation.y = 0.5;
        });
        const eerst = P.rnd() < 0.5 ? 0 : 1;
        for (const i of [eerst, 1 - eerst]) {
          const t = c.team(i);
          if (t.zak < 50) {
            c.geld(i, 50);
            await ui.groot('Ollie schiet 50 voor', { duur: 1.2 });
          }
          keus[i] = await ui.knoppen(
            S.namen.map((n, q) => ({ t: `${q + 1}. ${n[0]}`, sub: 'betaalt ' + n[1] + ' keer', w: q, stip: n[2] })),
            { team: i, titel: 'welke rat?' },
          );
          const z = t.zak,
            o = [50, 100, 200].filter((x) => x < z).map((x) => ({ t: String(x), w: x }));
          o.push({ t: 'Alles', sub: String(z), w: z });
          inzet[i] = await ui.knoppen(o, { team: i, titel: 'hoeveel zet je in?' });
          c.geld(i, -inzet[i]);
          ui.badge(i, `${inzet[i]} op ${S.namen[keus[i]][0]}`);
        }
        const kans = [0.4, 0.28, 0.2, 0.12];
        let x = Math.random(),
          win = 0;
        while (win < 3 && (x -= kans[win]) > 0) win++;
        this.r.forEach((r) => {
          r.groep.rotation.y = 1.571;
          r.houding = 'loop';
        });
        await ui.aftellen();
        P.geluid.knal();
        const duur = 11,
          loop = S.r.map((r, i) => {
            const n = 9,
              v = Array.from({ length: n }, () => P.rnd(0.35, 1.5));
            if (P.rnd() < 0.6) v[1 + Math.floor(P.rnd(6))] = 0.06;
            const som = v.reduce((a, b) => a + b),
              T0 = i === win ? duur : duur + P.rnd(0.45, 2.4);
            let q = 0;
            const k = [0, ...v.map((y) => (q += y / som))];
            return { k, n, T0 };
          });
        let klaar = 0;
        const pos = (l, t) => {
          const y = P.klem(t / l.T0) * l.n,
            i = Math.min(l.n - 1, Math.floor(y));
          return P.lerp(l.k[i], l.k[i + 1], y - i);
        };
        await P.tween(
          duur + 0.5,
          (e, k) => {
            const t = k * (duur + 0.5);
            S.r.forEach((r, i) => {
              const p = pos(loop[i], t),
                pr = r.groep.position.x;
              r.groep.position.x = Math.min(7.2, P.lerp(-5.7, 5.9, p) + Math.max(0, t - loop[i].T0) * 1.8);
              const v = r.groep.position.x - pr;
              r.loop = P.klem(v * 22, 0.06, 1);
              r.houding = v < 0.008 ? 'juich' : 'loop';
            });
            if (t > duur * 0.8 && !klaar) {
              klaar = 1;
              P.camNaar([4.2, 3.0, 9.6], [4.6, 1.0, 0], 1.4, 32);
            }
          },
          E.lin,
        );
        S.r.forEach((r, i) => {
          r.loop = 0;
          r.houding = i === win ? 'juich' : 'wrijf';
          r.groep.rotation.y = 0.3;
        });
        P.vonken({ n: 90, van: [5, 3.5, 0], kracht: 4, breed: 1, ouder: c.o });
        P.geluid.win();
        await ui.groot(S.namen[win][0] + ' wint!', { duur: 1.8 });
        const goed = [0, 1].map((i) => keus[i] === win),
          poen = [0, 1].map((i) => (goed[i] ? inzet[i] * S.namen[win][1] : 0));
        return {
          w: goed[0] && goed[1] ? 'beide' : goed[0] ? 0 : goed[1] ? 1 : 'geen',
          poen,
          regel: goed.some((x) => x) ? 'De inzet komt ' + S.namen[win][1] + ' keer terug.' : 'De inzet is voor Rinus.',
        };
      },
    },
    /* ---------------------------------------------------------------- 4 */
    {
      id: 'kurk',
      naam: 'De kurk',
      kleur: '#c9a13a',
      soort: 'scherm',
      geenPrijs: 1,
      regels: [
        'Schud de fles om de beurt: één, twee of drie keer.',
        'Elke keer schudden legt veertig poen in de pot.',
        'Knalt hij bij jou, dan is de pot voor de anderen.',
      ],
      toets: null,
      bouw(o) {
        const f = (this.f = grp(o, 0, 0.55, 0.2));
        const gl = new T.MeshPhysicalMaterial({ color: '#1f6b45', roughness: 0.1, clearcoat: 1, envMapIntensity: 1.1 });
        mesh(
          G.draai(
            [
              [0, 0],
              [0.72, 0],
              [0.8, 0.1],
              [0.8, 1.75],
              [0.7, 2.15],
              [0.36, 2.6],
              [0.27, 2.9],
              [0.26, 3.35],
              [0, 3.35],
            ],
            48,
          ),
          gl,
          0,
          0,
          0,
          f,
        );
        mesh(
          G.draai(
            [
              [0.4, 2.52],
              [0.31, 2.85],
              [0.3, 3.3],
              [0.34, 3.36],
              [0.28, 3.42],
            ],
            40,
          ),
          goud(),
          0,
          0,
          0,
          f,
        );
        const et = P.doek(1024, 512, (c, w, h) => {
          c.fillStyle = '#fff6e2';
          c.fillRect(0, 0, w, h);
          c.strokeStyle = '#c9a13a';
          c.lineWidth = 16;
          c.strokeRect(20, 20, w - 40, h - 40);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillStyle = '#b8123f';
          c.font = '150px Bagel';
          c.fillText('Château', w / 2, 170);
          c.font = '190px Bagel';
          c.fillText('Ollie', w / 2, 345);
        });
        et.repeat.set(1, 1);
        const e = mesh(
          new T.CylinderGeometry(0.812, 0.812, 1, 48, 1, true, -1.15, 2.3),
          new T.MeshStandardMaterial({ map: et, roughness: 0.6, envMapIntensity: 0.3 }),
          0,
          1,
          0,
          f,
          false,
        );
        void e;
        this.k = grp(f, 0, 3.35, 0);
        mesh(
          G.draai(
            [
              [0, -0.1],
              [0.22, -0.1],
              [0.24, 0.2],
              [0.33, 0.26],
              [0.33, 0.42],
              [0.2, 0.52],
              [0, 0.54],
            ],
            28,
          ),
          mat('#d9a066', { roughness: 0.85 }),
          0,
          0,
          0,
          this.k,
        );
        const b = P.G.draai(
          [
            [0.95, 0],
            [1.05, 0.1],
            [1.3, 1.15],
            [1.36, 1.2],
            [1.28, 1.24],
            [1.16, 1.1],
            [0.98, 0.3],
            [0, 0.3],
          ],
          48,
        );
        mesh(
          b,
          new T.MeshPhysicalMaterial({
            color: '#d6dbe6',
            metalness: 0.9,
            roughness: 0.22,
            envMapIntensity: 1.2,
            side: 2,
          }),
          0,
          0,
          0.2,
          o,
        );
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4,
            r = 0.85 + (i % 3) * 0.1;
          const y = mesh(
            G.rond(0.32, 0.32, 0.32, 0.08),
            new T.MeshPhysicalMaterial({
              color: '#dff3ff',
              roughness: 0.1,
              transparent: true,
              opacity: 0.75,
              envMapIntensity: 0.8,
            }),
            Math.cos(a) * r,
            1.02 + (i % 2) * 0.08,
            0.2 + Math.sin(a) * r,
            o,
          );
          y.rotation.set(i, i * 2, i);
        }
        this.cam = [
          [0, 3.0, 10.8],
          [0, 2.4, 0],
        ];
      },
      async speel(c) {
        const { ui } = c,
          S = this,
          max = 6 + Math.floor(P.rnd(11));
        let n = 0,
          pot = 0,
          b = P.rnd() < 0.5 ? 0 : 1,
          druk = 0;
        const stop = P.loop((dt, t) => {
          S.f.rotation.z = Math.sin(t * (20 + druk * 26)) * druk * 0.035;
          S.f.scale.set(1 + druk * 0.07, 1 + Math.sin(t * 9) * druk * 0.015, 1 + druk * 0.07);
        });
        try {
          for (;;) {
            ui.midden(`<small>In de pot</small>${pot}`);
            const k = await ui.knoppen(
              [1, 2, 3].map((x) => ({ t: x + ' keer schudden', w: x })),
              { team: b, titel: 'durf je?' },
            );
            for (let i = 0; i < k; i++) {
              n++;
              pot += 40;
              ui.midden(`<small>In de pot</small>${pot}`);
              P.geluid.hup(Math.min(n, 12));
              P.geluid.sis();
              await P.tween(0.42, (e, q) => {
                S.f.position.y = 0.55 + Math.abs(Math.sin(q * 9.42)) * 0.55;
                S.f.rotation.x = Math.sin(q * 18) * 0.16;
              });
              druk = Math.min(1, n / 14 + (n >= max - 2 ? 0.1 : 0));
              S.k.position.y = 3.35 + Math.min(0.2, n * 0.013);
              if (n % 3 === 0) P.vonken({ n: 8, soort: 'nat', van: [0, 4.1, 0.2], kracht: 2, ouder: c.o, duur: 1 });
              if (n >= max) {
                P.geluid.knal();
                P.flits(0.7);
                P.schok(0.6);
                const ko = S.k;
                c.o.attach(ko);
                const p0 = ko.position.clone();
                los(
                  P.tween(
                    1.1,
                    (e, q) => {
                      ko.position.set(p0.x + q * 1.4, p0.y + q * 3.2 - q * q * 1.6, p0.z + q * 11);
                      ko.rotation.set(q * 14, 0, q * 9);
                    },
                    E.lin,
                  ),
                );
                for (let j = 0; j < 7; j++) {
                  P.vonken({
                    n: 60,
                    soort: 'nat',
                    van: [0, 4.0, 0.2],
                    kracht: 7,
                    omhoog: 1.1,
                    breed: 0.55,
                    ouder: c.o,
                    duur: 2.4,
                    maat: 1.5,
                  });
                  await P.wacht(0.12);
                }
                druk = 0;
                await ui.groot('Knal!', { duur: 1.2 });
                ui.midden(null);
                const s = {};
                s[b] = 3;
                return {
                  w: 1 - b,
                  poen: b ? [pot, 0] : [0, pot],
                  regel: `De pot van ${pot} gaat naar de overkant.`,
                  slok: s,
                };
              }
              await P.wacht(0.1);
            }
            b = 1 - b;
          }
        } finally {
          stop();
        }
      },
    },
    /* ---------------------------------------------------------------- 5 */
    {
      id: 'minder',
      naam: 'Wie doet het voor minder?',
      kleur: '#d9668f',
      soort: 'kamer',
      geenPrijs: 1,
      regels: [
        'Ollie heeft een opdracht en een mooi bedrag.',
        'Bied om de beurt lager, of zeg: doe het dan!',
        'Wie het laagste bod heeft, moet het doen.',
      ],
      toets: null,
      bouw(o) {
        const p = (this.p = grp(o, 0, 0, 0));
        mesh(G.cil(0.09, 0.12, 2.9), goud(), 0, 1.45, -0.2, p);
        mesh(G.cil(0.7, 0.8, 0.16, 36), lak('#c21c54'), 0, 0.08, -0.2, p);
        mesh(G.rond(4.2, 2.1, 0.3, 0.3), lak('#c21c54'), 0, 2.6, -0.1, p);
        mesh(G.rond(3.9, 1.8, 0.1, 0.24), lak('#fff6e6'), 0, 2.6, 0.08, p);
        this.d = document.createElement('canvas');
        this.d.width = 900;
        this.d.height = 380;
        this.t = new T.CanvasTexture(this.d);
        this.t.colorSpace = T.SRGBColorSpace;
        mesh(G.vlak(3.7, 1.56), new T.MeshBasicMaterial({ map: this.t, transparent: true }), 0, 2.6, 0.16, p, false);
        this.schrijf = (x) => {
          const c = this.d.getContext('2d');
          c.clearRect(0, 0, 900, 380);
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillStyle = '#b8123f';
          c.font = '300px Bagel';
          c.fillText(x, 450, 205);
          this.t.needsUpdate = true;
        };
        this.schrijf('?');
        this.cam = [
          [0, 3.3, 11.4],
          [0, 2.95, 0],
        ];
      },
      async speel(c) {
        const { ui } = c,
          S = this,
          [tk, bd] = c.pak('MINDER');
        let bod = +bd || 500,
          wie = -1,
          b = P.rnd() < 0.5 ? 0 : 1;
        ui.kaart({ titel: 'De opdracht', kleur: '#c21c54', ikoon: 'klus', tekst: tk, klein: 1 });
        S.schrijf(bod);
        P.geluid.kassa();
        await P.wacht(0.6);
        for (;;) {
          const o = [];
          if (wie >= 0)
            o.push({ t: 'Doe het dan!', sub: `${c.kleurnaam(1 - b)} moet het doen`, w: 'dan', cls: 'goud' });
          if (wie < 0) o.push({ t: 'Voor ' + bod, w: bod });
          [50, 100].forEach((x) => {
            if (bod - x >= 50) o.push({ t: 'Voor ' + (bod - x), w: bod - x });
          });
          const k = await ui.knoppen(o, { team: b, titel: wie < 0 ? 'jullie openen' : 'lager of niet?' });
          if (k === 'dan') break;
          bod = k;
          wie = b;
          S.schrijf(bod);
          P.geluid.munt();
          los(
            P.tween(0.4, (e) => {
              S.p.scale.setScalar(1 + Math.sin(e * 3.1416) * 0.07);
            }),
          );
          ui.badge(b, 'Bod ' + bod);
          ui.badge(1 - b, null);
          if (bod <= 50) break;
          b = 1 - b;
        }
        await ui.groot(c.team(wie).naam, { sub: 'doen het voor ' + bod, duur: 2, cls: wie ? 'b' : 'r' });
        const g = await ui.knoppen(
          [
            { t: 'Gelukt!', w: 1, cls: 'groen' },
            { t: 'Mislukt', w: 0 },
          ],
          { titel: 'Is het gelukt?', gast: 1 },
        );
        const poen = [0, 0],
          slok = {};
        if (g) {
          poen[wie] = bod;
          slok[1 - wie] = 1;
        } else {
          poen[1 - wie] = 100;
          slok[wie] = 3;
        }
        ui.kaart(null);
        return {
          w: g ? wie : 1 - wie,
          poen,
          slok,
          regel: g ? 'Netjes gedaan. Dat is ' + bod + ' poen.' : 'Niet gelukt. De overkant krijgt honderd.',
        };
      },
    },
    /* ---------------------------------------------------------------- 6 */
    {
      id: 'mep',
      naam: 'Mep de rat',
      kleur: '#8b6fb0',
      soort: 'scherm',
      regels: [
        'Zie je Rinus? Druk als eerste.',
        'Sla je Ollie, dan ben je een punt kwijt.',
        'Wie vijf keer raak slaat, wint.',
      ],
      toets: ['A', 'L'],
      regelsTel: [
        'Zie je Rinus? Mep op je telefoon op het goede gat.',
        'Sla je Ollie, dan is je team een punt kwijt.',
        'Het team dat tien keer raak slaat, wint.',
      ],
      bouw(o) {
        this.gat = [-2.5, 0, 2.5].map((x, i) => {
          const g = grp(o, x, 0, i === 1 ? 0.9 : 0);
          mesh(
            G.draai(
              [
                [0.95, 0],
                [1.02, 0.1],
                [1.08, 0.6],
                [1.02, 1.12],
                [1.06, 1.18],
                [1, 1.24],
                [0.86, 1.2],
                [0.84, 0.3],
                [0, 0.3],
              ],
              40,
            ),
            mat('#a8653a', { roughness: 0.6, clearcoat: 0.4 }),
            0,
            0,
            0,
            g,
          );
          [0.25, 0.95].forEach((y) => (mesh(G.ring(1.06, 0.055, 44), goud(), 0, y, 0, g).rotation.x = 1.571));
          const r = P.maakRat({});
          r.groep.scale.setScalar(1.35);
          r.houding = 'juich';
          r.groep.visible = false;
          g.add(r.groep);
          const b = P.oliebol(0.72, g, 0, 0, 0);
          [-1, 1].forEach((m) => {
            mesh(G.bol(), lak('#fff'), m * 0.3, 0.12, 0.9, b).scale.set(0.2, 0.26, 0.12);
            mesh(G.bol(), lak('#24101a'), m * 0.28, 0.12, 1, b).scale.set(0.1, 0.13, 0.06);
          });
          b.visible = false;
          return { g, r, b };
        });
        this.ham = [0, 1].map((i) => {
          const h = grp(o, 0, 0, 0);
          mesh(G.cil(0.09, 0.1, 2), mat('#d99a5b'), 0, -1, 0, h);
          const k = mesh(G.cil(0.5, 0.5, 1.15, 32), lak(P.KLEUR[i]), 0, 0, 0, h);
          k.rotation.z = 1.571;
          [-1, 1].forEach((m) => {
            const q = mesh(G.ring(0.5, 0.06, 32), goud(), m * 0.57, 0, 0, h);
            q.rotation.y = 1.571;
          });
          h.visible = false;
          return h;
        });
        this.cam = [
          [0, 4.1, 10.6],
          [0, 1.7, 0],
        ];
      },
      async speel(c) {
        const { ui } = c,
          S = this,
          pt = [0, 0],
          blok = [0, 0];
        [0, 1].forEach((i) => ui.badge(i, '0'));
        ui.hint(
          c.tel
            ? 'Mep op je telefoon: links, midden of rechts'
            : '<b class="r">A</b> rood mept &nbsp;&nbsp; blauw mept <b class="b">L</b>',
        );
        const doel = c.tel ? 10 : 5,
          rust = {};
        await ui.aftellen();
        let nu = null,
          eerder = -1;
        const mep = (i, q) => {
          const h = S.ham[i];
          h.visible = true;
          const x = q ? q.g.position.x : (i ? 4 : -4) * 0.7,
            z = q ? q.g.position.z : 1.6;
          P.los(
            P.tween(
              0.34,
              (e, k) => {
                h.position.set(x + (i ? 0.9 : -0.9) * (1 - k) * 1.2, P.lerp(4.2, 2.35, k < 0.4 ? k * 2.5 : 1), z + 0.5);
                h.rotation.z = (i ? -1 : 1) * P.lerp(1.3, -0.1, k < 0.4 ? k * 2.5 : 1);
                if (k >= 1) h.visible = false;
              },
              E.lin,
            ),
          );
        };
        const raak = (i, gat, wie) => {
          if (wie !== undefined ? P.t < (rust[wie] || 0) : P.t < blok[i]) return;
          if (!nu || nu.weg || (gat !== null && S.gat[gat] !== nu.q)) {
            if (wie !== undefined) rust[wie] = P.t + 0.7;
            else blok[i] = P.t + 0.7;
            mep(i, gat === null ? null : S.gat[gat]);
            P.geluid.klop(0.5);
            return;
          }
          nu.weg = 1;
          mep(i, nu.q);
          P.geluid.boem();
          P.schok(0.25);
          if (nu.rat) {
            pt[i]++;
            P.geluid.piep();
            c.pionBlij(i);
            P.vonken({
              n: 18,
              van: [nu.q.g.position.x, 2.6, nu.q.g.position.z + 0.6],
              kracht: 3,
              ouder: c.o,
              duur: 1.2,
            });
          } else {
            pt[i] = Math.max(0, pt[i] - 1);
            P.geluid.fout();
            los(ui.groot('Dat was Ollie!', { duur: 0.8, cls: i ? 'b' : 'r' }));
          }
          ui.badge(i, pt[i]);
        };
        const af1 = ui.toets((k) => {
            const i = k === 'a' ? 0 : k === 'l' ? 1 : -1;
            if (i >= 0 && !c.tel) raak(i, null);
          }),
          af2 = c.tel
            ? P.tel.toon(
                'spelers',
                () => ({ k: 'drie', titel: 'Mep de rat!', namen: ['Links', 'Midden', 'Rechts'] }),
                (s, w) => {
                  if (w >= 0 && w < 3) raak(s >> 1, w, s);
                },
              )
            : () => {},
          af = () => {
            af1();
            af2();
          };
        try {
          let r = 0;
          while (Math.max(...pt) < doel && r < 45) {
            r++;
            await P.wacht(P.rnd(0.5, 1.7));
            let k;
            do k = Math.floor(P.rnd(3));
            while (k === eerder && P.rnd() < 0.7);
            eerder = k;
            const q = S.gat[k],
              rat = P.rnd() < 0.7,
              m = rat ? q.r.groep : q.b;
            const mijn = (nu = { q, rat, weg: 0 });
            const m0s = rat ? 1.35 : 0.72;
            m.scale.setScalar(m0s);
            m.visible = true;
            P.geluid.plop();
            await P.tween(
              0.12,
              (e) => {
                m.position.y = P.lerp(rat ? -0.6 : 0.3, rat ? 0.82 : 1.7, e);
              },
              E.uit,
            );
            const lang = Math.max(0.65, 1.25 - r * 0.035);
            let t = 0;
            while (t < lang && !mijn.weg) {
              await P.wacht(0.05);
              t += 0.05;
            }
            const raak = mijn.weg;
            mijn.weg = 1;
            nu = null;
            if (raak) {
              await P.wacht(0.12);
              await P.tween(0.12, (e) => m.scale.set(m0s * (1 + e * 0.3), m0s * (1 - e * 0.6), m0s * (1 + e * 0.3)));
              await P.wacht(0.3);
            }
            await P.tween(0.12, (e) => {
              m.position.y = P.lerp(rat ? 0.82 : 1.7, rat ? -0.6 : 0.3, e);
            });
            m.visible = false;
          }
        } finally {
          af();
        }
        const w = pt[0] === pt[1] ? 'gelijk' : pt[0] > pt[1] ? 0 : 1;
        return { w, regel: `Het werd ${Math.max(...pt)} tegen ${Math.min(...pt)}.` };
      },
    },
    /* ---------------------------------------------------------------- 7 */
    {
      id: 'regen',
      naam: 'Geldregen',
      kleur: '#3fa06f',
      soort: 'scherm',
      regels: [
        'Er vallen munten in de pot.',
        'Overleg zachtjes en roep op drie tegelijk jullie schatting.',
        'Dichtst bij het echte aantal wint.',
      ],
      toets: null,
      regelsTel: [
        'Er vallen munten in de pot.',
        'Tik je schatting in op je telefoon. Ieder voor zich.',
        'De beste schatting van je team telt.',
      ],
      bouw(o) {
        const p = (this.p = grp(o, 0, 0.3, 0.2));
        mesh(G.cil(1.75, 1.9, 0.3, 56), goud(), 0, -0.15, 0, p);
        this.glas = mesh(
          G.draai(
            [
              [0, 0.02],
              [1.5, 0.02],
              [1.66, 0.2],
              [1.7, 1],
              [1.66, 2.6],
              [1.45, 2.95],
              [1.5, 3.05],
            ],
            56,
          ),
          new T.MeshPhysicalMaterial({
            color: '#e8fbff',
            roughness: 0.03,
            transparent: true,
            opacity: 0.07,
            side: 2,
            depthWrite: false,
            envMapIntensity: 0.8,
          }),
          0,
          0,
          0,
          p,
          false,
        );
        this.glas.renderOrder = 5;
        mesh(G.ring(1.5, 0.07, 56), goud(), 0, 3.05, 0, p).rotation.x = 1.571;
        this.cam = [
          [0, 3.4, 11],
          [0, 2.35, 0],
        ];
      },
      async speel(c) {
        const { ui } = c,
          S = this,
          n = 45 + Math.floor(P.rnd(96));
        await ui.aftellen();
        const im = new T.InstancedMesh(P.muntgeo(), goud(), n),
          h = new T.Object3D(),
          st = [];
        im.castShadow = true;
        im.frustumCulled = false;
        S.p.add(im);
        for (let i = 0; i < n; i++) {
          const laag = Math.floor(i / 34),
            a = i * 2.39996,
            r = Math.sqrt(((i % 34) + 0.5) / 34) * 1.28;
          st.push({
            t: (i / n) * 6.2 + P.rnd(0.1),
            x: Math.cos(a) * r,
            z: Math.sin(a) * r,
            y: 0.16 + laag * 0.27 + P.rnd(0.12),
            r: P.rnd(6),
            s: P.rnd(-0.5, 0.5),
            k: 0,
            x0: P.rnd(-0.8, 0.8),
          });
        }
        const mt = 1.32;
        P.geluid.trom(6);
        await P.tween(
          7.4,
          (e, k) => {
            const t = k * 7.4;
            st.forEach((q, i) => {
              const d = P.klem((t - q.t) / 0.85);
              if (d >= 1 && !q.k) {
                q.k = 1;
                if (i % 2) P.geluid.munt();
              }
              h.position.set(P.lerp(q.x0, q.x, d), d >= 1 ? q.y : P.lerp(8, q.y, d * d), P.lerp(0, q.z, d));
              h.rotation.set(1.571 + q.s + (1 - d) * 9, q.r, (1 - d) * 7);
              h.scale.setScalar(d <= 0 ? 0.001 : mt);
              h.updateMatrix();
              im.setMatrixAt(i, h.matrix);
            });
            im.instanceMatrix.needsUpdate = true;
          },
          E.lin,
        );
        const doek = mesh(
          G.draai(
            [
              [1.95, 0],
              [1.9, 1.6],
              [1.75, 3.1],
              [1.2, 3.45],
              [0, 3.5],
            ],
            40,
          ),
          mat('#b3173f', { roughness: 0.7, sheen: 1, side: 2 }),
          0,
          5,
          0,
          S.p,
        );
        P.geluid.woesj();
        await P.tween(
          0.7,
          (e) => {
            doek.position.y = P.lerp(6, -0.1, e);
          },
          E.in,
        );
        let g,
          los1 = null;
        if (c.tel) {
          los1 = await P.tel.ieder('spelers', () => ({ k: 'getal', titel: 'Hoeveel munten?' }), {
            tijd: 40,
            woord: 'geschat',
          });
          g = [0, 1].map(
            (i) =>
              P.tel
                .wie(i)
                .filter((s) => s in los1)
                .map((s) => los1[s])
                .sort((a, b) => Math.abs(a - n) - Math.abs(b - n))[0] ?? 0,
          );
        } else {
          await ui.groot('Eén, twee, drie!', { sub: 'Roep tegelijk jullie getal', duur: 2 });
          g = await ui.getallen('Hoeveel munten?');
        }
        P.geluid.trom(1.2);
        await P.wacht(1.2);
        los(
          P.tween(0.7, (e) => {
            doek.position.y = P.lerp(-0.1, 8, e);
          }),
        );
        for (let i = 0; i <= 20; i++) {
          ui.midden(`<small>Het zijn er</small>${Math.round(n * E.uit(i / 20))}`);
          await P.wacht(0.05);
        }
        P.geluid.kassa();
        [0, 1].forEach((i) => ui.badge(i, g[i]));
        if (los1)
          ui.hint(
            Object.keys(los1)
              .map((s) => `<span class="${s > 1 ? 'b' : 'r'}tk">${ui.esc(P.tel.naam(s))} ${los1[s]}</span>`)
              .join(' &nbsp; '),
          );
        await P.wacht(los1 ? 3.2 : 1.7);
        ui.hint(null);
        ui.midden(null);
        const d = g.map((x) => Math.abs(x - n));
        if (d[0] === 0 && d[1] === 0) return { w: 'beide', regel: 'Allebei precies goed. Ongelooflijk.' };
        if (Math.max(...d) <= 5) return { w: 'beide', regel: 'Allebei hooguit vijf ernaast!' };
        if (d[0] === d[1]) return { w: 'gelijk', regel: 'Precies even ver ernaast.' };
        const w = d[0] < d[1] ? 0 : 1;
        return {
          w,
          regel: d[w] ? `Ze zaten er ${d[w]} naast.` : 'Precies goed geschat!',
          poen: d[w] ? null : w ? [0, 200] : [200, 0],
        };
      },
    },
    /* ---------------------------------------------------------------- 8 */
    {
      id: 'gejat',
      naam: 'Wat is er gejat?',
      kleur: '#5a78c4',
      soort: 'scherm',
      regels: [
        'Kijk zes tellen goed naar de tafel.',
        'Het licht gaat uit en Rinus neemt iets mee.',
        'Druk en roep wat er weg is. Fout? Dan is het punt voor de ander.',
      ],
      toets: ['A', 'L'],
      regelsTel: [
        'Kijk zes tellen goed naar de tafel.',
        'Het licht gaat uit en Rinus neemt iets mee.',
        'Kies op je telefoon wat er weg is. De snelste goede wint het punt.',
      ],
      bouw(o) {
        const t = tafel(o, 8.6, 3.2, 1.0, '#c21c54');
        t.position.z = 0.2;
        const D = G.doos(),
          M = (g, k, x = 0, y = 0, z = 0, q = null, s = 1) => {
            const m = mesh(g, typeof k === 'string' ? lak(k) : k, x, y, z, q);
            if (s !== 1) Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
            return m;
          };
        const maak = {
          'De kaars': (g) => {
            M(G.cil(0.2, 0.22, 0.08), goud(), 0, 0.04, 0, g);
            M(G.cil(0.1, 0.1, 0.6), '#fff2dc', 0, 0.36, 0, g);
            M(G.bol(), '#ffb84a', 0, 0.77, 0, g, [0.05, 0.11, 0.05]);
          },
          'Het cadeau': (g) => {
            M(D, '#18a07c', 0, 0.28, 0, g, [0.56, 0.56, 0.56]);
            M(D, '#ffd34d', 0, 0.28, 0, g, [0.12, 0.58, 0.58]);
            M(D, '#ffd34d', 0, 0.28, 0, g, [0.58, 0.58, 0.12]);
            [-1, 1].forEach((m) => {
              const r = M(G.ring(0.12, 0.04), '#ffd34d', m * 0.11, 0.62, 0, g);
              r.rotation.z = m * 0.5;
            });
          },
          'De wekker': (g) => {
            M(G.cil(0.3, 0.3, 0.16, 32), '#2b86dd', 0, 0.36, 0, g).rotation.x = 1.571;
            const f = nummerbord('XII', '#24101a', '#fff', 0.25);
            f.position.set(0, 0.36, 0.09);
            g.add(f);
            [-1, 1].forEach((m) => {
              M(G.bol(), goud(), m * 0.17, 0.66, 0, g, 0.1);
              M(G.capsule(0.035, 0.1), goud(), m * 0.16, 0.08, 0, g).rotation.z = m * 0.4;
            });
          },
          'De kroon': (g) => {
            M(G.cil(0.3, 0.27, 0.22, 32), goud(), 0, 0.13, 0, g);
            for (let i = 0; i < 6; i++) {
              const a = i * 1.047;
              M(G.kegel(0.09, 0.26, 12), goud(), Math.sin(a) * 0.25, 0.35, Math.cos(a) * 0.25, g);
              M(G.bol(12), i % 2 ? '#e8304f' : '#2b86dd', Math.sin(a) * 0.26, 0.5, Math.cos(a) * 0.26, g, 0.045);
            }
          },
          'De cactus': (g) => {
            M(
              G.draai([
                [0, 0],
                [0.16, 0],
                [0.22, 0.26],
                [0, 0.26],
              ]),
              '#d9583f',
              0,
              0,
              0,
              g,
            );
            M(G.capsule(0.13, 0.36), '#2fa56a', 0, 0.54, 0, g);
            const a = M(G.capsule(0.065, 0.13), '#2fa56a', 0.22, 0.56, 0, g);
            void a;
            M(G.bol(12), '#ff8fb0', 0, 0.88, 0, g, 0.07);
          },
          'De badeend': (g) => {
            M(G.bol(), '#ffce3a', 0, 0.2, 0, g, [0.3, 0.2, 0.24]);
            M(G.bol(), '#ffce3a', 0.16, 0.46, 0, g, 0.17);
            M(G.kegel(0.07, 0.15, 14), '#ff7a2e', 0.36, 0.44, 0, g).rotation.z = -1.571;
            M(G.bol(10), '#24101a', 0.27, 0.51, 0.1, g, 0.025);
            M(G.kegel(0.1, 0.2, 14), '#ffce3a', -0.28, 0.3, 0, g).rotation.z = 0.9;
          },
          'De mok': (g) => {
            M(
              G.draai([
                [0, 0],
                [0.21, 0],
                [0.22, 0.42],
                [0.19, 0.42],
                [0.18, 0.06],
                [0, 0.06],
              ]),
              '#e8304f',
              0,
              0,
              0,
              g,
            );
            M(G.ring(0.12, 0.035), '#e8304f', 0.26, 0.22, 0, g);
            M(G.schijf(0.19), mat('#5a2f1c'), 0, 0.36, 0, g).rotation.x = -1.571;
          },
          'De oliebol': (g) => {
            M(
              G.draai([
                [0, 0.02],
                [0.34, 0.02],
                [0.4, 0.08],
                [0.36, 0.06],
                [0, 0.05],
              ]),
              '#fff',
              0,
              0,
              0,
              g,
            );
            P.oliebol(0.27, g, 0, 0.32, 0);
          },
          'De bal': (g) => {
            const b = M(
              G.bol(),
              new T.MeshPhysicalMaterial({
                map: P.doek(256, 128, (c, w, h) => {
                  ['#e8304f', '#fff', '#2b86dd', '#ffd34d', '#fff', '#18a07c'].forEach((k, i) => {
                    c.fillStyle = k;
                    c.fillRect((i * w) / 6, 0, w / 6 + 1, h);
                  });
                }),
                roughness: 0.3,
                clearcoat: 0.6,
              }),
              0,
              0.3,
              0,
              g,
              0.3,
            );
            b.rotation.z = 0.4;
          },
          'Het glas bubbels': (g) => {
            M(
              G.draai([
                [0, 0],
                [0.17, 0],
                [0.16, 0.03],
                [0.03, 0.06],
                [0.025, 0.36],
                [0, 0.36],
              ]),
              '#ffffff',
              0,
              0,
              0,
              g,
            );
            M(
              G.draai([
                [0, 0.36],
                [0.09, 0.44],
                [0.12, 0.84],
                [0, 0.84],
              ]),
              '#ffd66b',
              0,
              0,
              0,
              g,
            );
          },
          'De cd': (g) => {
            const s = M(
              G.cil(0.33, 0.33, 0.025, 44),
              mat('#cfd6ff', { metalness: 0.9, roughness: 0.12, envMapIntensity: 1.6 }),
              0,
              0.34,
              0,
              g,
            );
            s.rotation.x = 1.35;
            M(G.cil(0.06, 0.06, 0.035, 20), '#c21c54', 0, 0.345, 0.01, g).rotation.x = 1.35;
          },
          'De dobbelsteen': (g) => {
            const d = M(G.rond(0.44, 0.44, 0.44, 0.08), '#fff6e6', 0, 0.22, 0, g);
            d.rotation.y = 0.5;
            [
              [0, 0],
              [-0.11, 0.11],
              [0.11, -0.11],
            ].forEach(([x, z]) => M(G.cil(0.045, 0.045, 0.01, 14), '#e8304f', x, 0.445, z, g));
          },
          'De telefoon': (g) => {
            const q = grp(g, 0, 0.3, 0);
            q.rotation.x = -0.25;
            M(G.rond(0.32, 0.58, 0.05, 0.06), '#24101a', 0, 0, 0, q);
            M(G.vlak(0.27, 0.5), '#7fd0ff', 0, 0, 0.03, q);
          },
          'De sleutel': (g) => {
            const q = grp(g, 0, 0.3, 0);
            q.rotation.z = 0.5;
            M(G.ring(0.13, 0.045), goud(), 0, 0.2, 0, q);
            M(G.cil(0.04, 0.04, 0.42), goud(), 0, -0.1, 0, q);
            M(D, goud(), 0.07, -0.25, 0, q, [0.13, 0.05, 0.05]);
            M(D, goud(), 0.06, -0.16, 0, q, [0.1, 0.05, 0.05]);
          },
          'De paddenstoel': (g) => {
            M(
              G.draai([
                [0, 0],
                [0.14, 0],
                [0.1, 0.2],
                [0.12, 0.36],
                [0, 0.36],
              ]),
              '#fff6e6',
              0,
              0,
              0,
              g,
            );
            M(new T.SphereGeometry(0.32, 28, 14, 0, 6.2832, 0, 1.6), '#e8304f', 0, 0.34, 0, g);
            [
              [0, 0.66, 0],
              [0.18, 0.57, 0.16],
              [-0.2, 0.54, 0.14],
              [0, 0.5, 0.28],
            ].forEach((p) => M(G.bol(10), '#fff', ...p, g, 0.05));
          },
        };
        this.maak = maak;
        this.namen = Object.keys(maak);
        this.rat = P.maakRat({ zak: 1 });
        this.rat.groep.scale.setScalar(1.3);
        this.rat.groep.visible = false;
        o.add(this.rat.groep);
        mesh(G.rond(8, 0.62, 1.05, 0.08), lak('#a3163f'), 0, 1.31, -0.85, o);
        mesh(G.rond(8.1, 0.08, 1.15, 0.03), goud(), 0, 1.6, -0.85, o);
        this.vak = grp(o, 0, 1.0, 0.2);
        this.cam = [
          [0, 4.4, 9.6],
          [0, 1.45, 0],
        ];
      },
      async speel(c) {
        const { ui, th } = c,
          S = this,
          pt = [0, 0];
        [0, 1].forEach((i) => ui.badge(i, '0'));
        for (let ronde = 0; ronde < 3 && Math.max(...pt) < 2; ronde++) {
          while (S.vak.children.length) S.vak.remove(S.vak.children[0]);
          const n = 8 + ronde * 2,
            k = P.schud(S.namen).slice(0, n),
            pl = (i) => {
              const per = n / 2;
              const a = i < per;
              return [(((i % per) - (per - 1) / 2 + (a ? -0.2 : 0.2)) * 7.2) / per, a ? 0.62 : 0, a ? -0.95 : 0.62];
            },
            it = k.map((nm, i) => {
              const g = grp(S.vak, ...pl(i));
              S.maak[nm](g);
              g.scale.setScalar(0.01);
              g.rotation.y = P.rnd(-0.4, 0.4);
              los(
                P.wacht(i * 0.07).then(() => {
                  P.geluid.plop();
                  return P.tween(0.3, (e) => g.scale.setScalar(Math.max(0.01, (n > 8 ? 1.15 : 1.35) * e)), E.terug);
                }),
              );
              return { nm, g };
            });
          await P.wacht(n * 0.07 + 0.3);
          for (let s = 6 + ronde; s > 0; s--) {
            ui.klok(s);
            P.geluid.tik();
            await P.wacht(1);
          }
          ui.klok(null);
          if (!ronde) los(c.kort('lichtuit', { st: 'slim' }));
          await th.dim(0.012, 0.25);
          const weg = Math.floor(P.rnd(n)),
            r = S.rat;
          r.groep.visible = true;
          r.groep.position.set(-7.5, 0, 2.6);
          r.groep.rotation.y = 1.571;
          r.loop = 1;
          P.geluid.jat();
          await P.tween(
            1.6,
            (e, q) => {
              r.groep.position.x = P.lerp(-7.5, 7.5, q);
              if (q > 0.5 && it[weg].g.visible) {
                it[weg].g.visible = false;
                P.geluid.lach();
              }
            },
            E.lin,
          );
          r.groep.visible = false;
          r.loop = 0;
          const blijf = it.filter((_, i) => i !== weg);
          if (ronde) {
            P.schud(blijf.map((q) => q.g.position.clone())).forEach((p, i) => blijf[i].g.position.copy(p));
          } else {
            /* gat dichtschuiven */ blijf.forEach((q, i) =>
              q.g.position.set(...pl(i + (i >= Math.ceil((n - 1) / 2) ? 1 : 0))),
            );
          }
          await P.wacht(0.3);
          await th.dim(1, 0.2);
          const toon = async () => {
            it[weg].g.visible = true;
            it[weg].g.position.set(0, 1.6, 1.4);
            it[weg].g.scale.setScalar(0.01);
            P.geluid.goed();
            los(
              P.tween(
                0.5,
                (e) => {
                  it[weg].g.scale.setScalar(Math.max(0.01, 2.1 * e));
                },
                E.terug,
              ),
            );
            await ui.groot(k[weg] + '!', { duur: 1.7 });
          };
          if (c.tel) {
            const op = P.schud([...k]);
            ui.hint('Wat is er weg? Kies op je telefoon.');
            const w = await P.tel.eerste(
              'spelers',
              () => ({ k: 'knoppen', titel: 'Wat is er weg?', knoppen: op.map((q) => ({ t: q })) }),
              (q) => op[q] === k[weg],
              { tijd: 20, fout: (s) => ui.hint(ui.esc(P.tel.naam(s)) + ' heeft het fout') },
            );
            ui.hint(w === null ? 'Niemand had het goed' : ui.esc(P.tel.naam(w)) + ' was de snelste!');
            await toon();
            ui.hint(null);
            if (w !== null) {
              const p = w >> 1;
              pt[p]++;
              c.pionBlij(p);
              ui.badge(p, pt[p]);
            }
            continue;
          }
          ui.hint('Weet je het? <b class="r">A</b> rood &nbsp; blauw <b class="b">L</b>');
          const b = await ui.buzz(['a', 'l'], 25);
          ui.hint(null);
          if (!b) {
            await toon();
            continue;
          }
          P.geluid.buzz(b.i);
          await ui.knoppen([{ t: 'Laat het antwoord zien', w: 1 }], { team: b.i, titel: 'roep het!' });
          await toon();
          const g = await ui.knoppen(
            [
              { t: 'Goed', w: 1, cls: 'groen' },
              { t: 'Fout', w: 0 },
            ],
            { titel: 'Hadden ze het goed?', gast: 1 },
          );
          const p = g ? b.i : 1 - b.i;
          pt[p]++;
          c.pionBlij(p);
          ui.badge(p, pt[p]);
        }
        return {
          w: pt[0] === pt[1] ? (pt[0] ? 'gelijk' : 'geen') : pt[0] > pt[1] ? 0 : 1,
          regel: `Het werd ${Math.max(...pt)} tegen ${Math.min(...pt)}.`,
        };
      },
    },
    /* ---------------------------------------------------------------- 9 */
    {
      id: 'vangen',
      naam: 'Oliebollenregen',
      kleur: '#3f9fb0',
      soort: 'scherm',
      regels: [
        'Eén van jullie doet links, de ander rechts.',
        'Oliebol is één punt, een gouden is er drie.',
        'Een rotje kost twee punten.',
      ],
      toets: ['A  D', '←  →'],
      regelsTel: [
        'De één kan alleen naar links, de ander alleen naar rechts.',
        'Een oliebol is één punt, een gouden is er drie.',
        'Een rotje kost twee punten.',
      ],
      bouw(o) {
        this.m = [0, 1].map((i) => {
          const g = grp(o, i ? 2 : -2, 0, 0.8 + i * 0.0);
          const p = P.maakPion(i);
          p.groep.scale.setScalar(1.75);
          g.add(p.groep);
          const b = grp(g, 0, 1.55, 0);
          mesh(
            G.draai(
              [
                [0, 0],
                [0.55, 0],
                [0.78, 0.5],
                [0.84, 0.52],
                [0.8, 0.58],
                [0.7, 0.5],
                [0.5, 0.08],
                [0, 0.08],
              ],
              28,
            ),
            mat('#d99a5b', { roughness: 0.85 }),
            0,
            0,
            0,
            b,
          );
          [0.16, 0.34].forEach(
            (y) => (mesh(G.ring(0.6 + y * 0.4, 0.035, 30), lak(P.KLEUR[i]), 0, y, 0, b).rotation.x = 1.571),
          );
          return { g, p, b, v: 0, bots: 0 };
        });
        this.cam = [
          [0, 4.0, 12.9],
          [0, 2.75, 0],
        ];
        this.geenPodia = 1;
      },
      async speel(c) {
        const { ui } = c,
          S = this,
          pt = [0, 0],
          neer = {},
          dingen = [];
        [0, 1].forEach((i) => ui.badge(i, '0'));
        ui.hint(
          c.tel
            ? 'Hou je knop op je telefoon ingedrukt'
            : 'Rood <b class="r">A</b><b class="r">D</b> &nbsp;&nbsp; Blauw <b class="b">←</b><b class="b">→</b>',
        );
        const druk = [{}, {}],
          af2 = c.tel
            ? P.tel.toon(
                'spelers',
                (s) => {
                  const m = P.tel.hier(s >> 1),
                    links = !(s & 1);
                  return {
                    k: 'duw',
                    titel: m.length > 1 ? 'Samen sturen!' : 'Vangen maar!',
                    kanten: m.length > 1 ? [links ? 'links' : 'rechts'] : ['links', 'rechts'],
                  };
                },
                () => {},
                {
                  druk: (s, k, a) => {
                    druk[s >> 1][k] = a;
                  },
                },
              )
            : () => {};
        await ui.aftellen();
        ui.hint(null);
        const af1 = ui.toets((k, op) => {
            neer[k] = !op;
          }, true),
          af = () => {
            af1();
            af2();
          },
          duur = 40;
        const telR = (i) => (druk[i].rechts ? 1 : 0) - (druk[i].links ? 1 : 0);
        let vol = 0,
          laatst = 99;
        try {
          await P.tween(
            duur,
            (e, k) => {
              const t = k * duur,
                dt = Math.min(0.05, P.dtNu);
              if (Math.ceil(duur - t) !== laatst) {
                laatst = Math.ceil(duur - t);
                ui.klok(laatst);
                if (laatst <= 5) P.geluid.tik(1.4);
              }
              S.m.forEach((q, i) => {
                const r = c.tel
                  ? telR(i)
                  : i
                    ? (neer.arrowright ? 1 : 0) - (neer.arrowleft ? 1 : 0)
                    : (neer.d ? 1 : 0) - (neer.a ? 1 : 0);
                q.bots = Math.max(0, q.bots - dt);
                q.v += ((q.bots ? 0 : r * 8.4) - q.v) * Math.min(1, dt * 11);
                q.g.position.x = P.klem(q.g.position.x + q.v * dt, -5.4, 5.4);
                q.g.rotation.z = -q.v * 0.025;
                q.p.groep.rotation.y = q.v * 0.11;
                q.p.blij = Math.abs(q.v) > 1 ? 0.5 : 0;
              });
              const [a, b] = S.m,
                d = b.g.position.x - a.g.position.x;
              if (Math.abs(d) < 1.35) {
                const s = ((d < 0 ? -1 : 1) * (1.35 - Math.abs(d))) / 2;
                a.g.position.x -= s;
                b.g.position.x += s;
                const v = a.v;
                a.v = b.v * 0.7;
                b.v = v * 0.7;
              }
              vol -= dt;
              if (vol < 0 && t < duur - 1.5) {
                vol = P.lerp(0.62, 0.25, k);
                const x = Math.random(),
                  soort = x < 0.2 ? 'rotje' : x < 0.3 ? 'goud' : 'bol',
                  g = grp(c.o, P.rnd(-5.2, 5.2), 7.6, 0.8);
                if (soort === 'rotje') {
                  const r = mesh(G.cil(0.17, 0.17, 0.7, 18), lak('#e8304f'), 0, 0, 0, g);
                  void r;
                  mesh(G.cil(0.175, 0.175, 0.1, 18), goud(), 0, 0.22, 0, g);
                  mesh(G.bol(10), P.gloei('#ffc64a', 2), 0, 0.5, 0, g, false).scale.setScalar(0.09);
                } else {
                  P.oliebol(soort === 'goud' ? 0.4 : 0.32, g);
                  if (soort === 'goud') {
                    g.traverse((m) => {
                      if (m.isMesh) m.material = goud();
                    });
                    P.gloed('#ffd34d', 1.8, 0.6, g);
                  }
                }
                dingen.push({ g, soort, v: P.rnd(3, 4) + k * 2.4, r: P.rnd(-3, 3) });
              }
              for (let i = dingen.length - 1; i >= 0; i--) {
                const q = dingen[i];
                q.v += 2.2 * dt;
                q.g.position.y -= q.v * dt;
                q.g.rotation.z += q.r * dt;
                q.g.rotation.x += q.r * 0.7 * dt;
                let weg = q.g.position.y < 0.3;
                for (let j = 0; j < 2 && !weg; j++) {
                  const m = S.m[j];
                  if (
                    !m.bots &&
                    q.g.position.y < 2.25 &&
                    q.g.position.y > 1.4 &&
                    Math.abs(q.g.position.x - m.g.position.x) < 0.85
                  ) {
                    weg = true;
                    if (q.soort === 'rotje') {
                      pt[j] = Math.max(0, pt[j] - 2);
                      m.bots = 0.9;
                      P.geluid.boem();
                      P.schok(0.35);
                      P.vonken({ n: 26, van: [q.g.position.x, 2, 1], kracht: 4, ouder: c.o, duur: 1.1 });
                    } else {
                      pt[j] += q.soort === 'goud' ? 3 : 1;
                      q.soort === 'goud' ? P.geluid.kassa() : P.geluid.hup(pt[j] % 8);
                      los(
                        P.tween(0.2, (z) => {
                          m.b.scale.set(
                            1 + Math.sin(z * 3.14) * 0.16,
                            1 - Math.sin(z * 3.14) * 0.2,
                            1 + Math.sin(z * 3.14) * 0.16,
                          );
                        }),
                      );
                    }
                    ui.badge(j, pt[j]);
                  }
                }
                if (weg) {
                  if (q.g.position.y < 0.4 && q.soort === 'rotje') P.geluid.klop(0.4);
                  c.o.remove(q.g);
                  dingen.splice(i, 1);
                }
              }
            },
            E.lin,
          );
        } finally {
          af();
        }
        ui.klok(null);
        return {
          w: pt[0] === pt[1] ? 'gelijk' : pt[0] > pt[1] ? 0 : 1,
          regel: `Het werd ${Math.max(...pt)} tegen ${Math.min(...pt)}.`,
        };
      },
    },
    /* ---------------------------------------------------------------- 10 */
    {
      id: 'rug',
      naam: 'Rug naar de tv',
      kleur: '#e2664f',
      soort: 'kamer',
      regels: [
        'Eén speler zit met de rug naar de tv.',
        'De ander beeldt het woord uit. Praten mag niet.',
        'Vijfenveertig seconden per team.',
      ],
      toets: null,
      bouw(o) {
        const s = grp(o, 0, 0, 0.3);
        this.st = s;
        const f = lak('#c21c54');
        mesh(G.rond(1.7, 1.9, 0.3, 0.3), f, 0, 2.0, 0.55, s);
        mesh(G.rond(1.7, 1.5, 0.35, 0.2), f, 0, 1.0, 0, s).rotation.x = 1.571;
        [-1, 1].forEach((m) => {
          mesh(G.rond(0.3, 0.5, 1.5, 0.12), f, m * 0.9, 1.25, 0, s);
          [-0.55, 0.55].forEach((z) => mesh(G.cil(0.07, 0.05, 0.8), goud(), m * 0.7, 0.4, z, s));
        });
        mesh(G.rond(1.4, 1.6, 0.06, 0.24), lak('#ff8fb0'), 0, 2.0, 0.72, s);
        const b = P.oliebol(0.55, s, 0, 2.45, -0.1);
        mesh(G.kegel(0.3, 0.6, 24), lak('#18a07c'), 0, 1.2, 0, b);
        this.cam = [
          [0, 3.1, 11.4],
          [0, 2.4, 0],
        ];
      },
      async speel(c) {
        const { ui } = c,
          pt = [0, 0],
          b0 = P.rnd() < 0.5 ? 0 : 1;
        for (const i of [b0, 1 - b0]) {
          await ui.knoppen([{ t: 'We zitten klaar', w: 1 }], { team: i, titel: 'één met de rug naar de tv' });
          await ui.aftellen();
          ui.badge(i, '0');
          let w = c.pak('WOORDEN')[0],
            over = 45,
            bezig = 1;
          const toon = () => ui.midden(`<small>${c.kleurnaam(i)} beeldt uit</small>${ui.esc(w)}`, 'woord');
          toon();
          const klaar = P.tween(
            45,
            (e, k) => {
              const s = Math.ceil(45 - k * 45);
              if (s !== over) {
                over = s;
                ui.klok(s);
                if (s <= 5) P.geluid.tik(1.4);
              }
            },
            E.lin,
          );
          ui.klok(45);
          const af = ui.toets((k) => {
            if (!bezig) return;
            if (k === ' ' || k === 'g' || k === 'enter') {
              pt[i]++;
              P.geluid.goed();
              c.pionBlij(i);
              ui.badge(i, pt[i]);
            } else if (k === 'p') P.geluid.klop();
            else return;
            w = c.pak('WOORDEN')[0];
            toon();
          });
          ui.snelknoppen([
            { t: 'Goed', k: 'g', cls: 'groen', toon: 'G' },
            { t: 'Pas', k: 'p', toon: 'P' },
          ]);
          try {
            await klaar;
          } finally {
            bezig = 0;
            af();
            ui.snelknoppen(null);
          }
          ui.klok(null);
          ui.midden(null);
          P.geluid.buzz(1);
          await ui.groot(pt[i] + ' goed', { sub: c.team(i).naam, duur: 1.6, cls: i ? 'b' : 'r' });
        }
        if (pt[0] === pt[1])
          return {
            w: pt[0] ? (pt[0] >= 5 ? 'beide' : 'gelijk') : 'geen',
            regel: 'Allebei ' + pt[0] + ' goed.',
            poen: pt.map((x) => x * 20),
          };
        return {
          w: pt[0] > pt[1] ? 0 : 1,
          regel: `Het werd ${Math.max(...pt)} tegen ${Math.min(...pt)}. Elk woord is twintig poen.`,
          poen: pt.map((x) => x * 20),
        };
      },
    },
    /* ---------------------------------------------------------------- 11 */
    {
      id: 'wijs',
      naam: 'Wijs ze aan',
      kleur: '#c96aa0',
      soort: 'kamer',
      regels: [
        'Er komt een vraag over het gastkoppel.',
        'Op drie wijst iedereen iemand van de twee aan. Zij zelf ook.',
        'Goed is wat het gastkoppel zelf aanwijst.',
      ],
      toets: null,
      regelsTel: [
        'Er komt een vraag over het gastkoppel.',
        'Kies op je telefoon wie van de twee het is. Zij zelf ook.',
        'Goed is wat het gastkoppel zelf kiest.',
      ],
      bouw(o, c) {
        this.b = c.gasten.map((n, i) => {
          const m = i ? 1 : -1,
            g = grp(o, m * 2.1, 0, 0.2);
          mesh(
            G.draai(
              [
                [0, 0],
                [1.15, 0],
                [1.15, 0.14],
                [0.95, 0.22],
                [0.95, 0.7],
                [1.08, 0.78],
                [1.08, 0.92],
                [0, 0.92],
              ],
              44,
            ),
            lak('#fff1dc'),
            0,
            0,
            0,
            g,
          );
          mesh(G.ring(1.08, 0.055, 48), goud(), 0, 0.86, 0, g).rotation.x = 1.571;
          const b = P.oliebol(0.88, g, 0, 1.82, 0);
          [-1, 1].forEach((q) => {
            mesh(G.bol(), lak('#fff'), q * 0.3, 0.1, 0.88, b).scale.set(0.2, 0.25, 0.12);
            mesh(G.bol(), lak('#24101a'), q * 0.28, 0.1, 0.985, b).scale.set(0.1, 0.13, 0.06);
          });
          const l = mesh(new T.TorusGeometry(0.26, 0.035, 10, 28, 2.5), lak('#5a0f22'), 0, -0.13, 0.93, b);
          l.rotation.set(0.12, 0, 3.46);
          const h = mesh(G.kegel(0.3, 0.68, 28), lak(i ? '#ffb52e' : '#ee5f8c'), 0.3, 1.12, 0, b);
          h.rotation.z = -0.32;
          mesh(G.bol(), lak('#fff'), 0.42, 1.47, 0, b).scale.setScalar(0.1);
          const nb = mesh(
            G.vlak(1.75, 0.5),
            new T.MeshStandardMaterial({
              map: P.bord(n, { w: 512, h: 146, maat: 110, kleur: '#fff', vlak: i ? '#d98a12' : '#c21c54' }),
              roughness: 0.5,
              envMapIntensity: 0.3,
            }),
            0,
            0.46,
            1.12,
            g,
            false,
          );
          void nb;
          mesh(G.rond(1.85, 0.6, 0.08, 0.08), goud(), 0, 0.46, 1.06, g);
          g.scale.setScalar(0.84);
          return b;
        });
        this.cam = [
          [0, 2.6, 11.2],
          [0, 1.45, 0],
        ];
      },
      async speel(c) {
        const { ui } = c,
          S = this,
          pt = [0, 0];
        let sg = 0;
        [0, 1].forEach((i) => ui.badge(i, '0'));
        for (let r = 0; r < 5; r++) {
          const v = c.pak('WIJS')[0];
          ui.kaart({ titel: `Vraag ${r + 1} van 5`, kleur: '#c21c54', tekst: v, klein: 1 });
          let st = null,
            a = null;
          if (c.tel) {
            st = await P.tel.ieder(
              'alle',
              (s) => ({
                k: 'knoppen',
                titel: v,
                knoppen: c.gasten.map((n, i) => ({ t: s === 4 + i ? 'Ik' : n, cls: i ? 'goud' : 'roze' })),
              }),
              { tijd: 40 },
            );
            if (4 in st && 5 in st) a = st[4] === st[5] ? st[4] : 2;
          } else {
            await ui.knoppen([{ t: 'Drie, twee, een, wijs!', w: 1 }], { titel: 'Iedereen klaar?', gast: 1 });
            for (const x of ['3', '2', '1', 'Wijs!']) {
              P.geluid.tik(x === 'Wijs!' ? 1.6 : 1);
              await ui.groot(x, { duur: 0.7 });
            }
          }
          if (a === null)
            a = await ui.knoppen(
              [
                ...c.gasten.map((n, i) => ({ t: n, w: i, cls: i ? 'goud' : 'roze' })),
                { t: 'Ze zijn het oneens', w: 2 },
              ],
              { titel: 'Wie wezen ze zelf aan?', gast: 1 },
            );
          if (a === 2) {
            sg++;
            P.geluid.fout();
            await ui.groot('Ruzie!', { sub: 'Het gastkoppel is het oneens en drinkt straks een slok', duur: 2 });
            continue;
          }
          P.geluid.goed();
          const b = S.b[a];
          los(
            P.tween(1.4, (e, k) => {
              b.position.y = 1.82 + Math.abs(Math.sin(k * 9.42)) * 0.7;
              b.rotation.y = k * 6.2832;
            }),
          );
          if (st) {
            P.los(ui.groot(c.gasten[a] + '!', { duur: 1.9 }));
            [0, 1].forEach((i) => {
              const n = P.tel.wie(i).filter((s) => st[s] === a).length;
              if (n) {
                pt[i] += n;
                c.pionBlij(i);
                ui.badge(i, pt[i]);
              }
            });
            ui.hint(
              [0, 1, 2, 3]
                .filter((s) => s in st)
                .map(
                  (s) =>
                    `<span class="${s > 1 ? 'b' : 'r'}tk">${ui.esc(P.tel.naam(s))} ${st[s] === a ? 'goed' : 'fout'}</span>`,
                )
                .join(' &nbsp; '),
            );
            await P.wacht(2.6);
            ui.hint(null);
            continue;
          }
          const g = await ui.knoppen(
            [
              { t: 'Rood', w: [1, 0], cls: 'rood' },
              { t: 'Blauw', w: [0, 1], cls: 'blauw' },
              { t: 'Allebei', w: [1, 1], cls: 'groen' },
              { t: 'Niemand', w: [0, 0] },
            ],
            { titel: 'Welk team had het goed?', gast: 1 },
          );
          g.forEach((x, i) => {
            if (x) {
              pt[i]++;
              c.pionBlij(i);
              ui.badge(i, pt[i]);
            }
          });
        }
        ui.kaart(null);
        const slok = sg ? { gast: sg } : {},
          ex = pt.map((x) => x * (c.tel ? 15 : 30));
        if (pt[0] === pt[1])
          return {
            w: pt[0] >= (c.tel ? 6 : 3) ? 'beide' : pt[0] ? 'gelijk' : 'geen',
            regel: `Allebei ${pt[0]} goed.`,
            poen: ex,
            extra: slok,
          };
        return {
          w: pt[0] > pt[1] ? 0 : 1,
          regel: `Het werd ${Math.max(...pt)} tegen ${Math.min(...pt)}.`,
          poen: ex,
          extra: slok,
        };
      },
    },
  ];
  P.dtNu = 0.016;
  P.loop((dt) => {
    P.dtNu = dt;
  });
})();
