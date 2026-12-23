/* Het verloop van de show */
(function () {
  'use strict';
  const T = THREE,
    P = window.P,
    ui = P.ui,
    $ = ui.$,
    I = window.INHOUD,
    E = P.E,
    los = (p) => P.los(p),
    KN = ['rood', 'blauw'],
    { mesh, lak, goud, mat, G } = P;
  const lees = (k, d) => {
      try {
        return JSON.parse(localStorage.getItem(k)) ?? d;
      } catch (e) {
        return d;
      }
    },
    bewaar = (k, v) => {
      try {
        v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v));
      } catch (e) {}
    };
  const STD = {
    teams: [
      ['Speler 1', 'Speler 2'],
      ['Speler 3', 'Speler 4'],
    ],
    gasten: ['Gast 1', 'Gast 2'],
    rondes: 6,
    hulpje: true,
    uit: [],
    kaarten: {},
    klank: {},
  };
  /* stoelen: 0 en 1 rood, 2 en 3 blauw, 4 en 5 het gastkoppel */
  const LEEG = [...STD.teams.flat(), ...STD.gasten];
  P.leegNaam = (s) => LEEG[s];
  P.schoonNaam = (n) =>
    [
      ...String(n ?? '')
        .replace(/[\p{Cc}\p{Cf}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim(),
    ]
      .slice(0, 14)
      .join('')
      .trim();
  P.LIJSTEN = ['KLUSSEN', 'PECH', 'MINDER', 'WOORDEN', 'WIJS', 'MISSIES'];
  /* maakt van iets onbekends (opslag of een ingeladen bestand) altijd geldige instellingen */
  const netjes = (o) => {
    o = o && typeof o === 'object' ? o : {};
    const n = (v, s) => P.schoonNaam(typeof v === 'string' ? v : '') || LEEG[s],
      t = Array.isArray(o.teams) ? o.teams : [],
      g = Array.isArray(o.gasten) ? o.gasten : [],
      kaarten = {},
      klank = {};
    for (const k of P.LIJSTEN) {
      const l = o.kaarten && Array.isArray(o.kaarten[k]) ? o.kaarten[k] : [];
      const goed = l
        .filter((x) => typeof x === 'string' && x.trim())
        .slice(0, 400)
        .map((x) => x.trim().slice(0, 300));
      if (goed.length) kaarten[k] = goed;
    }
    for (const k of ['stem', 'muziek', 'fx']) if (o.klank && typeof o.klank[k] === 'boolean') klank[k] = o.klank[k];
    return {
      teams: [0, 1].map((i) => [0, 1].map((j) => n(t[i] && t[i][j], i * 2 + j))),
      gasten: [0, 1].map((j) => n(g[j], 4 + j)),
      rondes: [3, 6, 9].includes(o.rondes) ? o.rondes : STD.rondes,
      hulpje: typeof o.hulpje === 'boolean' ? o.hulpje : STD.hulpje,
      uit: Array.isArray(o.uit) ? o.uit.filter((x) => typeof x === 'string').slice(0, 40) : [],
      kaarten,
      klank,
    };
  };
  const inst = (P.inst = netjes(lees('poen-of-pech:instellingen', null)));
  Object.assign(P.klank, inst.klank);
  P.bewaarInst = () => {
    inst.klank = { ...P.klank };
    bewaar('poen-of-pech:instellingen', inst);
  };
  P.zetInst = (o) => {
    Object.assign(inst, netjes(o));
    Object.assign(P.klank, { stem: true, muziek: true, fx: true }, inst.klank);
    P.bewaarInst();
    P.namenAnders();
  };
  /* het hulpje krijgt drie geheime opdrachten, dus met minder dan drie doen de gewone mee */
  const lijst = (k) => {
    const l = inst.kaarten[k];
    return l && l.length >= (k === 'MISSIES' ? 3 : 1) ? l : I[k];
  };
  P.lijst = lijst;
  P.naam = (s) => (s < 4 ? inst.teams[s >> 1][s & 1] : inst.gasten[s - 4]);
  P.eigenNaam = (s) => P.naam(s) !== LEEG[s];
  P.zetNaam = (s, n) => {
    if (!Number.isInteger(s) || s < 0 || s > 5) return;
    n = P.schoonNaam(n) || LEEG[s];
    if (n === P.naam(s)) return;
    if (s < 4) inst.teams[s >> 1][s & 1] = n;
    else inst.gasten[s - 4] = n;
    P.bewaarInst();
    P.namenAnders();
  };
  /* namen mogen ook midden in de show nog veranderen */
  P.namenAnders = () => {
    if (S) {
      S.teams.forEach((t, i) => {
        t.leden = [...inst.teams[i]];
        t.naam = t.leden.join(' & ');
      });
      S.gasten = [...inst.gasten];
      ui.teams(S.teams, true);
    }
    if (P.tel && P.tel.namen) P.tel.namen();
    if (P.toonNamen) P.toonNamen();
  };

  /* ---------- geheim hulpje: laptop en telefoon rekenen allebei hetzelfde uit met de code ---------- */
  P.geheim = (code) => {
    let h = 2166136261;
    for (const c of 'rinus' + code + 'kaas') {
      h ^= c.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    const v = () => {
      h ^= h >>> 15;
      h = Math.imul(h, 2246822507);
      h ^= h >>> 13;
      h = Math.imul(h, 3266489909);
      h ^= h >>> 16;
      return h >>> 0;
    };
    const wie = v() % 4,
      ms = lijst('MISSIES'),
      m = [];
    while (m.length < 3) {
      const q = v() % ms.length;
      if (!m.includes(q)) m.push(q);
    }
    return { wie, missies: m.map((i) => ms[i]) };
  };

  /* ---------- stand ---------- */
  let S;
  P.nieuw = () => {
    S = P.spel = {
      teams: inst.teams.map((q) => ({
        naam: q.join(' & '),
        leden: [...q],
        zak: 300,
        kluis: 0,
        slok: 0,
        plek: 0,
      })),
      gasten: [...inst.gasten],
      gastslok: 0,
      rondes: inst.rondes,
      ronde: 1,
      stap: 0,
      beginner: P.rnd() < 0.5 ? 0 : 1,
      code: String(1000 + Math.floor(P.rnd(9000))),
      hulpje: inst.hulpje,
      volgorde: volgorde(),
      gepakt: {},
    };
  };
  const volgorde = () => {
    const mag = P.SPELLEN.filter((s) => !inst.uit.includes(s.id)),
      a = P.schud((mag.length ? mag : P.SPELLEN).filter((s) => s.soort === 'scherm')),
      b = P.schud((mag.length ? mag : P.SPELLEN).filter((s) => s.soort === 'kamer')),
      r = [];
    while (a.length || b.length) {
      if (a.length) r.push(a.shift().id);
      if (b.length && (r.length % 3 === 2 || !a.length)) r.push(b.shift().id);
    }
    return r;
  };
  const opslaan = () => bewaar('poen-of-pech:stand', S);
  P.oudeStand = () => {
    const o = lees('poen-of-pech:stand', null);
    return o && o.teams && o.ronde ? o : null;
  };
  P.herstel = (o) => {
    S = P.spel = o;
  };
  const pak = (k) => {
    const l = lijst(k);
    let g = (S.gepakt[k] = S.gepakt[k] || []);
    if (g.length >= l.length) g = S.gepakt[k] = [];
    let i;
    do i = Math.floor(P.rnd(l.length));
    while (g.includes(i));
    g.push(i);
    return l[i].split('|').map((x) => x.trim());
  };
  const geld = (P.geld = (i, n, waar = 'zak') => {
    const t = S.teams[i];
    n = Math.max(n, -t[waar]);
    t[waar] += Math.round(n);
    ui.teams(S.teams);
    if (n > 0) P.geluid.kassa();
    else if (n < 0) P.geluid.verlies();
    return n;
  });
  const slok = async (o) => {
    const l = [];
    [0, 1].forEach((i) => {
      if (o[i]) {
        S.teams[i].slok += o[i];
        l.push({ wie: S.teams[i].naam, n: o[i], kleur: P.KLEUR[i] });
      }
    });
    if (o.gast) {
      S.gastslok += o.gast;
      l.push({ wie: S.gasten.join(' & '), n: o.gast, kleur: '#c78a16' });
    }
    ui.teams(S.teams);
    await ui.proost(l);
  };
  const metTel = (id) => (P.tel && P.tel.klaar() && (window.STEM || {})[id + '_t'] ? id + '_t' : id);
  const kleurnaam = (i) => (i ? 'Blauw' : 'Rood');

  /* ---------- Ollie en zijn plek ---------- */
  const ol = (P.ollie = P.maakOllie());
  let plek = 'weg',
    schad = [];
  const olSchaduw = (v) => {
    if (!schad.length)
      ol.groep.traverse((m) => {
        if (m.isMesh) schad.push([m, m.castShadow, m.receiveShadow]);
      });
    schad.forEach(([m, a, b]) => {
      m.castShadow = v && a;
      m.receiveShadow = v && b;
    });
  };
  const camPlek = () => {
    const a = P.klem(P.cam.aspect / 1.7778, 0.5, 1.3);
    return [-2.0 * a, (-1.78 * Math.tan((P.cam.fov * Math.PI) / 360)) / Math.tan((17.5 * Math.PI) / 180), -5];
  };
  const naarCam = (k = 0) => {
    if (plek === 'cam' || plek === 'toneel') return;
    plek = 'cam';
    olSchaduw(false);
    P.cam.add(ol.groep);
    ol.groep.visible = true;
    const [x, y, z] = camPlek();
    ol.groep.scale.setScalar(0.7);
    ol.groep.rotation.set(0, 0.3, 0);
    ol.houding = 'zwaai';
    ol.stemming = 'blij';
    los(
      P.tween(
        0.45,
        (e) => {
          if (plek === 'cam') ol.groep.position.set(x, P.lerp(y - 2.1, y, e), z);
        },
        E.terug,
      ),
    );
    setTimeout(() => {
      if (ol.houding === 'zwaai') ol.houding = 'uitleg';
    }, 700);
  };
  P.ollieKomt = () => naarCam();
  const olWeg = () => {
    if (plek !== 'cam') return;
    plek = 'gaat';
    const y = ol.groep.position.y;
    los(
      P.tween(
        0.35,
        (e) => {
          if (plek === 'gaat') {
            ol.groep.position.y = P.lerp(y, y - 2.4, e);
            if (e >= 1) {
              plek = 'weg';
              ol.groep.visible = false;
            }
          }
        },
        E.in,
      ),
    );
  };
  const olOp = (ouder, x, y, z, ry = 0, s = 1) => {
    plek = 'toneel';
    olSchaduw(true);
    ouder.add(ol.groep);
    ol.groep.visible = true;
    ol.groep.position.set(x, y, z);
    ol.groep.rotation.set(0, ry, 0);
    ol.groep.scale.setScalar(s);
  };
  P.olleWeg = () => {
    plek = 'weg';
    ol.groep.visible = false;
  };
  const zeg = async (id, o = {}) => {
    ol.stemming = o.st || 'blij';
    ol.houding = o.h || 'uitleg';
    await ui.zeg(id, o);
    ol.houding = 'rust';
  };
  const kort = async (id, o) => {
    await zeg(id, Object.assign({ vlug: 1 }, o));
    olWeg();
  };

  /* ---------- decor wisselen ---------- */
  const naarStad = () => {
    const st = P.stad,
      th = P.theater;
    if (P.lichtsterkte !== 1) P.dim(1);
    th.groep.visible = false;
    st.groep.visible = true;
    P.olleWeg();
    st.licht();
    [0, 1].forEach((i) => {
      st.zetPion(i, S.teams[i].plek);
      st.pion[i].groep.rotation.y = 0;
    });
    st.vakken.forEach((v) => {
      v.in = S.teams.some((t) => t.plek === v.i);
    });
    st.rinus.groep.visible = false;
    st.ruim(-1, true);
    P.camNu([0, 9.6, 21.4], [0, 0.55, 0.2], 35);
    P.muziek.basis = 0.26;
    P.muziek.zet('muziek1');
  };
  const naarTheater = () => {
    const st = P.stad,
      th = P.theater;
    st.groep.visible = false;
    th.groep.visible = true;
    P.olleWeg();
    th.licht();
    th.leeg();
    th.doekNu(0);
    th.podiaTonen(true);
    th.camNu();
    P.muziek.basis = 0.2;
    P.muziek.zet('muziek2');
  };

  /* ================= OPENING ================= */
  const intro = async () => {
    const st = P.stad;
    ui.hud(false);
    ui.teams(S.teams, true);
    let over = 0;
    const sk = $('#overslaan');
    sk.className = 'knop zien';
    const stap = async (f) => {
      if (!over) await f();
    };
    let slaOver;
    const s = new Promise((r) => {
      slaOver = r;
    });
    sk.onclick = () => {
      over = 1;
      P.stem.stop();
      slaOver();
    };
    try {
      st.groep.add(ol.groep);
      olOp(st.groep, 0, 0.1, 0.1, 0.1, 0.72);
      ol.houding = 'zwaai';
      await Promise.race([P.camNaar([0.3, 2.5, 8.2], [1.75, 0.75, 0], 2.6, 33), s]);
      await stap(() => zeg('intro1', { h: 'juich', vast: 1 }));
      await stap(() => zeg('intro2', { vast: 1 }));
      await stap(async () => {
        los(P.camNaar([0, 11, 20.5], [0, 0.6, 0.3], 2.4, 35));
        await zeg('intro3', { h: 'presenteer', vast: 1 });
      });
      await stap(async () => {
        los(P.camNaar([1.2, 3, 7.4], [1, 2.1, -2], 1.8, 34));
        await zeg('intro4', { h: 'wijs', vast: 1 });
      });
      await stap(() => zeg('intro5', { st: 'slim', h: 'wijs', vast: 1 }));
      await stap(async () => {
        const v = st.vakken[3];
        st.rinus.groep.visible = false;
        los(P.camNaar([v.x + 2.2, 2.6, v.z + 5.6], [v.x + 0.7, 0.9, v.z], 1.5, 34));
        los(st.ratNaar(3));
        await zeg('intro6', { st: 'slim', vast: 1 });
        st.rinus.houding = 'wrijf';
        await ui.zeg('r_hihi', { vast: 1 });
      });
      await stap(async () => {
        const v = st.vakken[6];
        los(st.ratWeg());
        los(P.camNaar([v.x + 3.4, 3.2, v.z + 6], [v.x + 0.6, 0.6, v.z - 0.3], 1.6, 34));
        await zeg('intro7', { vast: 1 });
      });
      await stap(async () => {
        los(P.camNaar([0.3, 2.5, 8.2], [1.75, 0.75, 0], 1.6, 33));
        await zeg('intro8', { h: 'juich' });
      });
    } finally {
      sk.className = 'knop';
      ui.stil();
    }
    if (S.hulpje) {
      P.muziek.zet('muziek2');
      los(P.camNaar([0.3, 2.5, 8.2], [1.75, 0.75, 0], 0.8, 33));
      await zeg('geheim1', { st: 'slim', h: 'denk', vast: 1 });
      if (P.tel && P.tel.hier('spelers').length && !P.auto) {
        /* mist er nog een telefoon, dan eerst laten scannen */
        const mist = () => [0, 1, 2, 3].filter((q) => !P.tel.op(q)),
          noem = () => mist().map(P.tel.naam).join(' en ');
        if (mist().length) {
          let oud = '';
          const af = P.loop(() => {
            const m = mist();
            if (!m.length) {
              const b = document.querySelector('#keuze button');
              if (b) b.click();
              return;
            }
            if (m.join() === oud) return;
            oud = m.join();
            ui.kaart({
              titel: 'Eerst iedereen erbij',
              ikoon: 'rat',
              kleur: '#46375a',
              hoog: 1,
              html: `<div class="scan">${P.tel.qr()}<p>Straks zie je op je eigen telefoon of jij het hulpje van Rinus bent.<br><br>Nog niet binnen: <b>${ui.esc(noem())}</b>. Scan de code en kies je naam.</p></div>`,
            });
          });
          try {
            await ui.knoppen([{ t: 'Toch doorgaan', w: 1 }]);
          } finally {
            af();
          }
        }
        /* het hulpje moet iemand zijn die zijn rol ook kan zien */
        while (P.tel.hier('spelers').length && !P.tel.op(P.geheim(S.code).wie))
          S.code = String(1000 + Math.floor(Math.random() * 9000));
        opslaan();
        const rl = (P.tel.rol = P.geheim(S.code));
        ui.kaart({
          titel: 'Het hulpje van Rinus',
          ikoon: 'rat',
          kleur: '#46375a',
          hoog: 1,
          html: '<p>Kijk op je <b>eigen telefoon</b> wie je bent. Hou het vlak ingedrukt en laat het aan niemand zien.</p>',
        });
        const kijk = P.tel.ieder(
          'spelers',
          (s) => ({ k: 'rol', rol: { is: rl.wie === s, missies: rl.wie === s ? rl.missies : [] } }),
          { tijd: 180, woord: 'gezien' },
        );
        if ((window.STEM || {}).geheim2_t) await Promise.race([zeg('geheim2_t', { st: 'slim' }), kijk]);
        await kijk;
        ui.kaart(null);
        ui.stil();
      } else {
        if (P.tel) P.tel.rol = P.geheim(S.code);
        ui.kaart({
          titel: 'Het hulpje van Rinus',
          ikoon: 'rat',
          kleur: '#46375a',
          hoog: 1,
          html: `<p>Pak de telefoon, kies <b>Geheime rol</b> en vul deze code in:</p><p class="code">${S.code}</p><p>Geef hem daarna door. Iedereen kijkt alleen bij zichzelf.</p>`,
        });
        await zeg('geheim2', { st: 'slim' });
        await ui.knoppen([{ t: 'Iedereen heeft gekeken', w: 1 }]);
        ui.kaart(null);
        ui.stil();
      }
      P.muziek.zet('muziek1');
    }
    P.olleWeg();
    await st.overzicht(1.6);
  };

  /* ================= BEURT OP HET BORD ================= */
  const kluisVraag = async (i) => {
    const t = S.teams[i];
    if (t.zak < 50) return;
    los(kort('kluis1', { h: 'presenteer' }));
    const k = await ui.knoppen(
      [
        { t: 'Alles in de kluis', sub: t.zak + ' veilig', w: t.zak, cls: 'groen' },
        { t: 'De helft', sub: Math.round(t.zak / 2) + ' veilig', w: Math.round(t.zak / 2) },
        { t: 'Op zak houden', sub: 'om in te zetten', w: 0 },
      ],
      { team: i, titel: 'langs de kluis' },
    );
    P.stem.stop();
    if (k) {
      geld(i, -k);
      geld(i, k, 'kluis');
      P.vonken({
        n: 16,
        soort: 'munt',
        van: [...P.stad.plekVan(t.plek, i)].map((x, q) => (q === 1 ? 1.2 : x)),
        kracht: 3,
        ouder: P.stad.groep,
        duur: 1.4,
      });
      await P.wacht(0.7);
    }
  };
  const effect = {
    async start() {},
    async poen(i) {
      const n = P.kiesUit([100, 150, 200, 250]),
        p = P.stad.pion[i].groep.position;
      P.vonken({
        n: 34,
        soort: 'munt',
        van: [p.x, 5.5, p.z],
        omhoog: 0,
        kracht: 2,
        spreid: 1,
        ouder: P.stad.groep,
        duur: 2.4,
      });
      geld(i, n);
      P.stad.pion[i].blij = 1;
      await kort(P.kiesUit(['poen1', 'poen2']), { h: 'juich' });
      await ui.groot('+' + n + ' poen', { duur: 0.9, cls: KN[i][0] });
      P.stad.pion[i].blij = 0;
    },
    async klus(i) {
      const [tk, g] = pak('KLUSSEN'),
        n = +g || 200;
      await zeg(P.kiesUit(['klus1', 'klus2']), { st: 'slim', vlug: 1 });
      olWeg();
      ui.kaart({ titel: 'Klusje voor ' + n + ' poen', ikoon: 'klus', kleur: P.VAK.klus.kleur, tekst: tk });
      const d = await ui.knoppen(
        [
          { t: 'We doen het', w: 1, cls: 'goud' },
          { t: 'Durven we niet', sub: '3 slokken', w: 0 },
        ],
        { team: i },
      );
      if (!d) {
        ui.kaart(null);
        await slok({ [i]: 3 });
        return;
      }
      const r = await ui.knoppen(
        [
          { t: 'Gelukt!', w: 1, cls: 'groen' },
          { t: 'Mislukt', sub: '2 slokken', w: 0 },
        ],
        { gast: 1, titel: 'Is het gelukt?' },
      );
      ui.kaart(null);
      if (r) {
        P.geluid.goed();
        geld(i, n);
        P.stad.pion[i].blij = 1;
        await ui.groot('+' + n + ' poen', { duur: 1.3, cls: KN[i][0] });
        P.stad.pion[i].blij = 0;
      } else await slok({ [i]: 2 });
    },
    async pech(i) {
      const [tk, g, s, w] = pak('PECH');
      P.geluid.fout();
      await zeg(P.kiesUit(['pech1', 'pech2']), { st: 'schrik', h: 'schrik', vlug: 1 });
      olWeg();
      const gd = +g || 0,
        sl = +s || 0;
      ui.kaart({
        titel: 'Pech!',
        ikoon: 'pech',
        kleur: P.VAK.pech.kleur,
        html: `<p>${ui.esc(tk)}</p>${gd ? `<p class="bedrag">${gd} poen</p>` : ''}`,
      });
      await ui.knoppen([{ t: 'Oké dan', w: 1 }], { team: i });
      ui.kaart(null);
      if (gd) geld(i, gd);
      if (gd) await P.wacht(0.7);
      if (sl)
        await slok(
          w === 'ander'
            ? { [1 - i]: sl }
            : w === 'allen'
              ? { 0: sl, 1: sl, gast: sl }
              : w === 'gast'
                ? { gast: sl }
                : { [i]: sl },
        );
    },
    async rat(i) {
      const st = P.stad,
        t = S.teams[i];
      P.muziek.zet('muziek2');
      P.geluid.piep();
      los(st.ratNaar(t.plek));
      await zeg(P.kiesUit(['rat1', 'rat2']), { st: 'schrik', vlug: 1 });
      olWeg();
      await P.wacht(0.4);
      st.rinus.houding = 'wrijf';
      await ui.zeg('r_dokken', { blijf: 1, vlug: 1 });
      const h = Math.round(t.zak / 2);
      const d = await ui.knoppen(
        [
          { t: 'Dokken', sub: h ? 'de helft: ' + h + ' poen' : 'je hebt niks', w: 1, uit: !h },
          { t: 'Drinken', sub: '3 slokken', w: 0, cls: 'goud' },
        ],
        { team: i },
      );
      if (d) {
        P.geluid.jat();
        geld(i, -h);
        st.rinus.houding = 'jat';
        P.vonken({
          n: 20,
          soort: 'munt',
          van: [st.rinus.groep.position.x, 1.4, st.rinus.groep.position.z],
          kracht: 3,
          ouder: st.groep,
          duur: 1.3,
        });
        los(ui.zeg(P.kiesUit(['r_jat1', 'r_jat2']), { blijf: 1, vlug: 1 }));
        await st.ratWeg();
      } else {
        await slok({ [i]: 3 });
        await st.ratWeg();
      }
      P.muziek.zet('muziek1');
    },
    async jat(i) {
      const st = P.stad,
        a = 1 - i,
        n = Math.min(200, S.teams[a].zak);
      await kort('jat1', { st: 'slim', h: 'wijs' });
      await st.ratNaar(S.teams[i].plek);
      los(st.volg(S.teams[a].plek, 1.4));
      await st.ratNaar(S.teams[a].plek);
      if (!n) {
        await ui.groot('Niks te jatten!', { sub: 'Jullie krijgen 50 van Ollie', duur: 1.8 });
        geld(i, 50);
      } else {
        st.rinus.houding = 'jat';
        P.geluid.jat();
        geld(a, -n);
        P.vonken({
          n: 18,
          soort: 'munt',
          van: [st.rinus.groep.position.x, 1.3, st.rinus.groep.position.z],
          kracht: 3,
          ouder: st.groep,
          duur: 1.2,
        });
        los(ui.zeg('r_jat2', { blijf: 1, vlug: 1 }));
        await P.wacht(0.9);
        los(st.volg(S.teams[i].plek, 1.2));
        await st.ratNaar(S.teams[i].plek);
        geld(i, n);
        await ui.groot(n + ' gejat', { duur: 1.2, cls: KN[i][0] });
      }
      await st.ratWeg();
    },
    async borrel(i) {
      await kort('borrel1', { h: 'juich' });
      const k = await ui.knoppen(
        [
          { t: S.teams[1 - i].naam, sub: '3 slokken', w: { [1 - i]: 3 }, cls: KN[1 - i] },
          { t: S.gasten.join(' & '), sub: '3 slokken', w: { gast: 3 }, cls: 'goud' },
          { t: 'Iedereen', sub: '1 slok', w: { 0: 1, 1: 1, gast: 1 } },
        ],
        { team: i, titel: 'wie mag er drinken?' },
      );
      await slok(k);
    },
    async gok(i) {
      const st = P.stad,
        t = S.teams[i];
      los(kort('gok1', { st: 'slim', h: 'presenteer' }));
      if (t.zak < 50) geld(i, 50);
      const o = [50, 100, 200].filter((x) => x < t.zak).map((x) => ({ t: String(x), w: x }));
      o.push({ t: 'Alles', sub: String(t.zak), w: t.zak }, { t: 'Niks', w: 0 });
      const z = await ui.knoppen(o, { team: i, titel: 'hoeveel zet je in?' });
      P.stem.stop();
      if (!z) return;
      const kz = await ui.knoppen(
        [
          { t: 'Kop', sub: 'Ollie', w: 0, cls: 'goud' },
          { t: 'Munt', sub: 'Rinus', w: 1 },
        ],
        { team: i, titel: 'kop of munt?' },
      );
      const uit = P.rnd() < 0.5 ? 0 : 1,
        g = new T.Group(),
        v = st.vakken[t.plek];
      const kant = (n, ry) => {
        const m = mesh(
          G.schijf(0.86, 48),
          new T.MeshStandardMaterial({
            map: P.doek(512, 512, (c, w) => {
              c.fillStyle = '#ffd34d';
              c.fillRect(0, 0, w, w);
              c.strokeStyle = '#a85a10';
              c.lineWidth = 12;
              c.setLineDash([22, 18]);
              c.beginPath();
              c.arc(256, 256, 218, 0, 7);
              c.stroke();
              c.setLineDash([]);
              if (n) {
                c.save();
                c.translate(86, 80);
                P.ikoon(c, 'rat', 340);
                c.restore();
              } else {
                c.fillStyle = '#d9822e';
                c.strokeStyle = '#3a0d22';
                c.beginPath();
                c.arc(256, 268, 142, 0, 7);
                c.fill();
                c.stroke();
                c.fillStyle = '#fff';
                c.beginPath();
                c.arc(256, 262, 146, 3.3, 6.12);
                c.quadraticCurveTo(330, 236, 290, 214);
                c.quadraticCurveTo(250, 250, 205, 210);
                c.quadraticCurveTo(170, 246, 112, 236);
                c.fill();
                [205, 307].forEach((x) => {
                  c.fillStyle = '#fff';
                  c.beginPath();
                  c.arc(x, 268, 30, 0, 7);
                  c.fill();
                  c.stroke();
                  c.fillStyle = '#24101a';
                  c.beginPath();
                  c.arc(x, 270, 13, 0, 7);
                  c.fill();
                });
                c.beginPath();
                c.arc(256, 312, 46, 0.3, 2.84);
                c.stroke();
              }
            }),
            roughness: 0.35,
            metalness: 0.25,
            envMapIntensity: 0.6,
          }),
          0,
          0,
          ry ? -0.068 : 0.068,
          g,
          false,
        );
        m.rotation.y = ry;
      };
      mesh(G.cil(0.95, 0.95, 0.13, 60), goud(), 0, 0, 0, g).rotation.x = 1.571;
      kant(0, 0);
      kant(1, Math.PI);
      st.groep.add(g);
      P.geluid.trom(1.7);
      await P.tween(
        2,
        (e, k) => {
          g.position.set(v.x, 2.1 + Math.sin(k * 3.1416) * 2.4, v.z + 1.7);
          g.rotation.x = -0.12 + (1 - e) * 0;
          g.rotation.y = (uit ? Math.PI : 0) + (1 - E.uit(k)) * Math.PI * 14;
        },
        E.lin,
      );
      const w = kz === uit;
      P.los(P.tween(1.6, () => {}));
      await kort(w ? 'gokwin' : 'gokverlies', { h: w ? 'juich' : 'rust', st: w ? 'blij' : 'slim' });
      geld(i, w ? z : -z);
      await P.wacht(0.6);
      await P.tween(0.25, (e) => g.scale.setScalar(Math.max(0.01, 1 - e)));
      g.removeFromParent();
    },
    async pijl(i) {
      const st = P.stad,
        t = S.teams[i];
      await kort('pijl1', { h: 'juich' });
      const n = P.kiesUit([2, 3, 5, 6, 7]),
        naar = (t.plek + n) % P.BORD.length;
      P.geluid.knal();
      los(st.volg(naar, 2.2));
      await st.vlieg(i, naar);
      P.geluid.boem();
      P.schok(0.3);
      if (t.plek + n >= P.BORD.length) geld(i, 100);
      t.plek = naar;
      st.draaiNaarVoren(i);
      await P.wacht(0.4);
      await land(i);
    },
  };
  const land = async (i) => {
    const s = P.BORD[S.teams[i].plek];
    await P.stad.dichtbij(S.teams[i].plek, 0.7);
    if (s === 'kluis') await kluisVraag(i);
    else await effect[s](i);
  };
  const beurt = async (i) => {
    const st = P.stad,
      t = S.teams[i];
    ui.hud(true);
    ui.beurt(i);
    ui.ronde(S.ronde, S.rondes);
    await st.volg(t.plek, 1.1);
    los(kort(KN[i] + P.kiesUit([1, 2]), { h: 'wijs' }));
    await ui.knoppen([{ t: 'Gooi de dobbelsteen', w: 1 }], { team: i, titel: 'zijn aan de beurt', gooi: 1 });
    P.stem.stop();
    olWeg();
    const n = P.vastWorp || 1 + Math.floor(P.rnd(6));
    st.ruim(-1);
    los(P.camNaar([0, 5.6, 11.6], [0, 0.7, 2.2], 0.8, 34));
    await st.gooi(n);
    await ui.groot(String(n), { duur: 0.7, cls: KN[i][0] });
    los(st.dobWeg());
    await st.volg(t.plek, 0.7);
    for (let k = 0; k < n; k++) {
      const naar = (t.plek + 1) % P.BORD.length;
      los(st.volg(naar, 0.42));
      P.geluid.hup(k);
      await st.hup(i, t.plek, naar, 0.95, 0.34);
      t.plek = naar;
      if (naar === 0) {
        geld(i, 100);
        st.draaiNaarVoren(i);
        await kort('start1', { h: 'juich' });
      }
      if (P.BORD[naar] === 'kluis' && k < n - 1) {
        st.draaiNaarVoren(i);
        await kluisVraag(i);
        await st.volg(naar, 0.4);
      }
    }
    st.draaiNaarVoren(i);
    await P.wacht(0.15);
    await land(i);
    ui.beurt(-1);
  };

  /* ================= SPEL IN HET THEATER ================= */
  const uitslag = async (r, sp) => {
    const poen = [0, 0],
      sl = { 0: 0, 1: 0, gast: 0 };
    if (r.poen)
      r.poen.forEach((x, i) => {
        poen[i] += x;
      });
    if (!sp.geenPrijs) {
      if (r.w === 0 || r.w === 1) poen[r.w] += 250;
      else if (r.w === 'beide') {
        poen[0] += 150;
        poen[1] += 150;
      } else if (r.w === 'gelijk') {
        poen[0] += 75;
        poen[1] += 75;
      }
    }
    const d =
      r.slok || (r.w === 0 || r.w === 1 ? { [1 - r.w]: 2 } : r.w === 'beide' ? { gast: 3 } : { 0: 1, 1: 1, gast: 1 });
    [d, r.extra || {}].forEach((q) => {
      for (const k in q) sl[k] += q[k];
    });
    const th = P.theater,
      w = r.w;
    if (w === 0 || w === 1) {
      th.pion[w].blij = 1;
      P.vonken({ n: 110, van: [w ? 4 : -4, 5.5, 1.5], omhoog: 0.1, spreid: 1.6, kracht: 4, breed: 1, ouder: th.speel });
      P.geluid.win();
      los(ui.groot(S.teams[w].naam, { sub: r.regel, duur: 3, cls: KN[w][0] }));
    } else {
      w === 'beide' ? P.geluid.win() : P.geluid.fout();
      if (w === 'beide')
        P.vonken({ n: 110, van: [0, 6, 1.5], omhoog: 0.1, spreid: 3, kracht: 4, breed: 1, ouder: th.speel });
      los(
        ui.groot(w === 'beide' ? 'Allebei goed!' : w === 'gelijk' ? 'Gelijkspel' : 'Allebei mis', {
          sub: r.regel,
          duur: 3,
        }),
      );
    }
    await P.wacht(0.7);
    [0, 1].forEach((i) => {
      if (poen[i]) geld(i, poen[i]);
    });
    await zeg(
      w === 0
        ? P.kiesUit(['winrood1', 'winrood2'])
        : w === 1
          ? P.kiesUit(['winblauw1', 'winblauw2'])
          : w === 'beide'
            ? P.kiesUit(['beide1', 'beide2'])
            : 'geen1',
      {
        h: w === 'geen' || w === 'gelijk' ? 'schrik' : 'juich',
        st: w === 'geen' ? 'schrik' : 'blij',
        tekst:
          w === 'gelijk' ? 'Gelijkspel! Dan drinkt iedereen. Zo zijn de regels, en die heb ik net bedacht.' : undefined,
        vlug: 1,
      },
    ).catch((e) => {
      throw e;
    });
    olWeg();
    await P.wacht(1);
    await slok(sl);
    th.pion.forEach((p) => {
      p.blij = 0;
    });
  };
  let slaan = false;
  P.slaSpelOver = () => {
    if (P.bezigSpel) {
      slaan = true;
      P.stopAlles();
    }
  };
  const speel = (P.speelSpel = async (id, los1) => {
    const sp = P.SPELLEN.find((s) => s.id === id),
      th = P.theater;
    ui.beurt(-1);
    if (!los1) {
      P.stad.ruim(-1);
      los(P.camNaar([0, 3.4, 9], [0, 2, -2.5], 2.4, 34));
      await kort(P.kiesUit(['spel1', 'spel2', 'spel3']), { h: 'juich' });
    }
    await ui.wissel(
      sp.naam,
      sp.kleur,
      () => {
        naarTheater();
        th.achter.color.set(sp.kleur);
        th._km = 1;
        ui.hud(true);
      },
      'Spel ' + S.ronde,
    );
    const o = new T.Group();
    th.speel.add(o);
    const ctx = {
      ui,
      th,
      o,
      team: (i) => S.teams[i],
      gasten: S.gasten,
      kleurnaam,
      geld,
      pak,
      kort,
      tel: !!(P.tel && P.tel.klaar()),
      pionBlij: (i) => {
        th.pion[i].blij = 1;
        const s = P.sein;
        setTimeout(() => {
          if (s === P.sein) th.pion[i].blij = 0;
        }, 900);
      },
    };
    const g = Object.create(sp);
    g.bouw(o, ctx);
    th.podiaTonen(!g.geenPodia);
    o.visible = false;
    const sein0 = P.sein;
    P.bezigSpel = id;
    try {
      olOp(th.speel, -1.75, 0, 3.5, 0.2, 1);
      P.camNu([0.35, 2.3, 10.6], [0.35, 2.0, 0], 33);
      await th.doek(1, 1.1);
      ui.kaart({
        titel: sp.naam,
        kleur: sp.kleur,
        klein: 1,
        breed: 1,
        html: `<ol>${((ctx.tel && sp.regelsTel) || sp.regels).map((x) => `<li>${ui.esc(x)}</li>`).join('')}</ol>${
          sp.toets && !ctx.tel
            ? `<div class="toetsen">${[0, 1]
                .map(
                  (i) =>
                    `<span class="${KN[i]}">${kleurnaam(i)} ${sp.toets[i]
                      .split(/\s+/)
                      .map((k) => `<kbd>${k}</kbd>`)
                      .join('')}</span>`,
                )
                .join('')}</div>`
            : ''
        }`,
      });
      document.body.classList.add('uitleg');
      await zeg(metTel('u_' + id), { vast: 1, blijf: 1 });
      await ui.knoppen([{ t: 'Spelen!', w: 1 }]);
      document.body.classList.remove('uitleg');
      ui.kaart(null);
      ui.stil();
      P.olleWeg();
      o.visible = true;
      const [p, k] = g.cam || [
        [0, 3.1, 14.2],
        [0, 2.35, 0],
      ];
      await P.camNaar(p, k, 0.8, 34);
      const r = await g.speel(ctx);
      ui.hint(null);
      ui.midden(null);
      ui.klok(null);
      await uitslag(r, sp);
    } catch (e) {
      if (!(e instanceof P.Gestopt) || !slaan) throw e;
      slaan = false;
      if (P.lichtsterkte !== 1) P.dim(1);
      th._km = 1;
    } finally {
      P.bezigSpel = null;
      document.body.classList.remove('uitleg');
    }
    void sein0;
    ui.leeg();
    if (P.lichtsterkte !== 1) {
      P.dim(1);
      th._km = 1;
    }
    if (!los1)
      await ui.wissel(
        S.ronde >= S.rondes ? 'De finale' : 'Ronde ' + (S.ronde + 1),
        '#1f8f80',
        () => {
          S.ronde >= S.rondes ? naarTheater() : naarStad();
        },
        S.ronde >= S.rondes ? '' : `Nog ${S.rondes - S.ronde} te gaan`,
      );
  });

  /* ================= FINALE ================= */
  const finale = async () => {
    const th = P.theater;
    naarTheater();
    th.achter.color.set('#c9962f');
    th._km = 1;
    ui.hud(true);
    ui.ronde(0);
    th.podiaTonen(true);
    const o = new T.Group();
    th.speel.add(o);
    const inh = P.schud([100, 150, 200, 200, 250, 300, 'x2', 'x2', 'rat', 'rat', 'rat', 'rat']);
    mesh(G.rond(6.7, 4.75, 0.5, 0.16), lak('#24504a'), 0, 2.6, -1.05, o);
    mesh(G.rond(6.95, 0.3, 0.8, 0.1), goud(), 0, 0.2, -0.95, o);
    mesh(G.rond(6.95, 0.3, 0.8, 0.1), goud(), 0, 5.02, -0.95, o);
    const kl = inh.map((w, i) => {
      const x = ((i % 4) - 1.5) * 1.6,
        y = 4.05 - Math.floor(i / 4) * 1.45,
        g = new T.Group();
      g.position.set(x, y, -0.76);
      o.add(g);
      mesh(G.rond(1.42, 1.28, 0.1, 0.08), P.gloei('#5a2a10', 0.5), 0, 0, 0, g, false);
      const s = new T.Group();
      s.position.set(-0.7, 0, 0.1);
      g.add(s);
      mesh(G.rond(1.42, 1.28, 0.16, 0.1), lak('#3aa8a4'), 0.7, 0, 0, s);
      mesh(G.rond(1.2, 1.06, 0.1, 0.08), lak('#57c2bd'), 0.7, 0, 0.05, s);
      mesh(G.ring(0.16, 0.035, 24), goud(), 1.12, -0.18, 0.13, s);
      const n = mesh(
        G.schijf(0.33),
        new T.MeshStandardMaterial({
          map: P.bord(String(i + 1), { w: 200, h: 200, maat: 140, kleur: '#3a0d22', vlak: '#fff6e6' }),
          roughness: 0.5,
          envMapIntensity: 0.3,
        }),
        0.58,
        0.1,
        0.112,
        s,
        false,
      );
      void n;
      const b = new T.Group();
      b.visible = false;
      b.position.z = 0.15;
      g.add(b);
      if (w === 'rat') {
        const r = P.maakRat({});
        r.houding = 'juich';
        r.groep.scale.setScalar(0.88);
        r.groep.position.set(0, -0.58, 0.1);
        b.add(r.groep);
      } else {
        const p = mesh(
          G.vlak(1.3, 0.7),
          new T.MeshBasicMaterial({
            map: P.bord(w === 'x2' ? '×2' : String(w), {
              w: 420,
              h: 226,
              maat: 190,
              kleur: w === 'x2' ? '#ffe08a' : '#fff6e6',
              rand: 9,
            }),
            transparent: true,
          }),
          0,
          0.06,
          0.32,
          b,
          false,
        );
        void p;
        for (let q = 0; q < 7; q++) {
          const m = mesh(P.muntgeo(), goud(), -0.42 + q * 0.14, -0.5 + (q % 2) * 0.04, 0.1 + (q % 3) * 0.05, b);
          m.rotation.x = -1.2;
          m.scale.setScalar(0.9);
        }
      }
      return { w, s, b, g, open: 0 };
    });
    o.scale.setScalar(0.9);
    o.position.y = -0.02;
    olOp(th.speel, -1.75, 0, 3.5, 0.2, 1);
    P.camNu([0.35, 2.3, 10.6], [0.35, 2.0, 0], 33);
    await th.doek(1, 1.2);
    await zeg('finale1', { h: 'presenteer', vast: 1, blijf: 1 });
    await zeg('finale2', { vast: 1, blijf: 1 });
    await zeg('finale3', { st: 'slim', blijf: 1 });
    P.olleWeg();
    await P.camNaar([0, 2.9, 12.6], [0, 2.35, 0], 1, 34);
    const st = [0, 1].map(() => ({ rat: 0, uit: 0 }));
    let b = S.teams[0].zak + S.teams[0].kluis <= S.teams[1].zak + S.teams[1].kluis ? 0 : 1;
    [0, 1].forEach((i) => {
      if (S.teams[i].zak < 100) geld(i, 100 - S.teams[i].zak);
    });
    while (!(st[0].uit && st[1].uit) && kl.some((k) => !k.open)) {
      if (st[b].uit) b = 1 - b;
      ui.beurt(b);
      const t = S.teams[b],
        dicht = kl.map((k, i) => ({ k, i })).filter((q) => !q.k.open);
      const k = await ui.knoppen(
        [...dicht.map((q) => ({ t: String(q.i + 1), w: q.i })), { t: 'Stoppen met ' + t.zak, w: -1, cls: 'groen' }],
        { team: b, titel: 'welk kluisje?' },
      );
      if (k < 0) {
        st[b].uit = 1;
        const z = t.zak;
        geld(b, -z);
        geld(b, z, 'kluis');
        ui.badge(b, 'Gestopt');
        await kort('fstop', { st: 'slim', h: 'denk' });
        b = 1 - b;
        continue;
      }
      const q = kl[k];
      q.open = 1;
      P.geluid.trom(1.1);
      los(
        P.camNaar(
          [q.g.position.x * 0.5, 2.8, 9.8],
          [q.g.position.x * 0.7, P.lerp(2.35, q.g.position.y, 0.5), 0],
          0.9,
          33,
        ),
      );
      await P.tween(1, (e) => {
        q.g.rotation.z = Math.sin(e * 40) * 0.015;
      });
      q.b.visible = true;
      P.geluid.klop();
      await P.tween(
        0.45,
        (e) => {
          q.s.rotation.y = -2.1 * e;
        },
        E.terug,
      );
      if (q.w === 'rat') {
        st[b].rat++;
        P.geluid.piep();
        P.schok(0.3);
        const z = st[b].rat > 1 ? t.zak : Math.round(t.zak / 2);
        geld(b, -z);
        los(ui.groot(st[b].rat > 1 ? 'Alles kwijt!' : 'De helft kwijt!', { duur: 1.6, cls: KN[b][0] }));
        await kort(st[b].rat > 1 ? 'frat2' : 'frat1', { st: 'schrik', h: 'schrik' });
        ui.badge(b, st[b].rat + ' rat' + (st[b].rat > 1 ? 'ten' : ''));
        if (st[b].rat > 1) st[b].uit = 1;
      } else if (q.w === 'x2') {
        P.geluid.win();
        geld(b, t.zak);
        P.vonken({ n: 40, soort: 'munt', van: [q.g.position.x, q.g.position.y, 0.3], kracht: 4, ouder: o, duur: 2 });
        await kort('fdubbel', { h: 'juich' });
      } else {
        P.geluid.goed();
        geld(b, q.w);
        P.vonken({ n: 22, soort: 'munt', van: [q.g.position.x, q.g.position.y, 0.3], kracht: 3, ouder: o, duur: 1.6 });
        await kort('fpoen', { h: 'juich' });
      }
      los(P.camNaar([0, 2.9, 12.6], [0, 2.35, 0], 0.8, 34));
      if (!st[1 - b].uit) b = 1 - b;
    }
    ui.beurt(-1);
    [0, 1].forEach((i) => {
      const z = S.teams[i].zak;
      ui.badge(i, null);
      if (z) {
        geld(i, -z);
        geld(i, z, 'kluis');
      }
    });
    await P.wacht(0.8);
  };
  const ontmasker = async () => {
    const th = P.theater,
      h = P.geheim(S.code),
      leden = S.teams.flatMap((t, i) => t.leden.map((n) => ({ n, i })));
    await ui.wissel('Wie is het hulpje?', '#46375a', () => {
      naarTheater();
      th.achter.color.set('#7c62a0');
      th._km = 1;
      th.doekNu(1);
      th.podiaTonen(true);
      P.camNu([0.35, 2.3, 10.6], [0.35, 2.0, 0], 33);
      P.muziek.zet('muziek2');
      olOp(th.speel, -1.75, 0, 3.5, 0.2, 1);
      const r = P.maakRat({ zak: 1 });
      r.groep.scale.setScalar(2);
      r.groep.position.set(2.4, 0, 1);
      r.houding = 'wrijf';
      th.speel.add(r.groep);
      th.rat = r;
    });
    await zeg('ont1', { st: 'slim', h: 'denk', vast: 1, blijf: 1 });
    await zeg(metTel('ont2'), { h: 'wijs', blijf: 1 });
    let k = -1,
      keus = leden.map((l, i) => i);
    if (P.tel && P.tel.klaar()) {
      const r = await P.tel.ieder(
        'alle',
        (s) => ({
          k: 'knoppen',
          titel: 'Wie is het hulpje?',
          knoppen: leden.map((l, i) => ({ t: l.n, cls: KN[l.i], uit: i === s })),
        }),
        { tijd: 45, woord: 'gestemd' },
      );
      const n = leden.map((l, i) => Object.values(r).filter((x) => x === i).length),
        m = Math.max(...n);
      keus = keus.filter((i) => n[i] === m);
      if (m > 0) {
        ui.midden(`<small>Stemmen</small>${leden.map((l, i) => ui.esc(l.n) + ' ' + n[i]).join(' &nbsp; ')}`, 'stemmen');
        await P.wacht(2.4);
        ui.midden(null);
      }
      if (keus.length === 1) k = keus[0];
    }
    if (k < 0)
      k = await ui.knoppen(
        keus.map((i) => ({ t: leden[i].n, w: i, cls: KN[leden[i].i] })),
        { gast: 1, titel: keus.length < 4 ? 'gelijk, jullie beslissen' : 'Wie kreeg de meeste vingers?' },
      );
    P.geluid.trom(1.9);
    await P.wacht(2);
    const goed = k === h.wie,
      wie = leden[h.wie];
    th.rat.houding = 'juich';
    if (P.tel) P.tel.rol = null;
    los(ui.groot(wie.n, { sub: 'was het hulpje van Rinus', duur: 5, cls: KN[wie.i][0] }));
    goed ? P.geluid.win() : P.geluid.lach();
    await zeg(goed ? 'ontgoed' : 'ontfout', { h: goed ? 'juich' : 'schrik', st: goed ? 'blij' : 'schrik', blijf: 1 });
    ui.kaart({
      titel: 'De geheime opdrachten van ' + wie.n,
      ikoon: 'rat',
      kleur: '#46375a',
      html: `<ol>${h.missies.map((m) => `<li>${ui.esc(m)}</li>`).join('')}</ol><p>${goed ? 'Gesnapt: het team levert 200 poen in.' : 'Niet gesnapt: Rinus jat 150 poen bij allebei.'}</p>`,
    });
    await ui.knoppen([{ t: 'Verder', w: 1 }]);
    ui.kaart(null);
    if (goed) {
      geld(wie.i, -200, 'kluis');
      await slok({ [wie.i]: 3 });
    } else {
      geld(0, -150, 'kluis');
      geld(1, -150, 'kluis');
      const l = leden.filter((q) => q !== wie).map((q) => q.n);
      ui.kaart({
        titel: 'Proost',
        ikoon: 'borrel',
        kleur: P.VAK.borrel.kleur,
        tekst: `${l.slice(0, -1).join(', ')} en ${l.at(-1)} drinken drie slokken. ${wie.n} kijkt toe.`,
      });
      await ui.knoppen([{ t: 'Gedronken', w: 1 }]);
      ui.kaart(null);
    }
  };
  const einde = async () => {
    const th = P.theater,
      tot = S.teams.map((t) => t.zak + t.kluis),
      mx = Math.max(...tot, 1),
      w = tot[0] === tot[1] ? -1 : tot[0] > tot[1] ? 0 : 1;
    let st;
    await ui.wissel('De uitslag', '#c21c54', () => {
      naarTheater();
      th.achter.color.set('#e08a3c');
      th._km = 1;
      th.doekNu(1);
      th.podiaTonen(true);
      th.licht();
      th.camNu();
      ui.hud(false);
      P.muziek.zet('muziek1');
      st = [0, 1].map((i) => {
        const n = Math.max(1, Math.round((tot[i] / mx) * 17)),
          g = new T.Group();
        g.position.set(i ? 1.75 : -1.75, 0, 0.6);
        th.speel.add(g);
        const m = Array.from({ length: n }, (_, q) => {
          const c = mesh(
            G.cil(0.95, 0.95, 0.22, 44),
            q % 2 ? goud() : lak('#ffcf5a'),
            Math.sin(q * 2.3) * 0.06,
            0.11 + q * 0.225,
            Math.cos(q * 1.7) * 0.06,
            g,
          );
          c.visible = false;
          return c;
        });
        return { g, m, n };
      });
    });
    los(zeg('tel', { h: 'denk', st: 'slim', vlug: 1 }));
    const mm = Math.max(st[0].n, st[1].n);
    for (let q = 0; q < mm; q++) {
      st.forEach((s) => {
        if (s.m[q]) {
          const c = s.m[q],
            y = c.position.y;
          c.visible = true;
          los(
            P.tween(
              0.2,
              (e) => {
                c.position.y = P.lerp(y + 1.4, y, e);
              },
              E.in,
            ),
          );
        }
      });
      P.geluid.munt();
      await P.wacht(P.lerp(0.12, 0.3, q / mm));
    }
    P.stem.stop();
    olWeg();
    st.forEach((s, i) => {
      const b = mesh(
        G.vlak(2.5, 0.8),
        new T.MeshBasicMaterial({
          map: P.bord(String(tot[i]), { w: 512, h: 164, maat: 140, kleur: '#fff6e6', rand: 10 }),
          transparent: true,
        }),
        s.g.position.x,
        s.n * 0.225 + 0.6,
        1,
        th.speel,
        false,
      );
      void b;
    });
    P.geluid.trom(1.3);
    await P.wacht(2.4);
    P.geluid.win();
    if (w >= 0) {
      th.pion[w].blij = 1;
      ui.groot(S.teams[w].naam, {
        sub: `winnen met ${tot[w]} tegen ${tot[1 - w]} poen!`,
        duur: 7,
        cls: KN[w][0],
      }).catch(() => {});
    } else ui.groot('Gelijkspel!', { duur: 6 }).catch(() => {});
    let n = 0;
    const regen = P.loop((dt) => {
      n -= dt;
      if (n < 0) {
        n = 0.55;
        P.vonken({
          n: 60,
          van: [P.rnd(-5, 5), 7, 1.5],
          omhoog: 0,
          spreid: 2,
          kracht: 3,
          breed: 1,
          ouder: th.speel,
          duur: 4,
        });
      }
    });
    try {
      await zeg(w === 0 ? 'wrood' : w === 1 ? 'wblauw' : 'wgelijk', { h: 'juich', vlug: 1 });
      await P.wacht(1.5);
      await slok(w >= 0 ? { [1 - w]: 5 } : { 0: 2, 1: 2, gast: 2 });
      await zeg('einde', { h: 'zwaai' });
      const t = S.teams;
      ui.kaart({
        titel: 'Eindstand',
        kleur: '#c21c54',
        html: `<table><tr><th></th><th>Poen</th><th>Slokken</th></tr>${t.map((q, i) => `<tr class="${KN[i]}"><td>${ui.esc(q.naam)}</td><td>${tot[i]}</td><td>${q.slok}</td></tr>`).join('')}<tr><td>${ui.esc(S.gasten.join(' & '))}</td><td>de bank</td><td>${S.gastslok}</td></tr></table>${P.MAKER}`,
      });
      bewaar('poen-of-pech:stand', null);
      await ui.knoppen([{ t: 'Terug naar het begin', w: 1 }]);
    } finally {
      regen();
    }
    ui.kaart(null);
  };

  /* ================= VERLOOP ================= */
  P.show = async (verder) => {
    try {
      ui.hud(false);
      if (P.tel) P.tel.rol = verder && S.hulpje && !S.ont && P.tel.hier('spelers').length ? P.geheim(S.code) : null;
      if (!verder) {
        naarStad();
        P.camNu([0, 9.6, 21.4], [0, 0.55, 0.2], 35);
        await intro();
        opslaan();
      } else {
        naarStad();
        ui.teams(S.teams, true);
      }
      while (S.ronde <= S.rondes) {
        ui.hud(true);
        while (S.stap < 2) {
          await beurt(S.stap ? 1 - S.beginner : S.beginner);
          S.stap++;
          opslaan();
        }
        await speel(S.volgorde[(S.ronde - 1) % S.volgorde.length]);
        S.stap = 0;
        S.ronde++;
        S.beginner = 1 - S.beginner;
        opslaan();
      }
      if (!S.finale) {
        await finale();
        S.finale = 1;
        opslaan();
      }
      if (S.hulpje && !S.ont) {
        await ontmasker();
        S.ont = 1;
        opslaan();
      }
      await einde();
      P.naarBegin();
    } catch (e) {
      if (!(e instanceof P.Gestopt)) {
        console.error(e);
        ui.kaart({
          titel: 'Er hapert iets',
          kleur: '#46375a',
          tekst: 'De stand is bewaard. Ga terug naar het begin en kies Verder spelen.',
        });
        try {
          await ui.knoppen([{ t: 'Terug naar het begin', w: 1 }]);
        } catch (_) {}
        P.naarBegin();
      }
    }
  };
  P.oefen = async (id) => {
    try {
      P.nieuw();
      if (P.tel) P.tel.rol = null;
      ui.teams(S.teams, true);
      P.losSpel = 1;
      await speel(id, 1);
      P.naarBegin();
    } catch (e) {
      if (!(e instanceof P.Gestopt)) console.error(e);
      P.naarBegin();
    }
  };
  P._ = { finale, ontmasker, einde, naarStad, naarTheater, beurt, land, effect };
})();
