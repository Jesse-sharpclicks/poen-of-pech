/* Beginscherm, instellingen, menu en de geheime rol op de telefoon */
(function () {
  'use strict';
  const P = window.P,
    ui = P.ui,
    $ = ui.$,
    I = window.INHOUD,
    esc = ui.esc,
    B = $('#begin'),
    PN = $('#paneel');
  let gebouwd = 0,
    af3d;
  const klaar = () => {
    document.body.dataset.klaar = '1';
    $('#laden').classList.add('weg');
  };
  P.MAKER =
    '<p class="maker">Gemaakt door <a href="https://sharpclicks.nl" target="_blank" rel="noopener" aria-label="SharpClicks">' +
    P.WOORDMERK +
    '</a></p>';
  /* op de website doen telefoons niet mee, dan wijzen we naar de download */
  const online = location.protocol === 'https:',
    HULP = 'https://github.com/Jesse-sharpclicks/poen-of-pech#spelen';
  const hulp = online
    ? `<a class="knop hulp" href="${HULP}" target="_blank" rel="noopener"><span>Speel met je telefoons<small>gratis te downloaden</small></span></a>`
    : '';
  const logo = '<h1 class="logo"><span>Poen</span><i>of</i><span>Pech</span></h1>';
  const bouwWereld = async () => {
    if (gebouwd) return;
    gebouwd = 1;
    await Promise.all([document.fonts.load('40px Bagel'), document.fonts.load('600 20px Figtree')]).catch(() => {});
    const s = P.maakStad();
    P.sc.add(s.groep);
    const t = P.maakTheater();
    P.sc.add(t.groep);
    s.licht();
    P.begin();
    P.stem.laad(Object.keys(I.LIJNEN).slice(0, 12));
    setTimeout(() => P.stem.laad(Object.keys(I.LIJNEN)), 5000);
  };

  /* ---------- begin ---------- */
  P.naarBegin = () => {
    P.stopAlles();
    P.pauze = false;
    P.olleWeg();
    ui.hud(false);
    ui.beurt(-1);
    $('#overslaan').className = 'knop';
    $('#wissel').className = '';
    if (!P.spel) P.nieuw();
    P._.naarStad();
    P.muziek.basis = 0.3;
    const st = P.stad;
    st.zetPion(0, 0);
    st.zetPion(1, 0);
    document.body.classList.add('beginnen');
    P.camNu([-3.6, 6.4, 19.6], [-4.4, 1.5, 0], 36);
    st.groep.add(P.ollie.groep);
    P.ollie.groep.visible = true;
    P.ollie.groep.position.set(-1.2, 0.05, 9);
    P.ollie.groep.rotation.set(0, -0.15, 0);
    P.ollie.groep.scale.setScalar(0.85);
    P.ollie.houding = 'zwaai';
    P.ollie.stemming = 'blij';
    const oud = P.oudeStand();
    if (oud) {
      /* de namen in het beheer gaan voor de namen in een bewaarde stand */
      P.herstel(oud);
      P.namenAnders();
    }
    B.hidden = false;
    B.innerHTML = `${logo}<p class="onder"></p><p class="tegen"></p><nav>${oud ? '<button class="knop goud groot" data-a="verder"><span>Verder spelen<small>ronde ' + Math.min(oud.ronde, oud.rondes) + ' van ' + oud.rondes + '</small></span></button><button class="knop" data-a="start"><span>Nieuwe show</span></button>' : '<button class="knop goud groot" data-a="start"><span>Start de show</span></button>'}<button class="knop" data-a="los"><span>Los spel</span></button><button class="knop" data-a="inst"><span>Beheer</span></button><button class="knop" data-a="rol"><span>Geheime rol</span></button><button class="knop" data-a="vol"><span>Volledig scherm</span></button></nav>${hulp}${P.MAKER}`;
    P.toonNamen();
  };
  /* namen op het beginscherm, en in het beheer als dat openstaat */
  P.toonNamen = () => {
    const o = B.querySelector('.onder'),
      t = B.querySelector('.tegen'),
      T = P.inst.teams;
    if (o)
      o.textContent =
        P.eigenNaam(4) || P.eigenNaam(5)
          ? 'De gameshow van ' + P.inst.gasten.join(' en ')
          : 'Een gameshow voor de feestdagen';
    if (t)
      t.innerHTML = `<b class="rood">${esc(T[0].join(' & '))}</b> tegen <b class="blauw">${esc(T[1].join(' & '))}</b>`;
    PN.querySelectorAll('[data-n]').forEach((e) => {
      if (e !== document.activeElement) e.value = P.eigenNaam(+e.dataset.n) ? P.naam(+e.dataset.n) : '';
    });
  };
  const weg = () => {
    B.hidden = true;
    document.body.classList.remove('beginnen');
    P.olleWeg();
  };
  B.onclick = (e) => {
    const a = e.target.closest('[data-a]');
    if (!a) return;
    P.geluidAan();
    P.geluid.knop();
    const w = a.dataset.a;
    if (w === 'start') {
      /* nog geen enkele naam bekend: eerst even voorstellen */
      if ([0, 1, 2, 3].some(P.eigenNaam)) start();
      else voorstellen();
    } else if (w === 'verder') {
      weg();
      P.stopAlles();
      P.herstel(P.oudeStand());
      P.show(true);
    } else if (w === 'inst') instel();
    else if (w === 'los') los();
    else if (w === 'rol') rol();
    else if (w === 'vol') vol();
    else if (w === 'spel') {
      spelOpenen();
    }
  };
  const start = () => {
    weg();
    P.stopAlles();
    P.nieuw();
    P.show(false);
  };
  const vol = () => {
    const d = document;
    try {
      d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen().catch(() => {});
    } catch (e) {}
  };
  const open = (h, k) => {
    PN.hidden = false;
    PN.className = k || '';
    PN.innerHTML = `<div class="vel">${h}</div>`;
  };
  const dicht = () => {
    PN.hidden = true;
    PN.innerHTML = '';
  };

  /* ---------- los spel ---------- */
  const los = () => {
    open(
      `<header><h2>Los spel</h2><button class="knop" data-x>Sluiten</button></header><p>Handig om te oefenen. De stand van de show verandert niet.</p><div class="spellen">${P.SPELLEN.map((s) => `<button data-s="${s.id}" style="--k:${s.kleur}"><b>${esc(s.naam)}</b><small>${s.soort === 'kamer' ? 'in de kamer' : 'op het scherm'}</small></button>`).join('')}</div>`,
    );
    PN.onclick = (e) => {
      if (e.target.closest('[data-x]') || e.target === PN) return dicht();
      const b = e.target.closest('[data-s]');
      if (b) {
        dicht();
        weg();
        P.stopAlles();
        P.oefen(b.dataset.s);
      }
    };
  };

  /* ---------- wie doen er mee ---------- */
  const veld = (s, wat) =>
    `<input data-n="${s}" value="${P.eigenNaam(s) ? esc(P.naam(s)) : ''}" placeholder="${esc(P.leegNaam(s))}" aria-label="${wat}" maxlength="14" autocomplete="off" spellcheck="false">`;
  const velden = () =>
    `<div class="velden"><fieldset class="rood"><legend>Team Rood</legend>${veld(0, 'Speler 1, rood')}${veld(1, 'Speler 2, rood')}</fieldset><fieldset class="blauw"><legend>Team Blauw</legend>${veld(2, 'Speler 3, blauw')}${veld(3, 'Speler 4, blauw')}</fieldset><fieldset class="gast"><legend>Gastkoppel</legend>${veld(4, 'Gast 1')}${veld(5, 'Gast 2')}</fieldset></div>`;
  const voorstellen = () => {
    open(
      `<header><h2>Wie doen er mee?</h2><button class="knop" data-x>Terug</button></header>${P.tel && P.tel.net ? '<p>Vul de namen in, of laat iedereen het op de eigen telefoon doen.</p>' : '<p>Vul de namen in. Het gastkoppel zit niet in een team, maar drinkt mee als beide teams het goed hebben.</p>'}${velden()}<p class="klein">Speel je met alcohol? Dan alleen boven de 18. Met fris is het spel net zo leuk.</p><button class="knop goud groot" data-start><span>Start de show</span></button>`,
    );
    PN.oninput = (e) => {
      if (e.target.dataset.n) P.zetNaam(+e.target.dataset.n, e.target.value);
    };
    PN.onclick = (e) => {
      if (e.target === PN || e.target.closest('[data-x]')) return dicht();
      if (e.target.closest('[data-start]')) {
        dicht();
        start();
      }
    };
    PN.onkeydown = (e) => {
      if (e.key !== 'Enter' || !e.target.dataset.n) return;
      e.preventDefault();
      const l = [...PN.querySelectorAll('input,[data-start]')];
      l[l.indexOf(e.target) + 1].focus();
    };
    const f = PN.querySelector('input');
    if (f && !(P.tel && P.tel.net)) f.focus();
  };

  /* ---------- beheer ---------- */
  const KAARTEN = [
    ['KLUSSEN', 'Klusjes', 'opdracht | beloning'],
    ['PECH', 'Pechkaarten', 'tekst | geld | slokken | wie (team, ander, allen of gast)'],
    ['MINDER', 'Wie doet het voor minder?', 'opdracht | startbedrag'],
    ['WOORDEN', 'Rug naar de tv', 'één woord per regel'],
    ['WIJS', 'Wijs ze aan', 'één vraag per regel, over het gastkoppel'],
    ['MISSIES', 'Hulpje van Rinus', 'één geheime opdracht per regel, minstens drie'],
  ];
  const instel = (tab) => {
    const N = P.inst,
      k = P.klank;
    tab = tab || 'spelers';
    open(
      `<header><h2>Beheer</h2><button class="knop goud" data-x>Klaar</button></header><div class="tabs">${[
        ['spelers', 'Spelers'],
        ['spellen', 'Spellen'],
        ['kaarten', 'Kaartjes'],
        ['bestand', 'Bewaren'],
      ]
        .map(([a, b]) => `<button data-t="${a}" class="${a === tab ? 'aan' : ''}">${b}</button>`)
        .join('')}</div>${
        tab === 'spelers'
          ? `<p>Spelers kunnen hun naam ook op hun eigen telefoon invullen.</p>${velden()}<div class="rij"><span>Hoe lang?</span>${[
              [3, 'Kort', '3 rondes'],
              [6, 'Gewoon', '6 rondes'],
              [9, 'Lang', '9 rondes'],
            ]
              .map(
                ([n, a, b]) =>
                  `<button class="kies ${N.rondes === n ? 'aan' : ''}" data-r="${n}"><b>${a}</b><small>${b}</small></button>`,
              )
              .join(
                '',
              )}</div><label class="vink"><input type="checkbox" data-h ${N.hulpje ? 'checked' : ''}><span><b>Rinus heeft een hulpje</b><small>Eén van de vier werkt stiekem voor de rat. Je hebt er een telefoon bij nodig.</small></span></label><label class="vink"><input type="checkbox" data-k="stem" ${k.stem ? 'checked' : ''}><span><b>Stem van Ollie</b></span></label><label class="vink"><input type="checkbox" data-k="muziek" ${k.muziek ? 'checked' : ''}><span><b>Muziek</b></span></label><label class="vink"><input type="checkbox" data-k="fx" ${k.fx ? 'checked' : ''}><span><b>Geluidjes</b></span></label>`
          : tab === 'spellen'
            ? `<p>Zet uit wat je niet wilt spelen. Bij zes rondes komen er zes voorbij.</p>${P.SPELLEN.map((s) => `<label class="vink"><input type="checkbox" data-u="${s.id}" ${N.uit.includes(s.id) ? '' : 'checked'}><span><b>${esc(s.naam)}</b><small>${esc(s.regels[0])}</small></span></label>`).join('')}`
            : tab === 'bestand'
              ? `<p>Alles wat je hier instelt, blijft op deze computer staan. Wil je het meenemen naar een andere computer of delen? Sla het op als bestand.</p><div class="rij"><button class="knop" data-f="op">Opslaan als bestand</button><button class="knop" data-f="in">Bestand inladen</button><button class="knop" data-f="leeg">Alles terugzetten</button></div><input type="file" accept=".json,application/json" hidden><p id="uitslag" aria-live="polite"></p>`
              : `<p>Eén kaartje per regel. Leeg maken zet de gewone kaartjes terug.</p>${KAARTEN.map(([id, a, b]) => `<label class="tekst"><b>${a}</b><small>${esc(b)}</small><textarea data-c="${id}" rows="7" spellcheck="false">${esc(P.lijst(id).join('\n'))}</textarea></label>`).join('')}`
      }`,
    );
    PN.oninput = (e) => {
      const d = e.target.dataset,
        v = e.target.value;
      if (d.n) return P.zetNaam(+d.n, v);
      if (e.target.type === 'file') return;
      if ('h' in d) N.hulpje = e.target.checked;
      else if (d.k) k[d.k] = e.target.checked;
      else if (d.u) N.uit = e.target.checked ? N.uit.filter((x) => x !== d.u) : [...N.uit, d.u];
      else if (d.c) {
        const l = v
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean);
        if (!l.length || l.join('\n') === I[d.c].join('\n')) delete N.kaarten[d.c];
        else N.kaarten[d.c] = l;
      }
      P.bewaarInst();
    };
    PN.onclick = (e) => {
      const x = e.target.closest('button');
      if (e.target === PN || (x && 'x' in x.dataset)) {
        dicht();
        if (!B.hidden) P.naarBegin();
        return;
      }
      if (!x) return;
      if (x.dataset.t) instel(x.dataset.t);
      if (x.dataset.r) {
        N.rondes = +x.dataset.r;
        P.bewaarInst();
        instel('spelers');
      }
      if (x.dataset.f) bestand(x);
    };
    PN.onkeydown = null;
  };
  /* instellingen als bestand: opslaan, inladen, terugzetten */
  const bestand = (x) => {
    const zeg = (t) => {
        const u = $('#uitslag');
        if (u) u.textContent = t;
      },
      w = x.dataset.f;
    if (w === 'op') {
      P.bewaarInst();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify({ spel: 'poen-of-pech', versie: 1, ...P.inst }, null, 2)], {
          type: 'application/json',
        }),
      );
      a.download = 'poen-of-pech-instellingen.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      zeg('Opgeslagen bij je downloads.');
    } else if (w === 'in') {
      const f = PN.querySelector('input[type=file]');
      f.value = '';
      f.onchange = async () => {
        try {
          if (!f.files[0]) return;
          const o = JSON.parse(await f.files[0].text());
          if (!o || o.spel !== 'poen-of-pech') throw Error('ander bestand');
          P.zetInst(o);
          zeg('Ingeladen. Alles staat klaar.');
        } catch (e) {
          zeg('Dit is geen instellingenbestand van Poen of Pech. Er is niets veranderd.');
        }
      };
      f.click();
    } else if (x.dataset.zeker) {
      P.zetInst({});
      instel('bestand');
      $('#uitslag').textContent = 'Alles staat weer zoals het was.';
    } else {
      x.dataset.zeker = 1;
      x.textContent = 'Zeker weten? Namen en kaartjes gaan weg';
    }
  };

  /* ---------- menu tijdens de show ---------- */
  ui.menu = () => {
    if (!PN.hidden && !P.pauze) return;
    if (!PN.hidden) {
      P.pauze = false;
      dicht();
      return;
    }
    if (!B.hidden || document.body.classList.contains('telefoon')) return;
    P.pauze = true;
    const S = P.spel,
      k = P.klank;
    const teken = () => {
      open(
        `<header><h2>Pauze</h2><button class="knop goud" data-m="door">Verder</button></header><div class="stand">${S.teams.map((t, i) => `<section class="${i ? 'blauw' : 'rood'}"><b>${esc(t.naam)}</b><span>op zak ${t.zak}</span><div><button class="knop" data-m="g,${i},-50">− 50</button><button class="knop" data-m="g,${i},50">+ 50</button></div></section>`).join('')}</div><nav>${P.bezigSpel ? '<button class="knop" data-m="over"><span>Dit spel overslaan</span></button>' : ''}<button class="knop" data-m="stem"><span>Stem: ${k.stem ? 'aan' : 'uit'}</span></button><button class="knop" data-m="muziek"><span>Muziek: ${k.muziek ? 'aan' : 'uit'}</span></button><button class="knop" data-m="fx"><span>Geluidjes: ${k.fx ? 'aan' : 'uit'}</span></button><button class="knop" data-m="vol"><span>Volledig scherm</span></button><button class="knop" data-m="stop"><span>Naar het begin<small>de stand blijft bewaard</small></span></button></nav>`,
        'pauze',
      );
    };
    teken();
    PN.oninput = null;
    PN.onclick = (e) => {
      const b = e.target.closest('[data-m]');
      if (!b) return;
      const [m, i, n] = b.dataset.m.split(',');
      if (m === 'door') {
        P.pauze = false;
        dicht();
      } else if (m === 'g') {
        const t = S.teams[i];
        t.zak = Math.max(0, t.zak + +n);
        ui.teams(S.teams, true);
        teken();
      } else if (m === 'over') {
        P.pauze = false;
        dicht();
        P.slaSpelOver();
      } else if (m === 'vol') vol();
      else if (m === 'stop') {
        P.pauze = false;
        dicht();
        P.naarBegin();
      } else {
        k[m] = !k[m];
        if (m === 'stem' && !k.stem && P.stem.nu && P.stem.nu.el) P.stem.nu.el.volume = 0;
        P.bewaarInst();
        teken();
      }
    };
  };
  $('#menuknop').onclick = () => ui.menu();

  /* ---------- geheime rol op de telefoon ---------- */
  const rol = (code = '') => {
    document.body.classList.add('telefoon');
    PN.hidden = true;
    B.hidden = false;
    const T = P.inst.teams,
      na = T.flatMap((q, i) => q.map((n) => ({ n, i })));
    B.innerHTML = `<div class="rol"><h2>Geheime rol</h2><p>Vul de code in die op de tv staat.</p><input id="code" inputmode="numeric" maxlength="4" placeholder="0000" value="${code}" aria-label="Code van de tv"><div id="wie"></div><button class="knop klein" data-terug><span>Terug</span></button></div>`;
    const c = $('#code'),
      w = $('#wie');
    const namen = () => {
      w.innerHTML = /^\d{4}$/.test(c.value)
        ? `<p>Wie ben jij?</p>${na.map((q, i) => `<button class="knop ${q.i ? 'blauw' : 'rood'}" data-w="${i}"><span>${esc(q.n)}</span></button>`).join('')}`
        : '';
    };
    c.oninput = () => {
      c.value = c.value.replace(/\D/g, '');
      namen();
      if (c.value.length === 4) c.blur();
    };
    namen();
    c.onkeydown = (e) => {
      if (e.key === 'Enter') c.blur();
    };
    $('.rol').onclick = (e) => {
      e.stopPropagation();
      if (e.target.closest('[data-terug]')) {
        document.body.classList.remove('telefoon');
        klein() && !gebouwd ? poort() : P.naarBegin();
        return;
      }
      const b = e.target.closest('[data-w]');
      if (b) kijk(c.value, +b.dataset.w, na[+b.dataset.w].n);
    };
  };
  const kijk = (code, i, naam) => {
    const h = P.geheim(code),
      is = h.wie === i,
      r = $('.rol');
    r.innerHTML = `<h2>${esc(naam)}</h2><p>Zorg dat niemand meekijkt en hou het vlak hieronder ingedrukt.</p><div class="vlak" id="vlak"><div class="voor"><b>Hou vast</b><small>om je rol te zien</small></div><div class="achter">${is ? `<b>Jij bent het hulpje van Rinus</b><p>Doe dit vanavond zonder dat iemand het merkt:</p><ol>${h.missies.map((m) => `<li>${esc(m)}</li>`).join('')}</ol>` : `<b>Jij speelt gewoon mee</b><p>Maar let goed op de andere drie:</p><ol><li>Wie doet er opeens onhandig bij een spel?</li><li>Wie geeft er vreemd advies over jullie geld?</li><li>Wie wijst er steeds naar een ander?</li></ol>`}</div></div><button class="knop goud" data-klaar><span>Gezien, geef door</span></button>`;
    const v = $('#vlak'),
      aan = (e) => {
        e.preventDefault();
        v.classList.add('open');
      },
      uit = () => v.classList.remove('open');
    v.addEventListener('pointerdown', aan);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((q) => v.addEventListener(q, uit));
    v.addEventListener('contextmenu', (e) => e.preventDefault());
    v.addEventListener('keydown', () => {});
    $('[data-klaar]').onclick = (e) => {
      e.stopPropagation();
      rol(code);
    };
    r.onclick = (e) => e.stopPropagation();
  };

  /* ---------- opstarten ---------- */
  /* afstandsbediening van de tv: pijltjes schuiven, OK kiest */
  addEventListener('keydown', (e) => {
    if (!/^Arrow/.test(e.key) || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const vak = !PN.hidden ? PN : !B.hidden ? B : null;
    if (!vak) return;
    const l = [...vak.querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetParent);
    if (!l.length) return;
    const i = l.indexOf(document.activeElement),
      n = /Right|Down/.test(e.key) ? 1 : -1;
    l[i < 0 ? 0 : (i + n + l.length) % l.length].focus();
  });
  const klein = () => innerWidth < 700;
  const poort = () => {
    document.body.classList.add('telefoon');
    B.hidden = false;
    if (online) {
      B.innerHTML = `<div class="rol">${logo}<p>Een gratis 3D-gameshow voor de feestdagen. Je speelt hem op een laptop aan de tv, met je telefoons als afstandsbediening.</p><a class="knop goud groot" href="${HULP}"><span>Zo speel je het</span></a><button class="knop" data-a="spel"><span>Alvast rondkijken</span></button><button class="knop" data-a="rol"><span>Geheime rol</span></button>${P.MAKER}</div>`;
      return;
    }
    B.innerHTML = `<div class="rol">${logo}<p>De show zelf speel je op een laptop met tv. Op je telefoon bekijk je hier alleen je geheime rol.</p><button class="knop goud groot" data-a="rol"><span>Geheime rol</span></button><button class="knop" data-a="spel"><span>Toch de show openen</span></button>${P.MAKER}</div>`;
  };
  const spelOpenen = async () => {
    document.body.classList.remove('telefoon');
    $('#laden').classList.remove('weg');
    await bouwWereld();
    P.naarBegin();
    klaar();
  };
  (async () => {
    try {
      if (P.tel) P.tel.start();
      if (location.hash === '#rol') {
        rol();
        klaar();
      } else if (klein()) {
        poort();
        klaar();
      } else {
        await new Promise((r) => setTimeout(r, 30));
        await bouwWereld();
        P.naarBegin();
        requestAnimationFrame(() => setTimeout(klaar, 350));
      }
    } catch (e) {
      console.error(e);
      $('#laden').innerHTML =
        '<b>Het lukt niet</b><span>Deze browser kan de 3D-wereld niet tekenen. Probeer Chrome of Edge.</span>';
    }
  })();
  void af3d;
})();
