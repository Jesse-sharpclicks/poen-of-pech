/* De telefoon als afstandsbediening */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s),
    V = $('#vlak'),
    esc = (s) =>
      String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const bew = {
    lees(k) {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    zet(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (e) {}
    },
  };
  let id = bew.lees('poen-of-pech:id');
  if (!id) {
    id = 'p' + Math.random().toString(36).slice(2, 12);
    bew.zet('poen-of-pech:id', id);
  }
  let stoel = bew.lees('poen-of-pech:stoel');
  stoel = stoel === null || stoel === '' ? null : +stoel;
  let ws,
    tv = false,
    stoelen = null,
    scherm = null,
    rol = null,
    stand = null,
    balk = {},
    kiezen = false,
    noemen = false,
    netgekozen = false,
    tik = 0;
  const stuur = (m) => {
      if (ws && ws.readyState === 1) ws.send(JSON.stringify(m));
    },
    tril = (p) => {
      try {
        navigator.vibrate && navigator.vibrate(p);
      } catch (e) {}
    };
  const verbind = () => {
    clearTimeout(tik);
    if (ws && ws.readyState < 2) return;
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/lijn?rol=tel&id=${id}`);
    ws.onmessage = (e) => {
      let m;
      try {
        m = JSON.parse(e.data);
      } catch (_) {
        return;
      }
      ontvang(m);
    };
    ws.onclose = () => {
      tv = false;
      scherm = null;
      teken();
      tik = setTimeout(verbind, 900);
    };
  };
  const ontvang = (m) => {
    if (m.t === 'tv') {
      tv = true;
      stuur({ t: 'hoi', stoel });
      if (noemen) teken();
    } else if (m.t === 'geentv') {
      tv = false;
      scherm = null;
      teken();
    } else if (m.t === 'stoelen') {
      stoelen = m.l;
      if (m.jij !== undefined) {
        stoel = m.jij;
        bew.zet('poen-of-pech:stoel', stoel === null ? '' : stoel);
      }
      /* net gaan zitten en nog geen naam: even voorstellen */
      if (netgekozen && stoel !== null) {
        netgekozen = false;
        noemen = !stoelen[stoel].eigen;
        teken();
      } else if (stoel === null || kiezen) {
        noemen = false;
        teken();
      } else kop();
    } else if (m.t === 'scherm') {
      const nieuw = !scherm || scherm.id !== m.s.id;
      scherm = m.s;
      if (nieuw && scherm.k !== 'wacht') tril(60);
      if (!kiezen && !noemen) teken();
    } else if (m.t === 'rol') {
      rol = m.rol;
      voet();
      if (!rol) dicht();
    } else if (m.t === 'stand') {
      stand = m;
      kop();
    } else if (m.t === 'balk') {
      balk = m;
      voet();
    } else if (m.t === 'tril') tril(m.p);
  };
  /* telefoon wakker houden */
  let wl;
  const wakker = async () => {
    try {
      if ('wakeLock' in navigator && isSecureContext) {
        wl = await navigator.wakeLock.request('screen');
        return;
      }
    } catch (e) {}
    const v = $('#wakker');
    v.muted = false;
    v.volume = 0.01;
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(() => {});
    });
  };
  addEventListener('pointerdown', () => {
    if (!wl) wakker();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      wl = null;
      verbind();
    }
  });
  addEventListener('online', verbind);
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  const kleur = (s) => (s === null ? '' : s < 2 ? 'r' : s < 4 ? 'b' : 'g');
  const kop = () => {
    document.body.className = kleur(stoel);
    const k = $('#kop');
    k.hidden = stoel === null || !tv || kiezen || noemen;
    if (k.hidden || !stoelen) return;
    $('#wissel').textContent = stoelen[stoel].naam;
    const t = stand && stand.teams && stoel < 4 ? stand.teams[stoel >> 1] : null;
    $('#geld').innerHTML = t
      ? `<span><small>op zak</small>${+t.zak}</span><span><small>kluis</small>${+t.kluis}</span><span><small>slokken</small>${+t.slok}</span>`
      : stand && stand.teams && stoel > 3
        ? stand.teams.map((q, i) => `<span><small>${i ? 'Blauw' : 'Rood'}</small>${+q.zak + +q.kluis}</span>`).join('')
        : '';
  };
  const voet = () => {
    const f = $('#voet');
    const h = [];
    if (stoel !== null && stoel < 4 && rol) h.push('<button data-rol>Mijn geheime rol</button>');
    if (stoel > 3) {
      if (balk.pauze) h.push('<button data-b="pauze">Pauze</button>');
      if (balk.uitleg) h.push('<button data-b="uitleg">Uitleg overslaan</button>');
      else if (balk.zin) h.push('<button data-b="zin">Zin overslaan</button>');
    }
    f.innerHTML = h.join('');
    f.hidden = !h.length || !tv || kiezen || noemen;
  };
  const wachtscherm = (t, s) => `<h2 class="wacht">${esc(t)}</h2>${s ? `<p>${esc(s)}</p>` : ''}`;
  const LOGO = '<h1 class="logo">Poen <i>of</i><span>Pech</span></h1>';
  let getal = '';
  const rolHtml = (r) =>
    `<div class="rolvlak"><div class="voor"><b>Hou vast</b><span>en zorg dat niemand meekijkt</span></div><div class="achter">${r.is ? `<b>Jij bent het hulpje van Rinus</b><span>Doe dit vanavond zonder dat iemand het merkt:</span><ol>${r.missies.map((m) => `<li>${esc(m)}</li>`).join('')}</ol>` : '<b>Jij speelt gewoon mee</b><span>Maar let goed op de andere drie:</span><ol><li>Wie doet er opeens onhandig bij een spel?</li><li>Wie geeft er vreemd advies over jullie geld?</li><li>Wie wijst er steeds naar een ander?</li></ol>'}</div></div>`;
  const rolVast = () =>
    document.querySelectorAll('.rolvlak').forEach((v) => {
      v.onpointerdown = (e) => {
        e.preventDefault();
        v.classList.add('open');
        gezien = true;
        const k = $('[data-gezien]');
        if (k) k.disabled = false;
      };
      v.onpointerup = v.onpointercancel = v.onpointerleave = () => v.classList.remove('open');
    });
  let gezien = false;
  const dicht = () => {
    $('#los').hidden = true;
    $('#los').innerHTML = '';
  };

  const teken = () => {
    kop();
    voet();
    const s = scherm;
    V.scrollTop = 0;
    V.className = '';
    if (!tv) {
      V.innerHTML = LOGO + wachtscherm('Even verbinden', 'Staat het spel aan op de tv, en zit je op dezelfde wifi?');
      return;
    }
    if (noemen && stoel !== null && stoelen) {
      const q = stoelen[stoel];
      V.innerHTML = `<h2>Hoe heet je?</h2><p>Zo sta je straks op de tv.</p><form><input id="naam" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Je naam" placeholder="${esc(q.eigen ? 'Je naam' : q.naam)}" value="${esc(q.eigen ? q.naam : bew.lees('poen-of-pech:naam') || '')}"><button class="kn goud">Klaar</button></form><button class="kn" data-overslaan>${q.eigen ? 'Terug' : 'Overslaan'}</button>`;
      V.querySelector('form').onsubmit = (e) => {
        e.preventDefault();
        const n = $('#naam').value.trim();
        if (n) {
          bew.zet('poen-of-pech:naam', n);
          stuur({ t: 'naam', naam: n });
        }
        $('#naam').blur();
        noemen = false;
        tril(40);
        teken();
      };
      return;
    }
    if ((stoel === null || kiezen) && stoelen) {
      V.innerHTML = `${kiezen ? '' : LOGO}<h2>Wie ben jij?</h2><div class="lijst vol">${stoelen.map((q, i) => `<button class="kn ${i < 2 ? 'rood' : i < 4 ? 'blauw' : 'goud'}" data-stoel="${i}" ${q.op && i !== stoel ? 'disabled' : ''}>${esc(q.naam)}<small>${q.op && i !== stoel ? 'doet al mee' : i < 2 ? 'Team Rood' : i < 4 ? 'Team Blauw' : 'gastkoppel'}</small></button>`).join('')}</div>${kiezen ? '<button class="kn" data-anders>Mijn naam aanpassen</button><button class="kn" data-terug>Terug</button>' : ''}`;
      return;
    }
    if (!s) {
      V.innerHTML = wachtscherm('Je doet mee!', 'Kijk naar de tv.');
      return;
    }
    const tt = s.titel ? `<h2>${esc(s.titel)}</h2>` : '',
      sub = s.sub ? `<p>${esc(s.sub)}</p>` : '';
    if (s.k === 'wacht') V.innerHTML = wachtscherm(s.tekst, s.sub);
    else if (s.k === 'knoppen') {
      const n = s.knoppen.length,
        cijf = s.knoppen.filter((q) => /^\d+$/.test(q.t)).length > 6;
      V.innerHTML = `${tt}${sub}<div class="lijst ${cijf ? 'cijfers' : n > 4 ? 'vol' : ''}">${s.knoppen.map((q, i) => `<button class="kn ${esc(q.cls || '')} ${cijf && !/^\d+$/.test(q.t) ? 'breed' : ''}" data-w="${i}" ${q.uit ? 'disabled' : ''}>${q.stip ? `<i class="stip" style="background:${esc(q.stip)}"></i>` : ''}${esc(q.t)}${q.sub ? `<small>${esc(q.sub)}</small>` : ''}</button>`).join('')}</div>`;
    } else if (s.k === 'gooi') {
      V.innerHTML = `<h2>${esc(s.titel || 'Jullie zijn aan de beurt')}</h2><button class="dob" aria-label="Gooi de dobbelsteen"><i></i><i style="grid-area:2/2"></i><i style="grid-area:3/3"></i></button><p>Veeg of tik om te gooien</p>`;
      const d = $('.dob');
      let y = 0,
        klaar = 0;
      const gooi = () => {
        if (klaar) return;
        klaar = 1;
        d.classList.add('weg');
        tril([40, 40, 40, 40, 90]);
        const sid = s.id;
        setTimeout(() => stuur({ t: 'kies', id: sid, w: 0 }), 260);
      };
      d.onpointerdown = (e) => {
        y = e.clientY;
        try {
          d.setPointerCapture(e.pointerId);
        } catch (_) {}
      };
      d.onpointermove = (e) => {
        if (e.buttons && y - e.clientY > 45) gooi();
      };
      d.onpointerup = gooi;
    } else if (s.k === 'knal') {
      V.innerHTML = `${tt}<button class="knal">${esc(s.tekst)}</button>${sub}`;
      const b = $('.knal');
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (b.disabled) return;
        stuur({ t: 'kies', id: s.id, w: 1 });
        b.classList.add('in');
        b.disabled = true;
        tril(50);
      };
    } else if (s.k === 'drie') {
      V.innerHTML = `${tt}<div class="drie">${s.namen.map((n, i) => `<button data-i="${i}">${esc(n)}</button>`).join('')}</div>`;
      V.querySelectorAll('.drie button').forEach((b) => {
        b.onpointerdown = (e) => {
          e.preventDefault();
          stuur({ t: 'kies', id: s.id, w: +b.dataset.i });
          tril(30);
        };
      });
    } else if (s.k === 'duw') {
      V.innerHTML = `${tt}<div class="duw">${s.kanten.map((k) => `<button data-d="${k}"><b>${k === 'links' ? '←' : '→'}</b>${k === 'links' ? 'Links' : 'Rechts'}</button>`).join('')}</div>`;
      V.querySelectorAll('.duw button').forEach((b) => {
        const z = (a) => (e) => {
          e.preventDefault();
          if (a === b.classList.contains('in')) return;
          b.classList.toggle('in', a);
          stuur({ t: 'druk', id: s.id, k: b.dataset.d, a: a ? 1 : 0 });
          if (a) tril(15);
        };
        b.onpointerdown = (e) => {
          try {
            b.setPointerCapture(e.pointerId);
          } catch (_) {}
          z(true)(e);
        };
        b.onpointerup = b.onpointercancel = z(false);
      });
    } else if (s.k === 'getal') {
      getal = '';
      V.innerHTML = `${tt}<div class="getal"></div><div class="toets">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'wis', 0, 'ok'].map((q) => `<button class="kn ${q === 'ok' ? 'groen' : ''}" data-g="${q}">${q === 'wis' ? '←' : q === 'ok' ? 'Klaar' : q}</button>`).join('')}</div>`;
    } else if (s.k === 'rol') {
      gezien = false;
      V.innerHTML = `<h2>Jouw geheime rol</h2>${rolHtml(s.rol)}<button class="kn goud" data-gezien disabled>Gezien</button>`;
      rolVast();
    }
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if ('stoel' in d) {
      stoel = +d.stoel;
      kiezen = false;
      netgekozen = true;
      stuur({ t: 'hoi', stoel });
      tril(40);
      scherm = null;
      teken();
    } else if ('anders' in d) {
      kiezen = false;
      noemen = true;
      teken();
    } else if ('overslaan' in d) {
      noemen = false;
      teken();
    } else if ('terug' in d) {
      kiezen = false;
      teken();
    } else if (b.id === 'wissel') {
      kiezen = true;
      teken();
    } else if ('w' in d) {
      stuur({ t: 'kies', id: scherm.id, w: +d.w });
      tril(35);
      V.querySelectorAll('button').forEach((q) => {
        q.disabled = true;
      });
      const sid = scherm.id;
      setTimeout(() => {
        if (scherm && scherm.id === sid)
          V.querySelectorAll('button').forEach((q, i) => {
            q.disabled = !!(scherm.knoppen && scherm.knoppen[i] && scherm.knoppen[i].uit);
          });
      }, 1500);
    } else if ('g' in d) {
      tril(15);
      if (d.g === 'wis') getal = getal.slice(0, -1);
      else if (d.g === 'ok') {
        if (getal) stuur({ t: 'kies', id: scherm.id, w: +getal });
      } else if (getal.length < 3) getal += d.g;
      const g = $('.getal');
      if (g) g.textContent = getal;
    } else if ('gezien' in d) stuur({ t: 'kies', id: scherm.id, w: 1 });
    else if ('b' in d) {
      stuur({ t: 'balk', w: d.b });
      tril(25);
    } else if ('rol' in d) {
      const l = $('#los');
      l.hidden = false;
      l.innerHTML = rolHtml(rol) + '<button class="kn" data-dicht>Sluiten</button>';
      rolVast();
    } else if ('dicht' in d) dicht();
  });
  teken();
  verbind();
})();
