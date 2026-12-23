/* Alles wat over de 3D-wereld heen ligt: borden, knoppen, tekstballon, kaarten */
(function () {
  'use strict';
  const P = window.P,
    $ = (s) => document.querySelector(s),
    ui = (P.ui = {}),
    wachtend = new Set(),
    doofs = [];
  ui.$ = $;
  ui.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const belofte = (f) =>
    new Promise((ok, nee) => {
      const w = {
        nee: (e) => {
          wachtend.delete(w);
          nee(e);
        },
      };
      wachtend.add(w);
      f((v) => {
        wachtend.delete(w);
        ok(v);
      });
    });
  P.stopAlles = () => {
    P.sein++;
    P.stem.stop();
    [...wachtend].forEach((w) => w.nee(new P.Gestopt()));
    doofs.length = 0;
    ui.leeg();
  };
  ui.leeg = () => {
    ui.hint(null);
    ui.midden(null);
    ui.klok(null);
    ui.kaart(null);
    ui.snelknoppen(null);
    ui.stil();
    ui.badge(0, null);
    ui.badge(1, null);
    $('#keuze').innerHTML = '';
    $('#keuze').className = '';
    $('#groot').className = '';
    $('#invoer').className = '';
  };

  /* ---------- toetsen ---------- */
  ui.toets = (f, ookLos) => {
    const q = { f, ookLos };
    doofs.push(q);
    return () => {
      const i = doofs.indexOf(q);
      if (i >= 0) doofs.splice(i, 1);
    };
  };
  const stuur = (k, op) => {
    for (const q of [...doofs].reverse())
      if (!op || q.ookLos) {
        if (q.f(k, op) === true) return true;
      }
    return false;
  };
  addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    P.geluidAan();
    if (k === 'escape') {
      ui.menu && ui.menu();
      return;
    }
    if (P.pauze) return;
    stuur(k, false);
  });
  addEventListener('keyup', (e) => stuur(e.key.toLowerCase(), true));
  addEventListener('pointerdown', () => P.geluidAan(), true);
  [0, 1].forEach((i) =>
    $('#t' + i).addEventListener('pointerdown', () => {
      if (!P.pauze) stuur(i ? 'l' : 'a', false);
    }),
  );
  ui.buzz = (keys, tijd) =>
    belofte((ok) => {
      let af, stop;
      const t0 = P.t;
      af = ui.toets((k) => {
        const i = keys.indexOf(k);
        if (i < 0) return;
        af();
        stop();
        ok({ i, k, t: P.t - t0 });
      });
      stop = P.loop(() => {
        if (tijd && P.t - t0 > tijd) {
          af();
          stop();
          ok(null);
        }
      });
    });
  ui.beide = (f, tijd) =>
    belofte((ok) => {
      const r = [null, null],
        t0 = P.t;
      let laatst = -1;
      const klaar = () => {
        af();
        stop();
        ui.klok(null);
        ok(r);
      };
      const af = ui.toets((k) => {
        const q = f(k);
        if (!q || r[q[0]] !== null) return;
        r[q[0]] = q[1];
        P.geluid.buzz(q[0]);
        ui.badge(q[0], 'Gekozen');
        if (r[0] !== null && r[1] !== null) klaar();
      });
      const stop = P.loop(() => {
        const o = Math.ceil(tijd - (P.t - t0));
        if (o !== laatst && o <= 10) {
          laatst = o;
          ui.klok(Math.max(0, o));
        }
        if (o <= 0) klaar();
      });
    });

  /* ---------- borden van de teams ---------- */
  const getoond = [0, 0].map(() => ({ zak: 0, kluis: 0 }));
  ui.teams = (T, direct) =>
    T.forEach((t, i) => {
      const b = $('#t' + i);
      b.querySelector('.naam').textContent = t.naam;
      ['zak', 'kluis'].forEach((k) => {
        const el = b.querySelector('.' + k + ' b'),
          van = getoond[i][k],
          naar = t[k];
        if (van === naar && !direct) return;
        getoond[i][k] = naar;
        if (direct || P.snel > 2) {
          el.textContent = naar;
          return;
        }
        const t0 = performance.now(),
          d = 700;
        (function s() {
          if (getoond[i][k] !== naar) return;
          const q = Math.min(1, (performance.now() - t0) / d);
          el.textContent = Math.round(van + (naar - van) * (1 - Math.pow(1 - q, 3)));
          if (q < 1) requestAnimationFrame(s);
        })();
        const dd = document.createElement('i');
        dd.className = 'zweef ' + (naar > van ? 'plus' : 'min');
        dd.textContent = (naar > van ? '+' : '−') + Math.abs(naar - van);
        el.parentNode.appendChild(dd);
        setTimeout(() => dd.remove(), 1700);
      });
      b.querySelector('.slok b').textContent = t.slok;
    });
  ui.beurt = (i) => [0, 1].forEach((q) => $('#t' + q).classList.toggle('aan', q === i));
  ui.badge = (i, t) => {
    const b = $('#t' + i + ' .badge');
    b.textContent = t === null || t === undefined ? '' : t;
    b.classList.toggle('zien', t !== null && t !== undefined);
    if (t !== null) {
      b.classList.remove('tik');
      void b.offsetWidth;
      b.classList.add('tik');
    }
  };
  ui.hud = (v) => document.body.classList.toggle('hud', v);
  ui.ronde = (n, m) => {
    $('#ronde').innerHTML = n
      ? `<span>Ronde</span>${Array.from({ length: m }, (_, i) => `<i class="${i < n - 1 ? 'op' : i === n - 1 ? 'nu' : ''}"></i>`).join('')}`
      : '';
  };

  /* ---------- tekstballon ---------- */
  ui.zeg = async (id, o = {}) => {
    const sein = P.sein,
      tekst = o.tekst || window.INHOUD.LIJNEN[id] || '',
      rin = id.startsWith('r_'),
      pop = o.pop || (rin ? P.stad.rinus : P.ollie),
      b = $('#ballon');
    P.stem.stop();
    if (!rin && P.ollieKomt && !o.blijf) P.ollieKomt();
    b.className = 'zien' + (rin ? ' rinus' : '') + (o.boven ? ' boven' : '');
    b.querySelector('.wie').textContent = rin ? 'Rinus' : 'Ollie Bol';
    const p = b.querySelector('p');
    p.innerHTML = tekst
      .split(' ')
      .map((w) => `<span>${ui.esc(w)}</span>`)
      .join(' ');
    const w = [...p.children],
      { af, duur } = P.stem.zeg(id, tekst, pop);
    let i = 0;
    const t0 = performance.now(),
      n = tekst.length;
    let tel = 0;
    const maten = w.map((x) => (tel += x.textContent.length + 1) / n);
    const stop = P.loop(() => {
      const k = ((performance.now() - t0) / 1000 / (duur * 0.9)) * P.snel;
      while (i < w.length && maten[i] - 0.06 <= k) w[i++].className = 'op';
    });
    let door;
    const klik = belofte((ok) => {
      const a = ui.toets((k) => {
        if (k === ' ' || k === 'enter' || k === 'arrowright') {
          ok();
          return true;
        }
      });
      b.onclick = () => ok();
      door = () => {
        a();
        ok();
      };
    });
    klik.catch(() => {});
    try {
      await Promise.race([af, klik]);
      if (P.sein !== sein) throw new P.Gestopt();
    } finally {
      stop();
      door();
      b.onclick = null;
      w.forEach((x) => {
        x.className = 'op';
      });
      P.stem.stop();
    }
    if (!o.vlug) await P.wacht(0.18);
    if (!o.vast) ui.stil();
  };
  ui.stil = () => {
    $('#ballon').className = '';
  };

  /* ---------- knoppen ---------- */
  ui.knoppen = (lijst, o = {}) =>
    belofte((ok) => {
      const k = $('#keuze'),
        tn = o.team !== undefined ? P.spel.teams[o.team].naam : '';
      k.className =
        'zien ' +
        (o.team === 0 ? 'rood' : o.team === 1 ? 'blauw' : o.gast ? 'gast' : '') +
        (lijst.length > 6 ? ' veel' : '');
      k.innerHTML =
        (tn || o.titel || o.gast
          ? `<h3>${o.gast ? '<em>' + ui.esc(P.spel.gasten.join(' & ')) + '</em>' : tn ? '<em>' + ui.esc(tn) + '</em>' : ''}${o.titel ? ' ' + ui.esc(o.titel) : ''}</h3>`
          : '') + '<div></div>';
      const d = k.lastChild;
      let afTel = null,
        wijs = -1;
      const kies = (i) => {
        af();
        if (afTel) afTel();
        k.className = '';
        k.innerHTML = '';
        P.geluid.knop();
        ok(lijst[i].w);
      };
      lijst.forEach((q, i) => {
        const b = document.createElement('button');
        b.className = 'knop ' + (q.cls || (i === 0 && lijst.length < 3 ? 'goud' : ''));
        b.disabled = !!q.uit;
        const cijfer = lijst.length === 1 ? 'spatie' : i < 9 && lijst.length <= 9 ? i + 1 : '';
        b.innerHTML = `${cijfer ? `<kbd>${cijfer}</kbd>` : ''}${q.stip ? `<i class="stip" style="background:${q.stip}"></i>` : ''}<span>${ui.esc(q.t)}${q.sub ? `<small>${ui.esc(q.sub)}</small>` : ''}</span>`;
        b.onclick = () => kies(i);
        d.appendChild(b);
      });
      const zetWijs = (n) => {
        const kn = [...d.children];
        let i = wijs;
        for (let q = 0; q < kn.length; q++) {
          i = (i + n + kn.length) % kn.length;
          if (!lijst[i].uit) break;
        }
        wijs = i;
        kn.forEach((b, j) => b.classList.toggle('gewezen', j === wijs));
        P.geluid.tik();
      };
      const af = ui.toets((t) => {
        if (lijst.length > 1) {
          if (t === 'arrowright' || t === 'arrowdown') {
            zetWijs(1);
            return true;
          }
          if (t === 'arrowleft' || t === 'arrowup') {
            zetWijs(wijs < 0 ? 0 : -1);
            return true;
          }
          if (t === 'enter' && wijs >= 0) {
            kies(wijs);
            return true;
          }
        }
        if (lijst.length === 1 && (t === ' ' || t === 'enter')) {
          kies(0);
          return true;
        }
        const n = +t - 1;
        if (n >= 0 && n < lijst.length && lijst.length <= 9 && !lijst[n].uit) {
          kies(n);
          return true;
        }
      });
      if (P.tel) afTel = P.tel.vraag(lijst, o, kies);
      if (P.auto) {
        const kan = lijst.map((q, i) => (q.uit ? -1 : i)).filter((i) => i >= 0);
        const s = P.sein;
        setTimeout(() => {
          if (s === P.sein) kies(P.kiesUit(kan));
        }, P.auto);
      }
    });
  let snelTel = null;
  ui.snelknoppen = (l) => {
    const k = $('#keuze');
    if (snelTel) {
      snelTel();
      snelTel = null;
    }
    if (l && P.tel)
      snelTel = P.tel.toon(
        'gast',
        () => ({ k: 'knoppen', titel: 'Raden ze het?', knoppen: l.map((q) => ({ t: q.t, cls: q.cls })) }),
        (s, w) => {
          if (l[w]) stuur(l[w].k, false);
        },
        { vangnet: 1 },
      );
    if (!l) {
      k.className = '';
      k.innerHTML = '';
      return;
    }
    k.className = 'zien';
    k.innerHTML = '<div></div>';
    l.forEach((q) => {
      const b = document.createElement('button');
      b.className = 'knop ' + (q.cls || '');
      b.innerHTML = `<kbd>${q.toon}</kbd><span>${q.t}</span>`;
      b.onclick = () => stuur(q.k, false);
      k.lastChild.appendChild(b);
    });
  };
  ui.getallen = (titel) =>
    belofte((ok) => {
      const f = $('#invoer');
      f.className = 'zien';
      f.innerHTML = `<h3>${ui.esc(titel)}</h3><div>${[0, 1].map((i) => `<label class="${i ? 'blauw' : 'rood'}">${ui.esc(P.spel.teams[i].naam)}<input type="number" inputmode="numeric" min="0" max="999" id="g${i}"></label>`).join('')}</div><button class="knop goud"><kbd>enter</kbd><span>Klopt</span></button>`;
      const a = $('#g0'),
        b = $('#g1');
      const klaar = () => {
        if (a.value === '') {
          a.focus();
          return;
        }
        if (b.value === '') {
          b.focus();
          return;
        }
        f.className = '';
        ok([+a.value, +b.value]);
        f.innerHTML = '';
        P.geluid.knop();
      };
      f.querySelector('button').onclick = klaar;
      [a, b].forEach((x) => {
        x.onkeydown = (e) => {
          if (e.key === 'Enter') klaar();
        };
      });
      setTimeout(() => a.focus(), 60);
      if (P.auto)
        setTimeout(() => {
          a.value = 60 + Math.floor(P.rnd(60));
          b.value = 60 + Math.floor(P.rnd(60));
          klaar();
        }, P.auto);
    });

  /* ---------- kaart, grote tekst, klok, hints ---------- */
  ui.kaart = (o) => {
    const k = $('#kaart');
    if (!o) {
      k.className = '';
      return;
    }
    $('#groot').className = '';
    k.className = 'zien' + (o.klein ? ' klein' : '') + (o.breed ? ' breed' : '') + (o.hoog ? ' hoog' : '');
    k.style.setProperty('--k', o.kleur || '#c21c54');
    k.innerHTML = `<header>${o.ikoon ? `<img src="${P.ikoonUrl(o.ikoon)}" alt="">` : ''}<h2>${ui.esc(o.titel)}</h2></header><div class="lijf">${o.html || `<p>${ui.esc(o.tekst)}</p>`}</div>`;
  };
  let gt;
  ui.groot = (t, o = {}) => {
    const g = $('#groot');
    clearTimeout(gt);
    g.className = '';
    void g.offsetWidth;
    g.innerHTML = `<b>${ui.esc(t)}</b>${o.sub ? `<span>${ui.esc(o.sub)}</span>` : ''}`;
    g.className = 'zien ' + (o.cls || '');
    const s = P.sein;
    return P.wacht(o.duur || 1.4).then(() => {
      if (s === P.sein) g.className = '';
    });
  };
  ui.klok = (n) => {
    const k = $('#klok');
    k.className = n === null || n === undefined ? '' : 'zien' + (n <= 5 ? ' heet' : '');
    if (n !== null && n !== undefined) k.textContent = n;
  };
  ui.hint = (h) => {
    const e = $('#hint');
    e.className = h ? 'zien' : '';
    if (h) e.innerHTML = h;
  };
  ui.midden = (h, c) => {
    const e = $('#midden');
    e.className = h ? 'zien ' + (c || '') : '';
    if (h) e.innerHTML = h;
  };
  ui.aftellen = async () => {
    for (const x of ['3', '2', '1']) {
      P.geluid.tik(1);
      await ui.groot(x, { duur: 0.62 });
    }
    P.geluid.tik(1.8);
    P.los(ui.groot('Start!', { duur: 0.6 }));
  };
  ui.proost = async (l) => {
    l = l.filter((q) => q.n > 0);
    if (!l.length) return;
    P.geluid.glas();
    $('#proost').innerHTML =
      `<h2>Proost!</h2><div>${l.map((q) => `<section style="--k:${q.kleur}"><img src="${P.ikoonUrl('borrel')}" alt=""><strong>${ui.esc(q.wie)}</strong><b>${q.n} ${q.n === 1 ? 'slok' : 'slokken'}</b></section>`).join('')}</div>`;
    $('#proost').className = 'zien';
    try {
      await ui.knoppen([{ t: 'Gedronken', w: 1 }], { tel: 'alle', titel: '' });
    } finally {
      $('#proost').className = '';
    }
  };

  /* ---------- wisselscherm ---------- */
  ui.wissel = async (titel, kleur, f, sub) => {
    const w = $('#wissel');
    w.style.setProperty('--k', kleur || '#c21c54');
    w.innerHTML = titel ? `<div>${sub ? `<small>${ui.esc(sub)}</small>` : ''}<b>${ui.esc(titel)}</b></div>` : '';
    w.className = 'dicht';
    P.geluid.woesj(0.6);
    await P.wacht(0.62);
    await f();
    await P.wacht(titel ? 1.15 : 0.15);
    w.className = 'open';
    P.geluid.woesj(0.5);
    await P.wacht(0.55);
    w.className = '';
  };
})();
