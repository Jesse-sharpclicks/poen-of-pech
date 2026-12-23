/* De personages: Ollie Bol, Rinus de rat en de twee pionnen */
(function () {
  'use strict';
  const T = THREE,
    P = window.P,
    { mesh, mat, lak, goud, G } = P;
  const groep = (o, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    o && o.add(g);
    return g;
  };
  const ruis = (x, y, z) =>
    Math.sin(x * 5.1 + y * 3.3) * 0.5 +
    Math.sin(y * 7.7 + z * 4.1 + 1.3) * 0.35 +
    Math.sin(z * 9.3 + x * 6.2 + 4) * 0.25;

  /* een knapperige oliebol */
  P.oliebolGeo = (() => {
    let g;
    return () => {
      if (g) return g;
      g = new T.SphereGeometry(1, 64, 48);
      const p = g.attributes.position,
        k = [],
        a = P.C('#e08a34'),
        b = P.C('#a9501a'),
        c = P.C('#f4ab4e'),
        v = new T.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const n = ruis(v.x, v.y, v.z),
          m = ruis(v.x * 2.3 + 3, v.y * 2.1, v.z * 2.2),
          s = 1 + n * 0.032 + m * 0.014;
        p.setXYZ(i, v.x * s, v.y * s * 0.94, v.z * s);
        const q = a.clone().lerp(n > 0 ? c : b, Math.min(1, Math.abs(n) * 0.8));
        q.lerp(b, P.klem(-v.y * 0.5 + 0.05));
        k.push(q.r, q.g, q.b);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(k, 3));
      g.computeVertexNormals();
      return g;
    };
  })();
  P.oliebolMat = () =>
    P._om ||
    (P._om = new T.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.62,
      envMapIntensity: 0.5,
      clearcoat: 0.25,
      clearcoatRoughness: 0.5,
    }));
  P.suikerGeo = (() => {
    let g;
    return () => {
      if (g) return g;
      g = new T.SphereGeometry(1.045, 64, 30, 0, 6.2832, 0, 1.25);
      const p = g.attributes.position,
        v = new T.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const h = Math.atan2(v.z, v.x),
          rand = 0.56 + Math.sin(h * 5) * 0.1 + Math.sin(h * 11 + 1) * 0.06,
          y = v.y / 1.045,
          dik = P.klem((y - rand) * 6, -1, 1),
          s = (dik < 0 ? 0.93 + (dik + 1) * 0.07 : 1 + dik * 0.035) + ruis(v.x * 1.6, v.y * 1.6, v.z * 1.6) * 0.012;
        p.setXYZ(i, v.x * s, v.y * s * 0.95, v.z * s);
      }
      g.computeVertexNormals();
      return g;
    };
  })();
  P.suikerMat = () =>
    mat('#fffaf4', { roughness: 0.85, sheen: 1, sheenRoughness: 0.5, sheenColor: new T.Color('#ffffff') });
  P.oliebol = (s = 1, ouder, x = 0, y = 0, z = 0, suiker = true) => {
    const g = groep(ouder, x, y, z);
    g.scale.setScalar(s);
    mesh(P.oliebolGeo(), P.oliebolMat(), 0, 0, 0, g);
    if (suiker) mesh(P.suikerGeo(), P.suikerMat(), 0, 0, 0, g);
    return g;
  };

  function oog(o, x, y, z, s, kleur) {
    const g = groep(o, x, y, z);
    g.scale.setScalar(s);
    mesh(G.bol(28), lak('#ffffff'), 0, 0, 0, g).scale.set(1, 1.16, 0.62);
    const pu = groep(g, 0, 0, 0.46);
    mesh(G.bol(20), lak(kleur), 0, 0, 0, pu).scale.set(0.56, 0.62, 0.2);
    mesh(G.bol(16), lak('#24101a'), 0, 0, 0.1, pu).scale.set(0.34, 0.4, 0.16);
    mesh(G.bol(10), P.gloei('#ffffff', 1), 0.14, 0.2, 0.23, pu, false).scale.setScalar(0.12);
    return { g, pu };
  }

  /* ================= OLLIE BOL ================= */
  P.maakOllie = () => {
    const R = groep(null),
      lijf = groep(R, 0, 0.86, 0),
      jas = mat('#c21c54', { roughness: 0.62, sheen: 1, sheenRoughness: 0.35, sheenColor: new T.Color('#ff7fae') }),
      revers = mat('#ffcf66', { roughness: 0.35, metalness: 0.55, envMapIntensity: 1.1 }),
      wit = mat('#fffaf2'),
      hand = lak('#ffffff'),
      broek = mat('#3b1730', { roughness: 0.6 });
    /* benen en lakschoenen */
    const been = (m) => {
      const b = groep(R, m * 0.19, 0.56, 0);
      mesh(G.capsule(0.105, 0.26), broek, 0, -0.16, 0, b);
      mesh(G.doos(), revers, m * 0.1, -0.16, 0, b).scale.set(0.018, 0.4, 0.05);
      const s = mesh(G.bol(), lak('#24101a'), 0, -0.46, 0.09, b);
      s.scale.set(0.15, 0.1, 0.25);
      mesh(G.bol(), wit, 0, -0.44, 0.26, b).scale.set(0.105, 0.07, 0.1);
      return b;
    };
    const bl = been(-1),
      br = been(1);
    /* romp: showjasje */
    const romp = groep(lijf);
    mesh(
      G.draai(
        [
          [0, -0.42],
          [0.3, -0.4],
          [0.37, -0.28],
          [0.36, -0.05],
          [0.4, 0.16],
          [0.36, 0.34],
          [0.2, 0.44],
          [0, 0.46],
        ],
        40,
      ),
      jas,
      0,
      0,
      0,
      romp,
    );
    mesh(G.bol(), wit, 0, 0.16, 0.19, romp).scale.set(0.23, 0.36, 0.235);
    const rs = new T.Shape();
    [
      [0, 0],
      [0.3, 0.3],
      [0.24, 0.36],
      [0.33, 0.41],
      [0.2, 0.56],
      [0.1, 0.56],
    ].forEach((q, i) => (i ? rs.lineTo(...q) : rs.moveTo(...q)));
    const rv = new T.ExtrudeGeometry(rs, {
      depth: 0.02,
      bevelEnabled: true,
      bevelSize: 0.016,
      bevelThickness: 0.016,
      bevelSegments: 3,
    });
    revers.side = 2;
    for (const m of [-1, 1]) {
      const f = mesh(rv, revers, m * 0.015, -0.13, 0.4, romp);
      f.scale.x = m;
      f.rotation.set(-0.12, m * 0.5, 0);
      const slip = mesh(G.rond(0.26, 0.42, 0.06, 0.1), jas, m * 0.19, -0.5, -0.16, romp);
      slip.rotation.set(0.25, 0, m * 0.12);
    }
    [0, 1].forEach((i) => mesh(G.bol(14), goud(), 0, -0.06 - i * 0.13, 0.395 - i * 0.012, romp).scale.setScalar(0.035));
    for (const m of [-1, 1]) {
      const s = mesh(G.kegel(0.12, 0.24, 20), lak('#18a07c'), m * 0.12, 0.4, 0.33, romp);
      s.rotation.z = m * 1.571;
      s.scale.z = 0.6;
    }
    mesh(G.bol(14), lak('#18a07c'), 0, 0.4, 0.37, romp).scale.set(0.06, 0.07, 0.06);
    /* glitters op het jasje */
    const gl = new T.InstancedMesh(G.bol(8), P.gloei('#ffe6a8', 1.25), 46),
      h = new T.Object3D();
    let ng = 0;
    for (let i = 0; i < 46; i++) {
      const a = 1.1 + ((i * 2.399) % 4.05) + 1.3,
        y = -0.36 + (i / 46) * 0.68,
        r = 0.385 - Math.abs(y) * 0.05;
      h.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
      h.scale.setScalar(0.008 + (i % 3) * 0.003);
      h.updateMatrix();
      gl.setMatrixAt(ng++, h.matrix);
    }
    gl.count = ng;
    romp.add(gl);
    /* armen */
    const arm = (m) => {
      const s = groep(romp, m * 0.4, 0.26, 0.02),
        mz = mesh(G.bol(), jas, 0, 0, 0, s);
      mz.scale.setScalar(0.135);
      mesh(G.capsule(0.095, 0.2), jas, 0, -0.18, 0, s);
      const e = groep(s, 0, -0.34, 0);
      mesh(G.bol(), jas, 0, 0, 0, e).scale.setScalar(0.098);
      mesh(G.capsule(0.088, 0.16), jas, 0, -0.14, 0, e);
      mesh(G.cil(0.105, 0.11, 0.07), revers, 0, -0.27, 0, e);
      const hd = groep(e, 0, -0.36, 0);
      mesh(G.bol(), hand, 0, -0.02, 0, hd).scale.set(0.115, 0.12, 0.085);
      const vi = [-1, 0, 1].map((i) => {
        const f = groep(hd, i * 0.066, -0.1, 0);
        mesh(G.capsule(0.036, 0.07), hand, 0, -0.045, 0, f);
        f.rotation.z = i * 0.2;
        return f;
      });
      const du = groep(hd, -m * 0.1, 0.0, 0.02);
      mesh(G.capsule(0.036, 0.06), hand, 0, -0.04, 0, du);
      du.rotation.z = -m * 0.95;
      return { s, e, hd, vi };
    };
    const al = arm(1),
      ar = arm(-1); /* al = rechts in beeld */
    /* microfoon in de hand links in beeld */
    const mic = groep(ar.hd, 0, -0.07, 0.07);
    mic.rotation.x = 1.99;
    mesh(G.cil(0.032, 0.05, 0.34, 16), mat('#24101a', { roughness: 0.3 }), 0, 0.08, 0, mic);
    mesh(G.bol(), goud(), 0, 0.29, 0, mic).scale.setScalar(0.085);
    mesh(G.cil(0.062, 0.062, 0.03, 20), goud(), 0, 0.235, 0, mic);
    /* hoofd */
    const hoofd = groep(lijf, 0, 0.98, 0),
      bol = groep(hoofd);
    bol.scale.setScalar(0.64);
    mesh(P.oliebolGeo(), P.oliebolMat(), 0, 0, 0, bol);
    const sk = mesh(P.suikerGeo(), P.suikerMat(), 0, 0, 0, bol);
    sk.rotation.set(-0.12, 0.5, 0.1);
    [
      [-0.72, -0.42, 0.46],
      [0.8, -0.2, 0.5],
      [0.5, -0.72, 0.42],
      [-0.45, -0.8, 0.3],
      [-0.92, 0.02, 0.1],
      [0.93, 0.1, -0.1],
      [0.1, -0.92, 0.25],
    ].forEach(([x, y, z], i) => {
      const r = mesh(G.bol(12), mat('#4a2016', { roughness: 0.4 }), x, y, z, bol);
      r.position.normalize().multiplyScalar(0.985);
      r.position.y *= 0.95;
      r.scale.setScalar(0.075 + (i % 3) * 0.012);
    });
    const ol = oog(hoofd, -0.2, 0.07, 0.555, 0.148, '#2f8f5c'),
      or = oog(hoofd, 0.2, 0.07, 0.555, 0.148, '#2f8f5c');
    const lid = [ol, or].map((o) => {
      const lg = groep(o.g);
      lg.scale.set(1, 1.17, 0.7);
      const l = mesh(
        new T.SphereGeometry(1.07, 24, 12, 0, 6.2832, 0, 1.5708),
        mat('#c9732a', { roughness: 0.6 }),
        0,
        0,
        0,
        lg,
      );
      return l;
    });
    const wen = [-1, 1].map((m) => {
      const w = groep(hoofd, m * 0.2, 0.3, 0.58);
      const s = mesh(G.capsule(0.042, 0.15), P.suikerMat(), 0, 0, 0, w);
      s.rotation.z = 1.571;
      [-0.07, 0.02, 0.08].forEach((x, i) =>
        mesh(G.bol(12), P.suikerMat(), x, 0.012 * (i % 2 ? 1 : -1), 0.012, w).scale.setScalar(0.05),
      );
      return w;
    });
    mesh(G.bol(), mat('#f09a45', { roughness: 0.5 }), 0, -0.055, 0.665, hoofd).scale.set(0.095, 0.08, 0.085);
    [-1, 1].forEach((m) => {
      const b = mesh(
        G.bol(),
        mat('#f0744a', { roughness: 0.75, transparent: true, opacity: 0.55 }),
        m * 0.37,
        -0.12,
        0.485,
        hoofd,
        false,
      );
      b.scale.set(0.1, 0.065, 0.05);
      b.rotation.y = m * 0.62;
    });
    const mond = groep(hoofd, 0, -0.25, 0.555);
    const lach = mesh(
      new T.TorusGeometry(0.17, 0.022, 10, 30, 2.3),
      mat('#5a0f22', { roughness: 0.4 }),
      0,
      0.1,
      0.045,
      mond,
    );
    lach.rotation.set(0.25, 0, 3.1416 + 0.42);
    const mh = mesh(G.bol(28), mat('#5a0f22', { roughness: 0.4 }), 0, 0, 0, mond);
    const tong = mesh(G.bol(18), mat('#ff6f7f', { roughness: 0.4 }), 0, -0.06, 0.035, mond);
    tong.scale.set(0.1, 0.05, 0.06);
    const tand = mesh(G.rond(0.15, 0.042, 0.05, 0.018), lak('#ffffff'), 0, 0.06, 0.052, mond);
    /* feesthoedje */
    const hoed = groep(hoofd, 0.2, 0.56, 0.02);
    hoed.rotation.set(-0.05, 0, -0.36);
    const ht = P.doek(256, 128, (c, w, hh) => {
      c.fillStyle = '#18a07c';
      c.fillRect(0, 0, w, hh);
      c.fillStyle = '#ffcf66';
      for (let i = -4; i < 14; i++) {
        c.beginPath();
        c.moveTo(i * 32, hh);
        c.lineTo(i * 32 + 14, hh);
        c.lineTo(i * 32 + 60, 0);
        c.lineTo(i * 32 + 46, 0);
        c.fill();
      }
    });
    mesh(
      new T.ConeGeometry(0.17, 0.42, 32),
      new T.MeshPhysicalMaterial({ map: ht, roughness: 0.35, clearcoat: 0.5 }),
      0,
      0.21,
      0,
      hoed,
    );
    mesh(G.ring(0.165, 0.025), goud(), 0, 0.01, 0, hoed).rotation.x = 1.571;
    mesh(G.bol(), lak('#ff5a7a'), 0, 0.43, 0, hoed).scale.setScalar(0.062);

    const S = {
      groep: R,
      hoofd,
      praat: 0,
      stemming: 'blij',
      houding: 'rust',
      loop: 0,
      kijk: null,
      kijkx: 0,
      kijky: 0,
      mic,
      schaal: 1,
    };
    /* houding: [arm rechts in beeld: x, z, elleboog x, elleboog z] en dezelfde vier voor de micro-arm */
    const HOU = {
      rust: [0.1, 0.28, -0.35, 0, -0.98, -0.06, -1.1, 0.22],
      uitleg: [-0.7, 0.75, -1.05, 0.2, -0.98, -0.06, -1.1, 0.22],
      uitleg2: [-0.35, 1.15, -0.9, 0.5, -0.98, -0.06, -1.1, 0.22],
      juich: [-0.2, 2.55, -0.35, 0.2, -0.2, -2.4, -0.5, 0],
      wijs: [-1.35, 0.35, -0.12, 0, -0.98, -0.06, -1.1, 0.22],
      denk: [-1.0, -0.02, -2.0, -0.35, -0.2, -0.2, -1.0, 0.1],
      schrik: [-0.9, 1.6, -1.6, 0.2, -0.9, -1.5, -1.5, 0],
      presenteer: [-0.2, 1.5, -0.25, 0.3, -0.98, -0.06, -1.1, 0.22],
      zwaai: [-0.2, 2.5, -0.5, 0.4, -0.98, -0.06, -1.1, 0.22],
    };
    const nu = [...HOU.rust];
    let knip = 2,
      kn = 0,
      m0 = 0,
      wx = 0,
      wy = 0;
    S.stap = (dt, t) => {
      const spr = S.praat,
        k = 1 - Math.pow(0.0009, dt);
      let doel = HOU[S.houding] || HOU.rust;
      if (S.houding === 'uitleg') doel = Math.sin(t * 1.3) > 0.1 ? HOU.uitleg : HOU.uitleg2;
      doel.forEach((v, i) => (nu[i] += (v - nu[i]) * k));
      const wieg = Math.sin(t * 2.1),
        zw =
          S.houding === 'zwaai'
            ? Math.sin(t * 9) * 0.45
            : S.houding === 'juich'
              ? Math.sin(t * 10) * 0.18
              : Math.sin(t * 3.1) * 0.05;
      al.s.rotation.set(nu[0] + spr * 0.1, 0, nu[1] + zw);
      al.e.rotation.set(nu[2], 0, nu[3] + zw * 0.6);
      ar.s.rotation.set(nu[4], 0, nu[5] - (S.houding === 'juich' ? zw : 0));
      ar.e.rotation.set(nu[6], 0, nu[7]);
      const hup = S.houding === 'juich' ? Math.abs(Math.sin(t * 6)) * 0.16 : 0,
        lp = S.loop;
      lijf.position.y = 0.86 + wieg * 0.012 + hup + Math.abs(Math.sin(t * 9)) * 0.06 * lp;
      lijf.rotation.z = Math.sin(t * 1.05) * 0.025 + Math.sin(t * 9) * 0.06 * lp;
      const sq = 1 + spr * 0.025;
      lijf.scale.set(2 - sq, sq, 2 - sq);
      bl.rotation.x = Math.sin(t * 9) * 0.7 * lp;
      br.rotation.x = -bl.rotation.x;
      bl.position.y = br.position.y = 0.56 + hup;
      hoofd.rotation.set(
        -spr * 0.07 + Math.sin(t * 1.4) * 0.025 + (S.houding === 'denk' ? 0.06 : 0),
        Math.sin(t * 0.8) * 0.09 + S.kijkx * 0.35,
        Math.sin(t * 1.15) * 0.05 + (S.houding === 'denk' ? 0.14 : 0),
      );
      knip -= dt;
      if (knip < 0) {
        knip = P.rnd(2.6, 6.2);
        kn = 1;
      }
      kn = Math.max(0, kn - dt * 7);
      const dicht = Math.sin(kn * 3.14159),
        boos = S.stemming === 'streng' ? 0.42 : S.stemming === 'schrik' ? -0.15 : S.stemming === 'slim' ? 0.4 : 0.06;
      lid.forEach((l) => {
        l.rotation.x = P.lerp(-1.32 + boos * 1.5, 0.3, dicht);
      });
      wx += (S.kijkx + Math.sin(t * 0.6) * 0.2 - wx) * k;
      wy += (S.kijky - wy) * k;
      [ol, or].forEach((o) => {
        o.pu.position.x = wx * 0.3;
        o.pu.position.y = wy * 0.3;
      });
      wen.forEach((w, i) => {
        const m = i ? 1 : -1,
          st = S.stemming;
        w.position.y =
          0.3 + (st === 'schrik' ? 0.075 : st === 'streng' ? -0.045 : st === 'slim' && i ? 0.06 : 0.01) + spr * 0.03;
        w.rotation.z =
          m * (st === 'streng' ? 0.42 : st === 'schrik' ? -0.3 : st === 'slim' ? (i ? -0.25 : -0.18) : -0.14);
      });
      m0 += (spr - m0) * (1 - Math.pow(0.0000001, dt));
      const o = m0,
        blij = S.stemming === 'schrik' ? 0 : 1;
      mh.scale.set(
        P.lerp(0.17, 0.15, o) * (S.stemming === 'schrik' ? 0.7 : 1),
        0.024 + o * 0.13 + (S.stemming === 'schrik' ? 0.05 : 0) + (S.houding === 'juich' ? 0.07 : 0),
        0.11,
      );
      mh.position.y = -o * 0.035;
      tong.position.y = -0.05 - o * 0.075;
      tong.visible = o > 0.12 || S.houding === 'juich';
      tand.visible = o > 0.2 || S.houding === 'juich';
      tand.position.y = 0.004 + o * 0.042;
      mond.rotation.z = blij * 0.05;
      const dichtm = o < 0.1 && S.houding !== 'juich' && S.stemming !== 'schrik';
      lach.visible = dichtm;
      mh.visible = !dichtm;
    };
    P.loop((dt, t) => {
      if (R.parent) S.stap(dt, t);
    });
    return S;
  };

  /* ================= RINUS DE RAT ================= */
  P.maakRat = (o = {}) => {
    const R = groep(null),
      vk = o.vacht || '#8d8397',
      vacht = mat(vk, { roughness: 0.8, sheen: 1, sheenRoughness: 0.4, sheenColor: new T.Color('#e8dff2') }),
      licht = mat(o.buik || '#cfc3d3', { roughness: 0.8 }),
      roze = mat('#ff9fb0', { roughness: 0.5 }),
      don = mat('#2a1622');
    const trui = P.doek(64, 256, (c, w, h) => {
        for (let i = 0; i < 8; i++) {
          c.fillStyle = i % 2 ? '#fff3e2' : o.trui || '#24304f';
          c.fillRect(0, (i * h) / 8, w, h / 8);
        }
      }),
      tm = new T.MeshPhysicalMaterial({ map: trui, roughness: 0.8, envMapIntensity: 0.3 });
    const lijf = groep(R, 0, 0.42, 0);
    mesh(
      G.draai(
        [
          [0, -0.32],
          [0.2, -0.31],
          [0.3, -0.2],
          [0.3, -0.02],
          [0.23, 0.2],
          [0.15, 0.32],
          [0, 0.36],
        ],
        32,
      ),
      tm,
      0,
      0,
      0,
      lijf,
    );
    const kop = groep(lijf, 0, 0.45, 0.04);
    mesh(G.bol(), vacht, 0, 0, 0, kop).scale.set(0.22, 0.2, 0.23);
    const sn = mesh(G.kegel(0.155, 0.34, 28), vacht, 0, -0.045, 0.27, kop);
    sn.rotation.x = 1.571;
    mesh(G.bol(), licht, 0, -0.085, 0.2, kop).scale.set(0.13, 0.09, 0.2);
    const neus = mesh(G.bol(16), lak('#ff6f8c'), 0, -0.03, 0.455, kop);
    neus.scale.set(0.055, 0.048, 0.045);
    const oren = [-1, 1].map((m) => {
      const e = groep(kop, m * 0.19, 0.17, -0.02);
      const b = mesh(G.bol(), vacht, 0, 0.06, 0, e);
      b.scale.set(0.15, 0.16, 0.035);
      mesh(G.bol(), roze, 0, 0.055, 0.025, e).scale.set(0.108, 0.12, 0.02);
      e.rotation.set(0, m * -0.25, m * -0.42);
      return e;
    });
    const ogen = [-1, 1].map((m) => oog(kop, m * 0.1, 0.075, 0.218, 0.078, '#1c1016')); /* boevenmasker */
    if (!o.zonder) {
      const ms = mesh(new T.TorusGeometry(0.198, 0.05, 12, 40, 3.6), don, 0, 0.045, 0.0, kop);
      ms.rotation.set(1.571, 0, -0.23);
      ms.scale.set(1.04, 1.02, 1.5);
    }
    const t1 = mesh(G.rond(0.09, 0.085, 0.025, 0.015), lak('#fffdf5'), 0, -0.135, 0.345, kop);
    t1.rotation.x = -0.15;
    const wh = mat('#fff3e2');
    [-1, 1].forEach((m) =>
      [-0.16, 0.02, 0.2].forEach((a) => {
        const w = mesh(G.cil(0.004, 0.004, 0.24, 5), wh, m * 0.15, -0.05 + a * 0.12, 0.36, kop, false);
        w.rotation.set(0, m * 0.35, 1.571 + a * m);
      }),
    );
    const armen = [-1, 1].map((m) => {
      const s = groep(lijf, m * 0.22, 0.16, 0.04);
      mesh(G.capsule(0.055, 0.16), tm, 0, -0.1, 0, s);
      const e = groep(s, 0, -0.22, 0);
      mesh(G.capsule(0.05, 0.1), vacht, 0, -0.06, 0, e);
      mesh(G.bol(14), roze, 0, -0.15, 0.01, e).scale.set(0.055, 0.06, 0.045);
      return { s, e };
    });
    const benen = [-1, 1].map((m) => {
      const b = groep(R, m * 0.13, 0.16, 0);
      mesh(G.capsule(0.075, 0.05), vacht, 0, 0, 0, b);
      mesh(G.bol(), roze, 0, -0.12, 0.08, b).scale.set(0.075, 0.045, 0.15);
      return b;
    });
    const st = new T.CatmullRomCurve3(
      [
        [0, 0.2, -0.2],
        [0.05, 0.1, -0.42],
        [0.22, 0.12, -0.6],
        [0.34, 0.3, -0.62],
        [0.3, 0.5, -0.56],
        [0.4, 0.62, -0.52],
      ].map((q) => new T.Vector3(...q)),
    );
    const staart = mesh(new T.TubeGeometry(st, 40, 0.028, 8), roze, 0, 0, 0, R);
    let zak = null;
    if (o.zak) {
      zak = groep(lijf, 0.06, 0.12, -0.36);
      mesh(G.bol(), mat('#d9b27a', { roughness: 0.9 }), 0, 0, 0, zak).scale.set(0.3, 0.32, 0.26);
      mesh(G.kegel(0.12, 0.18), mat('#d9b27a', { roughness: 0.9 }), 0, 0.34, 0, zak).rotation.x = 3.14;
      mesh(G.ring(0.07, 0.02), mat('#c21c54'), 0, 0.29, 0, zak).rotation.x = 1.571;
      const mk = mesh(
        G.schijf(0.15),
        new T.MeshStandardMaterial({
          map: P.bord('P', { w: 128, h: 128, maat: 110, kleur: '#7a4a1c' }),
          transparent: true,
          roughness: 0.9,
        }),
        0,
        0.02,
        -0.262,
        zak,
        false,
      );
      mk.rotation.y = 3.14;
    }
    if (o.nummer) {
      const nm = mesh(
        G.schijf(0.13),
        new T.MeshStandardMaterial({
          map: P.bord(String(o.nummer), { w: 128, h: 128, maat: 104, kleur: '#24101a', vlak: '#fffaf2' }),
          roughness: 0.7,
        }),
        0,
        0.02,
        0.305,
        lijf,
        false,
      );
      nm.rotation.x = -0.05;
      const n2 = nm.clone();
      n2.position.set(0.29, 0.0, 0);
      n2.rotation.set(0, 1.571, 0);
      lijf.add(n2);
      const n3 = nm.clone();
      n3.position.set(-0.29, 0, 0);
      n3.rotation.set(0, -1.571, 0);
      lijf.add(n3);
    }
    const S = { groep: R, loop: 0, praat: 0, houding: 'rust', snel: 1, kop, zak, fase: P.rnd(6) };
    let a = [0, 0, 0, 0],
      kk = 0;
    const H = {
      rust: [-0.5, 0.25, -1.2, 0],
      jat: [-1.5, 0.1, -0.4, 0],
      juich: [-2.7, 0.4, -0.2, 0],
      wrijf: [-0.95, -0.32, -1.2, 0],
      loop: [-0.4, 0.3, -0.9, 0],
    };
    S.stap = (dt, t) => {
      t = t * S.snel + S.fase;
      const l = S.loop,
        k = 1 - Math.pow(0.001, dt);
      (H[S.houding] || H.rust).forEach((v, i) => (a[i] += (v - a[i]) * k));
      const w = S.houding === 'wrijf' ? Math.sin(t * 13) * 0.16 : 0;
      armen.forEach((r, i) => {
        const m = i ? 1 : -1;
        r.s.rotation.set(a[0] + Math.sin(t * 13 + i * 3.14) * 0.6 * l + w * m, 0, m * a[1]);
        r.e.rotation.x = a[2];
      });
      benen.forEach((b, i) => {
        b.rotation.x = Math.sin(t * 13 + i * 3.14) * 0.95 * l;
        b.position.y = 0.16 + Math.max(0, Math.sin(t * 13 + i * 3.14 + 1)) * 0.06 * l;
      });
      lijf.position.y = 0.42 + Math.abs(Math.sin(t * 13)) * 0.05 * l + Math.sin(t * 2.4) * 0.008;
      lijf.rotation.x = 0.2 * l;
      lijf.rotation.z = Math.sin(t * 13) * 0.05 * l;
      staart.rotation.y = Math.sin(t * (2 + l * 6)) * 0.22;
      kop.rotation.set(Math.sin(t * 2) * 0.03 - S.praat * 0.16, Math.sin(t * 0.9) * 0.14 * (1 - l), 0);
      neus.scale
        .setScalar(1)
        .set(0.055, 0.048, 0.045)
        .multiplyScalar(1 + Math.sin(t * 15) * 0.05);
      kk -= dt;
      if (kk < -0.12) kk = P.rnd(1.5, 4);
      ogen.forEach((o2) => {
        o2.g.scale.y = kk < 0 ? 0.012 : 0.078;
      });
      oren.forEach((e, i) => {
        e.rotation.z = (i ? -1 : 1) * (0.42 + Math.sin(t * 3 + i) * 0.05 + (kk < 0.3 ? 0.1 : 0));
      });
    };
    P.loop((dt, t) => {
      if (R.parent) S.stap(dt, t);
    });
    return S;
  };

  /* ================= PIONNEN ================= */
  P.KLEUR = ['#e8304f', '#2b86dd'];
  P.maakPion = (i) => {
    const R = groep(null),
      l = groep(R, 0, 0.16, 0),
      k = lak(P.KLEUR[i]),
      wit = lak('#fff8ee'),
      don = lak(i ? '#1c5fa8' : '#a81c3a');
    if (i === 0) {
      /* de vuurpijl */
      mesh(
        G.draai([
          [0, 0],
          [0.15, 0],
          [0.2, 0.1],
          [0.21, 0.3],
          [0.17, 0.5],
          [0, 0.52],
        ]),
        k,
        0,
        0.02,
        0,
        l,
      );
      mesh(G.kegel(0.19, 0.28, 32), wit, 0, 0.64, 0, l);
      mesh(G.bol(12), goud(), 0, 0.79, 0, l).scale.setScalar(0.04);
      mesh(G.ring(0.185, 0.022), goud(), 0, 0.5, 0, l).rotation.x = 1.571;
      for (let q = 0; q < 3; q++) {
        const f = groep(l, 0, 0.1, 0);
        f.rotation.y = q * 2.094 + 3.14;
        mesh(G.rond(0.16, 0.24, 0.05, 0.05), don, 0.24, 0, 0, f).rotation.z = 0.35;
      }
    } else {
      /* de fles */
      mesh(
        G.draai([
          [0, 0],
          [0.18, 0],
          [0.21, 0.04],
          [0.21, 0.34],
          [0.15, 0.46],
          [0.075, 0.54],
          [0.07, 0.68],
          [0, 0.68],
        ]),
        k,
        0,
        0.02,
        0,
        l,
      );
      mesh(G.cil(0.085, 0.08, 0.14), goud(), 0, 0.68, 0, l);
      mesh(G.bol(), mat('#d9a066', { roughness: 0.8 }), 0, 0.79, 0, l).scale.set(0.09, 0.075, 0.09);
      mesh(G.cil(0.216, 0.216, 0.06, 32), wit, 0, 0.1, 0, l);
    }
    const ey = [-1, 1].map((m) => oog(l, m * 0.08, 0.3, 0.175, 0.062, '#24101a'));
    const mo = mesh(G.ring(0.05, 0.012, 20, 3.14), lak('#3a0d22'), 0, 0.215, 0.212, l);
    mo.rotation.z = 3.14;
    [-1, 1].forEach((m) => {
      const s = mesh(G.bol(), don, m * 0.1, 0.05, 0.05, R);
      s.scale.set(0.085, 0.055, 0.13);
    });
    const S = { groep: R, blij: 0, i };
    let kn = P.rnd(3);
    P.loop((dt, t) => {
      if (!R.parent) return;
      t += i * 1.7;
      l.scale.set(1 + Math.sin(t * 3) * 0.012, 1 - Math.sin(t * 3) * 0.016, 1 + Math.sin(t * 3) * 0.012);
      l.rotation.z = Math.sin(t * 1.6) * 0.05 + Math.sin(t * 12) * 0.16 * S.blij;
      l.position.y = 0.075 + Math.abs(Math.sin(t * 8)) * 0.2 * S.blij;
      kn -= dt;
      if (kn < -0.12) kn = P.rnd(1.4, 4);
      ey.forEach((o) => {
        o.g.scale.y = kn < 0 ? 0.01 : 0.062;
      });
    });
    return S;
  };
})();
