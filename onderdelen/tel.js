/* De telefoons van de spelers. Werkt alleen als het spel via server.mjs draait.
   Stoelen: 0 en 1 team Rood, 2 en 3 team Blauw, 4 en 5 het gastkoppel. */
(function () {
  'use strict';
  const P = window.P,
    ui = P.ui,
    $ = ui.$,
    T = (P.tel = { net: null });
  const ids = [null, null, null, null, null, null],
    op = new Set(),
    bekend = new Set();
  let ws,
    acts = [],
    nr = 1,
    vorig = {},
    laatste = {};
  const zend = (naar, m) => {
    if (ws && ws.readyState === 1) ws.send(JSON.stringify({ naar, m }));
  };
  T.naam = (s) => P.naam(s);
  T.op = (s) => ids[s] !== null && op.has(ids[s]);
  T.wie = (g) =>
    Array.isArray(g)
      ? g
      : g === 0
        ? [0, 1]
        : g === 1
          ? [2, 3]
          : g === 'gast'
            ? [4, 5]
            : g === 'spelers'
              ? [0, 1, 2, 3]
              : [0, 1, 2, 3, 4, 5];
  T.hier = (g) => T.wie(g).filter(T.op);
  T.iets = () => !P.auto && T.hier().length > 0;
  T.klaar = () => !P.auto && T.hier(0).length > 0 && T.hier(1).length > 0;

  /* ---------- wat staat er op welke telefoon ---------- */
  T.toon = (groep, maak, antwoord, o = {}) => {
    const a = { groep, maak, antwoord, o, id: nr++ };
    acts.push(a);
    T.ververs();
    return () => {
      const i = acts.indexOf(a);
      if (i >= 0) {
        acts.splice(i, 1);
        T.ververs();
      }
    };
  };
  const past = (a, s) => T.wie(a.groep).includes(s) || (a.o.vangnet && !T.hier(a.groep).length);
  const schermVan = (s) => {
    for (let i = acts.length - 1; i >= 0; i--) {
      const a = acts[i];
      if (!past(a, s) || (P.pauze && !a.o.altijd)) continue;
      const q = a.maak(s);
      if (q) return { ...q, id: a.id };
    }
    const a = [...acts].reverse().find((q) => q.o.anders);
    return { k: 'wacht', id: 0, tekst: P.pauze ? 'Even pauze' : a ? a.o.anders : 'Kijk naar de tv' };
  };
  T.ververs = () => {
    if (!ws) return;
    ids.forEach((id, s) => {
      if (id === null || !op.has(id)) return;
      const m = JSON.stringify(schermVan(s));
      if (vorig[id] === m) return;
      vorig[id] = m;
      zend(id, { t: 'scherm', s: JSON.parse(m) });
    });
  };
  const overal = (sleutel, maak) => {
    ids.forEach((id, s) => {
      if (id === null || !op.has(id)) return;
      const m = maak(s),
        j = JSON.stringify(m),
        k = sleutel + id;
      if (laatste[k] === j) return;
      laatste[k] = j;
      zend(id, m);
    });
  };
  const stoelen = () => {
    const l = ids.map((_, s) => ({ naam: T.naam(s), op: T.op(s), eigen: P.eigenNaam(s) }));
    [...op].forEach((id) => {
      const jij = ids.indexOf(id);
      zend(id, { t: 'stoelen', l, jij: jij < 0 ? null : jij });
    });
    lobby();
  };
  T.namen = () => {
    if (!ws) return;
    stoelen();
    T.ververs();
  };
  T.rol = null; /* wordt gezet door het verloop: {wie, missies} */

  const ontvang = (m) => {
    if (m.t === 'anderetv') {
      ws.onclose = null;
      op.clear();
      ws = null;
      T.net = null;
      lobby();
      return;
    }
    if (m.t === 'op') {
      op.add(m.van);
      bekend.add(m.van);
      delete vorig[m.van];
      Object.keys(laatste).forEach((k) => {
        if (k.endsWith(m.van)) delete laatste[k];
      });
      return;
    }
    if (m.t === 'af') {
      op.delete(m.van);
      stoelen();
      T.ververs();
      return;
    }
    if (m.t === 'hoi') {
      const s = Number.isInteger(m.stoel) && m.stoel >= 0 && m.stoel < 6 ? m.stoel : null,
        oud = ids.indexOf(m.van);
      if (s === null) {
        if (oud >= 0) ids[oud] = null;
      } else if (ids[s] === m.van || !T.op(s)) {
        const nieuw = ids[s] !== m.van;
        if (oud >= 0 && oud !== s) ids[oud] = null;
        ids[s] = m.van;
        if (nieuw) {
          P.geluid.plop();
          meld(s);
        }
      }
      delete vorig[m.van];
      stoelen();
      T.ververs();
      klok();
      return;
    }
    const s = ids.indexOf(m.van);
    if (s < 0) return;
    if (m.t === 'naam') {
      if (typeof m.naam === 'string') P.zetNaam(s, m.naam);
      return;
    }
    if (m.t === 'balk') {
      balk(s, m.w);
      return;
    }
    const a = acts.find((q) => q.id === m.id);
    if (!a || !past(a, s) || (P.pauze && !a.o.altijd)) return;
    if (m.t === 'kies' && Number.isInteger(m.w)) a.antwoord(s, m.w);
    else if (m.t === 'druk' && a.o.druk) a.o.druk(s, m.k === 'links' ? 'links' : 'rechts', !!m.a);
  };
  const toets = (k) => dispatchEvent(new KeyboardEvent('keydown', { key: k }));
  const balk = (s, w) => {
    if (s < 4) return;
    if (w === 'pauze') ui.menu && ui.menu();
    else if (w === 'uitleg') {
      const b = $('#overslaan');
      if (b.classList.contains('zien')) b.click();
    } else if (w === 'zin' && zinBezig()) toets(' ');
  };
  const zinBezig = () => $('#ballon').classList.contains('zien') && !$('#keuze').classList.contains('zien') && !P.pauze;
  let mt;
  const meld = (s) => {
    let e = $('#meld');
    if (!e) {
      e = document.createElement('div');
      e.id = 'meld';
      document.body.appendChild(e);
    }
    e.textContent = T.naam(s) + ' doet mee';
    e.className = 'zien ' + (s < 2 ? 'rood' : s < 4 ? 'blauw' : '');
    clearTimeout(mt);
    mt = setTimeout(() => {
      e.className = '';
    }, 2200);
  };

  /* ---------- knoppen van de tv ook op de telefoon ---------- */
  T.vraag = (lijst, o, kies) => {
    if (P.auto) return () => {};
    const groep = o.tel !== undefined ? o.tel : o.team !== undefined ? o.team : 'gast';
    const naam = o.team !== undefined ? P.spel.teams[o.team].naam : null;
    return T.toon(
      groep,
      () =>
        o.gooi
          ? { k: 'gooi', titel: 'Jullie zijn aan de beurt' }
          : {
              k: 'knoppen',
              titel: o.team !== undefined && !o.titel ? 'Kies maar' : hoofd(o.titel),
              knoppen: lijst.map((q) => ({
                t: q.t,
                sub: q.sub,
                cls: q.cls || (lijst.length < 3 && q === lijst[0] ? 'goud' : ''),
                uit: !!q.uit,
                stip: q.stip,
              })),
            },
      (s, w) => {
        if (lijst[w] && !lijst[w].uit) kies(w);
      },
      { vangnet: 1, anders: naam ? naam + ' zijn aan zet' : undefined },
    );
  };
  const hoofd = (t) => (t ? t[0].toUpperCase() + t.slice(1) : '');

  /* iedereen kiest voor zich. Geeft {stoel: antwoord} */
  const beloof = (f) =>
    new Promise((ok, nee) => {
      const sein = P.sein,
        stop = P.loop(() => {
          if (sein !== P.sein) {
            eind();
            nee(new P.Gestopt());
          }
        });
      let op1 = () => {};
      const eind = () => {
        stop();
        op1();
      };
      op1 =
        f((v) => {
          eind();
          ok(v);
        }) || op1;
    });
  T.ieder = (groep, maak, o = {}) =>
    beloof((ok) => {
      const r = {},
        t0 = P.t,
        tijd = o.tijd || 25;
      let laatst = -1;
      const teller = () => {
        const h = T.hier(groep),
          n = h.filter((s) => s in r).length;
        if (o.teller !== false) ui.hint(`${n} van ${h.length} ${o.woord || 'gekozen'}`);
      };
      const af = T.toon(
        groep,
        (s) => (s in r ? { k: 'wacht', tekst: 'Gekozen!', sub: 'Even wachten op de rest.' } : maak(s)),
        (s, w) => {
          if (s in r) return;
          r[s] = w;
          P.geluid.plop();
          teller();
          T.ververs();
          if (o.bij) o.bij(s, w);
        },
      );
      teller();
      const stop = P.loop(() => {
        const over = Math.ceil(tijd - (P.t - t0));
        if (over !== laatst && over <= 10) {
          laatst = over;
          ui.klok(Math.max(0, over));
        }
        const h = T.hier(groep);
        if (over <= 0 || (h.length && h.every((s) => s in r))) ok(r);
      });
      return () => {
        stop();
        af();
        ui.klok(null);
        ui.hint(null);
      };
    });
  /* wie het eerst goed heeft. Fout is af. Geeft de stoel of null */
  T.eerste = (groep, maak, goed, o = {}) =>
    beloof((ok) => {
      const fout = new Set(),
        t0 = P.t;
      let laatst = -1;
      const af = T.toon(
        groep,
        (s) => (fout.has(s) ? { k: 'wacht', tekst: 'Fout!', sub: 'Wacht op de volgende ronde.' } : maak(s)),
        (s, w) => {
          if (fout.has(s)) return;
          if (goed(w)) {
            ok(s);
            return;
          }
          fout.add(s);
          P.geluid.fout();
          if (o.fout) o.fout(s, w);
          T.ververs();
        },
      );
      const stop = P.loop(() => {
        const over = Math.ceil((o.tijd || 20) - (P.t - t0));
        if (over !== laatst && over <= 10) {
          laatst = over;
          ui.klok(Math.max(0, over));
        }
        const h = T.hier(groep);
        if (over <= 0 || (h.length && h.every((s) => fout.has(s)))) ok(null);
      });
      return () => {
        stop();
        af();
        ui.klok(null);
      };
    });

  const oudStop = P.stopAlles;
  P.stopAlles = () => {
    oudStop();
    acts = acts.filter((a) => a.o.altijd);
    T.ververs();
  };

  /* ---------- menu en beginscherm spiegelen naar het gastkoppel ---------- */
  let spiegel = null,
    sleutel = '';
  const lees = () => {
    const PN = $('#paneel'),
      B = $('#begin');
    if (!PN.hidden) {
      if (P.pauze)
        return {
          titel: 'Pauze',
          l: [...PN.querySelectorAll('[data-m]')]
            .filter((b) => b.dataset.m !== 'vol')
            .map((b) => ({
              b,
              t: /^g,/.test(b.dataset.m)
                ? (b.dataset.m[2] === '0' ? 'Team Rood: ' : 'Team Blauw: ') +
                  (/-/.test(b.dataset.m) ? '50 poen eraf' : '50 poen erbij')
                : tekst(b),
            })),
        };
      const sp = [...PN.querySelectorAll('[data-s]')];
      if (sp.length)
        return {
          titel: 'Welk spel?',
          l: [...sp.map((b) => ({ b, t: tekst(b) })), { b: PN.querySelector('[data-x]'), t: 'Terug' }],
        };
      const st = PN.querySelector('[data-start]');
      if (st)
        return {
          titel: 'Doet iedereen mee?',
          l: [
            { b: st, t: 'Start de show', cls: 'goud' },
            { b: PN.querySelector('[data-x]'), t: 'Terug' },
          ],
        };
      return null;
    }
    if (!B.hidden && !document.body.classList.contains('telefoon') && document.body.dataset.klaar)
      return {
        titel: 'Klaar om te beginnen?',
        l: [...B.querySelectorAll('[data-a]')]
          .filter((b) => ['start', 'verder', 'los'].includes(b.dataset.a))
          .map((b) => ({ b, t: tekst(b), cls: b.classList.contains('goud') ? 'goud' : '' })),
      };
    return null;
  };
  const tekst = (b) => {
    const q = (b.querySelector('b,span') || b).cloneNode(true);
    q.querySelectorAll('small').forEach((x) => x.remove());
    return q.textContent.trim();
  };
  /* geld bijstellen, overslaan en stoppen is alleen voor het gastkoppel */
  const alleenVerder = (s, r) => s < 4 && r.titel === 'Pauze';
  let pz = false;
  const klok = () => {
    if (!ws) return;
    if (pz !== !!P.pauze) {
      pz = !!P.pauze;
      T.ververs();
    }
    const r = P.auto ? null : lees(),
      k = r ? r.titel + r.l.map((q) => q.t).join('|') : '';
    if (k !== sleutel) {
      sleutel = k;
      if (spiegel) {
        spiegel();
        spiegel = null;
      }
      if (r)
        spiegel = T.toon(
          'gast',
          (s) => ({
            k: 'knoppen',
            titel: r.titel,
            knoppen: (alleenVerder(s, r) ? r.l.slice(0, 1) : r.l).map((q) => ({
              t: q.t,
              cls: q.cls || (/^Verder/.test(q.t) ? 'goud' : ''),
            })),
          }),
          (s, w) => {
            if (w && alleenVerder(s, r)) return;
            const nu = lees();
            if (nu && nu.l[w] && nu.l[w].t === r.l[w].t) nu.l[w].b.click();
            setTimeout(klok, 30);
          },
          { vangnet: 1, altijd: 1, anders: P.pauze ? 'Even pauze' : 'Je doet mee! Zo begint het.' },
        );
    }
    const show = $('#begin').hidden;
    overal('balk', () => ({
      t: 'balk',
      pauze: show && !P.pauze,
      uitleg: $('#overslaan').classList.contains('zien'),
      zin: zinBezig(),
    }));
    overal('stand', () => ({
      t: 'stand',
      teams: show && P.spel ? P.spel.teams.map((t) => ({ zak: t.zak, kluis: t.kluis, slok: t.slok })) : null,
    }));
    overal('rol', (s) => ({
      t: 'rol',
      rol: show && T.rol && s < 4 ? { is: T.rol.wie === s, missies: T.rol.wie === s ? T.rol.missies : [] } : null,
    }));
    document.body.classList.toggle('mettel', T.hier().length > 0);
  };
  setInterval(klok, 220);

  /* ---------- QR-code en deelnemers ---------- */
  let keus = 0;
  T.adres = () => {
    const n = T.net;
    return n && n.adressen.length ? `http://${n.adressen[keus % n.adressen.length].ip}:${n.poort}/t` : null;
  };
  T.qr = () => {
    const a = T.adres();
    if (!a) return '';
    const q = qrcode(0, 'M');
    q.addData(a);
    q.make();
    const n = q.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return `<svg class="qr" viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="QR-code om mee te doen"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#24101a" shape-rendering="crispEdges"/></svg>`;
  };
  const lobby = (T.lobby = () => {
    const L = $('#lobby');
    if (!L) return;
    const a = T.adres();
    L.hidden = !T.net;
    if (!T.net) return;
    if (!a) {
      L.innerHTML = '<h2>Geen wifi gevonden</h2><p>Verbind deze laptop met dezelfde wifi als jullie telefoons.</p>';
      return;
    }
    L.innerHTML = `<h2>Scan en doe mee</h2>${T.qr()}<p class="adres">${a.replace('http://', '')}</p><div class="wie">${ids.map((_, s) => `<span class="${s < 2 ? 'rood' : s < 4 ? 'blauw' : 'gast'} ${T.op(s) ? 'op' : ''}">${ui.esc(T.naam(s))}</span>`).join('')}</div>${T.net.adressen.length > 1 ? '<button class="ander">Lukt het niet? Ander adres</button>' : ''}`;
    const b = L.querySelector('.ander');
    if (b)
      b.onclick = () => {
        keus++;
        lobby();
      };
  });
  const haalNet = async () => {
    try {
      const n = await (await fetch('net.json', { cache: 'no-store' })).json();
      if (JSON.stringify(n) !== JSON.stringify(T.net)) {
        T.net = n;
        keus = 0;
        lobby();
      }
      return true;
    } catch (e) {
      return false;
    }
  };
  const verbind = () => {
    ws = new WebSocket(`ws://${location.host}/lijn?rol=tv`);
    ws.onmessage = (e) => {
      try {
        ontvang(JSON.parse(e.data));
      } catch (x) {
        console.error(x);
      }
    };
    ws.onclose = () => {
      op.clear();
      vorig = {};
      laatste = {};
      lobby();
      setTimeout(verbind, 1200);
    };
  };
  T.start = async () => {
    if (location.protocol !== 'http:' || !/^(localhost|127\.|10\.|192\.168\.|172\.)/.test(location.hostname)) return;
    if (await haalNet()) {
      verbind();
      setInterval(haalNet, 8000);
    }
  };
})();
