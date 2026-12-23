/* Geluid: effecten uit de synthesizer, ingesproken stem en muziek */
(function () {
  'use strict';
  const P = window.P;
  let ac, uit;
  const S = (P.klank = { stem: true, muziek: true, fx: true });
  const start = () => {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        uit = ac.createDynamicsCompressor();
        uit.connect(ac.destination);
      } catch (e) {
        ac = null;
      }
    }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  };
  P.geluidAan = start;
  const toon = (f, d, o = {}) => {
    if (!ac || !S.fx) return;
    const t = ac.currentTime + (o.na || 0),
      q = ac.createOscillator(),
      g = ac.createGain();
    q.type = o.vorm || 'triangle';
    q.frequency.setValueAtTime(f, t);
    if (o.naar) q.frequency.exponentialRampToValueAtTime(o.naar, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.v || 0.16, t + (o.op || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    q.connect(g).connect(uit);
    q.start(t);
    q.stop(t + d + 0.03);
  };
  let rb;
  const ruis = (d, o = {}) => {
    if (!ac || !S.fx) return;
    if (!rb) {
      rb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const a = rb.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    const t = ac.currentTime + (o.na || 0),
      q = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    q.buffer = rb;
    q.loop = true;
    f.type = o.type || 'bandpass';
    f.Q.value = o.q || 0.8;
    f.frequency.setValueAtTime(o.f || 1200, t);
    if (o.naar) f.frequency.exponentialRampToValueAtTime(o.naar, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.v || 0.2, t + (o.op || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    q.connect(f).connect(g).connect(uit);
    q.start(t, Math.random());
    q.stop(t + d + 0.05);
  };
  P.geluid = {
    klop: (k = 1) => {
      toon(170 + Math.random() * 60, 0.09, { v: 0.2 * (0.4 + k), naar: 80 });
      ruis(0.05, { f: 2600, v: 0.12 * (0.4 + k) });
    },
    tik: (h = 1) => toon(1100 * h, 0.045, { vorm: 'square', v: 0.05 }),
    hup: (i = 0) => {
      toon(420 + i * 55, 0.13, { naar: 640 + i * 60, v: 0.13 });
    },
    plop: () => toon(300, 0.12, { naar: 900, v: 0.2, vorm: 'sine' }),
    knop: () => {
      toon(620, 0.06, { v: 0.1 });
      toon(930, 0.08, { na: 0.04, v: 0.08 });
    },
    munt: (na = 0) => {
      toon(1318, 0.07, { na, vorm: 'square', v: 0.05 });
      toon(1760, 0.28, { na: na + 0.06, vorm: 'square', v: 0.05 });
    },
    kassa: () => {
      for (let i = 0; i < 6; i++) P.geluid.munt(i * 0.075);
      ruis(0.16, { f: 5200, v: 0.1 });
    },
    verlies: () => {
      [392, 370, 349, 262].forEach((f, i) =>
        toon(f, i === 3 ? 0.7 : 0.2, { na: i * 0.19, vorm: 'sawtooth', v: 0.07, naar: i === 3 ? 233 : undefined }),
      );
    },
    goed: () => [523, 659, 784, 1047].forEach((f, i) => toon(f, 0.28, { na: i * 0.075, v: 0.13 })),
    fout: () => {
      toon(196, 0.42, { vorm: 'sawtooth', v: 0.1, naar: 150 });
      toon(185, 0.42, { vorm: 'sawtooth', v: 0.1, naar: 140 });
    },
    win: () => {
      [
        [523, 0],
        [523, 0.13],
        [523, 0.26],
        [698, 0.39],
        [659, 0.62],
        [698, 0.78],
        [784, 0.94],
        [1047, 1.1],
      ].forEach(([f, na], i) => {
        toon(f, i > 6 ? 0.9 : 0.22, { na, vorm: 'sawtooth', v: 0.07 });
        toon(f / 2, i > 6 ? 0.9 : 0.22, { na, v: 0.1 });
      });
      ruis(1, { na: 1.1, f: 7000, v: 0.07 });
    },
    buzz: (i) => {
      toon(i ? 330 : 440, 0.32, { vorm: 'square', v: 0.11 });
      toon(i ? 495 : 660, 0.32, { vorm: 'square', v: 0.06 });
    },
    boem: () => {
      ruis(0.9, { type: 'lowpass', f: 1500, naar: 90, v: 0.55 });
      toon(110, 0.6, { naar: 34, v: 0.5, vorm: 'sine' });
    },
    knal: () => {
      toon(240, 0.12, { naar: 1400, v: 0.3, vorm: 'sine' });
      ruis(1.6, { type: 'highpass', f: 1800, v: 0.24, op: 0.02 });
    },
    woesj: (d = 0.5) => ruis(d, { f: 500, naar: 3200, v: 0.16, op: d * 0.5, q: 1.2 }),
    doek: () => ruis(1.2, { f: 700, naar: 420, v: 0.09, op: 0.4, q: 0.6 }),
    jat: () => {
      [880, 830, 784, 740, 698].forEach((f, i) => toon(f, 0.09, { na: i * 0.06, vorm: 'square', v: 0.05 }));
    },
    piep: () => {
      toon(2100, 0.09, { naar: 2900, v: 0.07, vorm: 'sine' });
      toon(2300, 0.1, { na: 0.12, naar: 3100, v: 0.07, vorm: 'sine' });
    },
    sis: () => ruis(0.3, { type: 'highpass', f: 4200, v: 0.1 }),
    glas: () => {
      toon(2093, 0.7, { v: 0.1, vorm: 'sine' });
      toon(3136, 0.8, { v: 0.06, vorm: 'sine' });
      toon(2637, 0.6, { na: 0.02, v: 0.05, vorm: 'sine' });
    },
    trom: (d = 1.6) => {
      for (let i = 0; i < d * 22; i++)
        ruis(0.05, { na: i / 22, f: 260, v: 0.1 + (0.16 * i) / (d * 22), type: 'lowpass' });
      ruis(0.7, { na: d, f: 6000, v: 0.16 });
      toon(130, 0.5, { na: d, naar: 60, v: 0.3 });
    },
    lach: () => {
      for (let i = 0; i < 5; i++)
        toon(1500 - i * 60, 0.07, { na: i * 0.1, naar: 1900 - i * 60, v: 0.07, vorm: 'sine' });
    },
  };

  /* ---------- stem ---------- */
  const pot = {};
  const bron = (id) => {
    if (!pot[id]) {
      const a = new Audio();
      a.preload = 'auto';
      a.src = 'onderdelen/stem/' + id + '.mp3';
      pot[id] = a;
    }
    return pot[id];
  };
  P.stem = { nu: null, laad: (ids) => ids.forEach(bron) };
  P.stem.stop = () => {
    const n = P.stem.nu;
    if (n) {
      P.stem.nu = null;
      n.el && n.el.pause();
      if (n.spraak)
        try {
          speechSynthesis.cancel();
        } catch (e) {}
      n.klaar();
    }
  };
  /* geeft {af: Promise}. pop is Ollie of Rinus, die beweegt mee */
  P.stem.zeg = (id, tekst, pop) => {
    P.stem.stop();
    const m = (window.STEM || {})[id],
      duur = m ? m.d : Math.max(1.4, (tekst || '').length * 0.062);
    let ok;
    const af = new Promise((r) => {
        ok = r;
      }),
      n = {
        id,
        t0: performance.now(),
        duur,
        pop,
        m: m && m.m,
        klaar: () => {
          if (n.weg) return;
          n.weg = 1;
          if (pop) pop.praat = 0;
          ok();
        },
      };
    P.stem.nu = n;
    const zonder = () => {
      if (n.weg || n.el === null) return;
      n.el = null;
      n.los = 1;
      if (S.stem && 'speechSynthesis' in window && !m) {
        try {
          const u = new SpeechSynthesisUtterance(tekst);
          u.lang = 'nl-NL';
          const v = speechSynthesis.getVoices().find((x) => /^nl/i.test(x.lang));
          if (v) u.voice = v;
          u.rate = 1.06;
          u.onend = () => n.klaar();
          n.spraak = 1;
          speechSynthesis.speak(u);
        } catch (e) {}
      }
      setTimeout(() => n.klaar(), (duur * 1000) / P.snel + (n.spraak ? 2500 : 0));
    };
    if (S.stem && m && P.snel < 2) {
      const a = bron(id);
      n.el = a;
      a.currentTime = 0;
      a.volume = 1;
      a.onended = () => n.klaar();
      a.onerror = zonder;
      const p = a.play();
      p && p.catch(zonder);
      setTimeout(
        () => {
          if (n.el === a) n.klaar();
        },
        duur * 1000 + 2500,
      );
    } else zonder();
    return { af, duur };
  };
  P.loop((dt, t) => {
    const n = P.stem.nu;
    if (!n || !n.pop || n.weg) return;
    if (n.el === null && !n.los) return;
    const s = n.el ? n.el.currentTime : ((performance.now() - n.t0) / 1000) * P.snel;
    if (n.m) {
      const q = n.m;
      n.pop.praat = (+q[Math.min(q.length - 1, Math.floor((s + 0.03) / 0.04))] || 0) / 9;
    } else n.pop.praat = Math.abs(Math.sin(t * 13)) * (0.5 + 0.5 * Math.sin(t * 5));
  });

  /* ---------- muziek met zachte lus ---------- */
  const muz = {};
  let nu = null,
    vol = 0;
  P.muziek = {
    basis: 0.3,
    zet: (naam) => {
      if (nu === naam) return;
      nu = naam;
      if (naam && !muz[naam]) {
        const mk = () => {
          const a = new Audio('onderdelen/stem/' + naam + '.mp3');
          a.preload = 'auto';
          a.volume = 0;
          return a;
        };
        muz[naam] = { a: [mk(), mk()], i: 0, v: 0 };
      }
    },
  };
  P.loop((dt) => {
    const pr = P.stem.nu && !P.stem.nu.weg;
    vol += ((pr ? 0.3 : 1) * (S.muziek ? P.muziek.basis : 0) - vol) * Math.min(1, dt * 4);
    for (const k in muz) {
      const m = muz[k],
        actief = k === nu;
      m.v = P.klem(m.v + (actief ? dt * 1.2 : -dt * 1.5));
      const a = m.a[m.i],
        b = m.a[1 - m.i];
      if (m.v > 0 && S.muziek) {
        if (a.paused && ac && actief && !document.hidden) a.play().catch(() => {});
        const d = a.duration || 60,
          rest = d - a.currentTime,
          x = 1.4;
        if (rest < x && a.currentTime > 5 && b.paused) {
          b.currentTime = 0;
          b.play().catch(() => {});
          m.wissel = 1;
        }
        if (m.wissel) {
          const q = P.klem(1 - rest / x);
          a.volume = P.klem(m.v * vol * (1 - q));
          b.volume = P.klem(m.v * vol * q);
          if (rest < 0.05 || a.ended) {
            a.pause();
            a.currentTime = 0;
            m.i = 1 - m.i;
            m.wissel = 0;
          }
        } else a.volume = P.klem(m.v * vol);
      } else if (!a.paused) {
        a.pause();
        b.pause();
        m.wissel = 0;
      }
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) for (const k in muz) muz[k].a.forEach((a) => a.pause());
  });
})();
