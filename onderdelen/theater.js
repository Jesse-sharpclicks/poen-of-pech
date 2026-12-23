/* Het theater van Ollie: hier spelen de minigames */
(function () {
  'use strict';
  const T = THREE,
    P = window.P,
    { mesh, mat, lak, goud, G, C } = P;
  P.maakTheater = () => {
    const g = new T.Group(),
      H = (P.theater = { groep: g }),
      LW = new T.Color(1.9, 1.25, 0.62),
      hp = new T.Object3D(),
      gd = goud();
    g.visible = false;
    /* vloer */
    const vl = P.doek(1024, 1024, (c, w) => {
      c.fillStyle = '#ecd6c4';
      c.fillRect(0, 0, w, w);
      const n = 16,
        s = w / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          c.fillStyle = (i + j) % 2 ? '#ecd6c4' : '#c22f4d';
          c.fillRect(i * s, j * s, s, s);
          const l = c.createLinearGradient(i * s, j * s, i * s + s, j * s + s);
          l.addColorStop(0, 'rgba(255,255,255,.16)');
          l.addColorStop(1, 'rgba(90,10,40,.1)');
          c.fillStyle = l;
          c.fillRect(i * s, j * s, s, s);
        }
    });
    const vloer = mesh(
      new T.PlaneGeometry(26, 26),
      new T.MeshPhysicalMaterial({
        map: vl,
        roughness: 0.22,
        clearcoat: 0.8,
        clearcoatRoughness: 0.12,
        envMapIntensity: 0.55,
      }),
      0,
      0,
      -5.4,
      g,
    );
    vloer.rotation.x = -1.5708;
    vloer.castShadow = false;
    mesh(G.doos(), lak('#b8254a'), 0, -0.6, 7.6, g).scale.set(26, 1.2, 0.3);
    mesh(G.doos(), gd, 0, -0.02, 7.62, g).scale.set(26, 0.12, 0.42);
    /* achterdoek met zonnestralen, krijgt per spel een eigen kleur */
    const str = P.doek(2048, 1024, (c, w, h) => {
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, w, h);
      const cx = w / 2,
        cy = h * 0.74;
      for (let i = 0; i < 36; i += 2) {
        c.fillStyle = 'rgba(70,0,40,.2)';
        c.beginPath();
        c.moveTo(cx, cy);
        c.arc(cx, cy, 2200, (i / 36) * 6.2832, ((i + 1) / 36) * 6.2832);
        c.fill();
      }
      const l = c.createRadialGradient(cx, cy, 60, cx, cy, 1100);
      l.addColorStop(0, 'rgba(255,250,225,.95)');
      l.addColorStop(0.28, 'rgba(255,240,215,.35)');
      l.addColorStop(1, 'rgba(70,0,50,.45)');
      c.fillStyle = l;
      c.fillRect(0, 0, w, h);
    });
    const am = (H.achter = new T.MeshBasicMaterial({ map: str, color: '#ff9c5a', fog: false }));
    const ach = mesh(new T.CylinderGeometry(16, 16, 13, 48, 1, true, Math.PI - 0.95, 1.9), am, 0, 5.2, 7, g, false);
    am.side = T.BackSide;
    str.wrapS = T.RepeatWrapping;
    str.repeat.x = -1;
    H.kleur = (k, d = 0.6) => {
      const a = am.color.clone(),
        b = C(k);
      return P.los(P.tween(d, (e) => am.color.lerpColors(a, b, e)));
    };
    /* sterren van karton in het achterdoek */
    const ss = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = i * 0.6283,
        r = i % 2 ? 0.45 : 1;
      ss[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r);
    }
    ss.closePath();
    const stg = new T.ExtrudeGeometry(ss, {
        depth: 0.12,
        bevelEnabled: true,
        bevelSize: 0.06,
        bevelThickness: 0.05,
        bevelSegments: 3,
      }),
      ster = [];
    [
      [-4.3, 6.4, -6.2, 0.55],
      [4.6, 6.7, -6.4, 0.6],
      [-2.4, 7.5, -7, 0.38],
      [2.3, 7.7, -7, 0.35],
      [0, 8.1, -7.2, 0.3],
      [-6, 4.6, -5.4, 0.36],
      [6.2, 4.8, -5.4, 0.38],
    ].forEach(([x, y, z, s], i) => {
      const m = mesh(stg, i % 2 ? lak('#fff1d8') : gd, x, y, z, g);
      m.scale.setScalar(s);
      mesh(G.cil(0.01, 0.01, 6, 5), gd, x, y + 3 + s, z, g, false);
      ster.push(m);
    });
    H.stervorm = stg;
    /* fluwelen gordijn */
    const plooi = (b, h, n, diep, hol) => {
      const q = new T.PlaneGeometry(b, h, n * 8, 10),
        p = q.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) / b + 0.5,
          y = p.getY(i) / h + 0.5;
        p.setZ(i, Math.sin(x * n * 6.2832) * diep * (1.15 - y * 0.3) + Math.sin(x * n * 2.1) * diep * 0.5);
        if (hol) p.setY(i, p.getY(i) - (1 - y) * hol(x));
      }
      q.computeVertexNormals();
      return q;
    };
    const fl = new T.MeshPhysicalMaterial({
      color: '#b3173f',
      roughness: 0.7,
      sheen: 1,
      sheenRoughness: 0.3,
      sheenColor: new T.Color('#ff7f9d'),
      side: T.DoubleSide,
      envMapIntensity: 0.25,
    });
    const half = [-1, 1].map((m) => {
      const h = new T.Group();
      h.position.set(m * 9.4, 4.6, 2.6);
      const q = plooi(9.6, 9.4, 13, 0.2);
      q.translate(-m * 4.8, 0, 0);
      mesh(q, fl, 0, 0, 0, h);
      const z = plooi(9.6, 0.3, 13, 0.22);
      z.translate(-m * 4.8, -4.6, 0.03);
      mesh(z, gd, 0, 0, 0, h);
      g.add(h);
      return h;
    });
    /* vaste zijgordijnen en bovenrand */
    [-1, 1].forEach((m) => {
      const q = plooi(3.2, 9.6, 5, 0.18);
      const z = mesh(q, fl, m * 7.6, 4.6, 1.2, g);
      z.rotation.y = -m * 0.35;
    });
    const bov = mesh(
      plooi(19, 1.5, 19, 0.16, (x) => Math.abs(Math.sin(x * 3.1416 * 6)) * 0.75),
      fl,
      0,
      5.45,
      3.1,
      g,
    );
    bov.castShadow = false;
    const kn = [];
    for (let i = 0; i < 6; i++) kn.push(((i + 0.5) / 6) * 19 - 9.5);
    kn.forEach((x) => {
      mesh(G.kegel(0.12, 0.32, 14), gd, x, 3.98, 3.2, g, false);
    });
    /* boog met lampjes */
    const lp = [];
    for (let i = 0; i <= 44; i++) lp.push([-8.6 + i * 0.391, 6.02, 3.55]);
    for (let i = 0; i < 13; i++) for (const m of [-1, 1]) lp.push([m * 6.6, 0.5 + i * 0.42, 3.4]);
    [-1, 1].forEach((m) => mesh(G.rond(0.5, 7.2, 0.24, 0.1), lak('#c21c54'), m * 6.6, 3.5, 3.22, g));
    mesh(G.rond(18, 0.5, 0.24, 0.1), lak('#c21c54'), 0, 6.02, 3.36, g);
    const li = new T.InstancedMesh(G.bol(12), new T.MeshBasicMaterial(), lp.length);
    lp.forEach((p, i) => {
      hp.position.set(...p);
      hp.scale.setScalar(0.11);
      hp.updateMatrix();
      li.setMatrixAt(i, hp.matrix);
      li.setColorAt(i, LW);
    });
    g.add(li);
    /* voetlicht */
    for (let i = 0; i < 9; i++) {
      const x = -5.2 + i * 1.3,
        s = mesh(new T.SphereGeometry(0.26, 20, 12, 0, 6.2832, 0, 1.5708), gd, x, 0, 6.9, g);
      s.rotation.x = 0.5;
      P.gloed('#ffdca0', 1.3, 0.35, g, x, 0.2, 6.6);
    }
    /* spotlichten (nep, met doorzichtige kegels) */
    H.spots = [-1, 1].map((m) => {
      const q = mesh(
        new T.CylinderGeometry(0.12, 1.7, 9, 32, 1, true),
        new T.MeshBasicMaterial({
          color: '#ffe6bd',
          transparent: true,
          opacity: 0.05,
          side: T.DoubleSide,
          depthWrite: false,
          blending: T.AdditiveBlending,
          fog: false,
        }),
        m * 3.6,
        4.2,
        -3.2,
        g,
        false,
      );
      q.rotation.z = m * -0.4;
      return q;
    });
    /* podia van de teams */
    H.pion = [0, 1].map((i) => {
      const m = i ? 1 : -1,
        q = new T.Group();
      q.position.set(m * 5.05, 0, 1.2);
      q.rotation.y = -m * 0.3;
      const k = P.KLEUR[i];
      mesh(
        G.draai(
          [
            [0, 0],
            [0.98, 0],
            [0.98, 0.12],
            [0.84, 0.18],
            [0.84, 0.72],
            [0.95, 0.8],
            [0.95, 0.92],
            [0, 0.92],
          ],
          40,
        ),
        lak(k),
        0,
        0,
        0,
        q,
      );
      mesh(G.ring(0.95, 0.05, 48), gd, 0, 0.87, 0, q).rotation.x = 1.571;
      mesh(G.ring(0.97, 0.05, 48), gd, 0, 0.1, 0, q).rotation.x = 1.571;
      for (let j = 0; j < 14; j++) {
        const a = (j / 14) * 6.283;
        mesh(G.bol(8), P.gloei('#ffdf9c', 1.4), Math.sin(a) * 0.87, 0.45, Math.cos(a) * 0.87, q, false).scale.setScalar(
          0.055,
        );
      }
      const p = P.maakPion(i);
      p.groep.scale.setScalar(1.75);
      p.groep.position.y = 0.92;
      q.add(p.groep);
      p.voet = q;
      g.add(q);
      return p;
    });
    H.podiaTonen = (v) =>
      H.pion.forEach((p) => {
        p.voet.visible = v;
      });
    /* speelruimte */
    H.speel = new T.Group();
    g.add(H.speel);
    H.leeg = () => {
      while (H.speel.children.length) H.speel.remove(H.speel.children[0]);
    };
    let open = 0;
    const zet = (k) => {
      open = k;
      half.forEach((h) => {
        h.scale.x = P.lerp(1, 0.2, k);
      });
    };
    zet(0);
    H.doek = (k, d = 1.3) => {
      const a = open;
      P.geluid && P.geluid.doek();
      return P.tween(d, (e) => zet(P.lerp(a, k, e)));
    };
    H.doekNu = zet;
    H.cam = (d = 1.2) => P.camNaar([0, 3.1, 14.2], [0, 2.35, 0], d, 34);
    H.camNu = () => P.camNu([0, 3.1, 14.2], [0, 2.35, 0], 34);
    H.licht = () =>
      P.licht({
        boven: '#ffe6dc',
        onder: '#d8586f',
        hemel: 0.85,
        zon: '#fff0d8',
        kracht: 2.0,
        van: [-4, 10, 11],
        naar: [0, 0.5, -0.5],
        bereik: 9,
        ver: 34,
        mist: '#6d1233',
        mistvan: 26,
        misttot: 60,
        tegen: '#ffb0c8',
        tegenk: 0.8,
        tegenvan: [5, 7, -8],
      });
    H.lampstand = 0;
    const w = new T.Color();
    P.loop((dt, t) => {
      if (!g.visible) return;
      const v = H.lampstand ? 12 : 4;
      for (let i = 0; i < lp.length; i++)
        li.setColorAt(
          i,
          w
            .copy(LW)
            .multiplyScalar(((Math.floor(t * v) + i) % 3 === 0 ? 1.7 : 0.55) * (P.lichtsterkte < 0.5 ? 0.25 : 1)),
        );
      li.instanceColor.needsUpdate = true;
      ster.forEach((s, i) => {
        s.rotation.y = Math.sin(t * 0.8 + i) * 0.6;
      });
      H.spots.forEach((s, i) => {
        s.rotation.z = (i ? -1 : 1) * (0.4 + Math.sin(t * 0.5 + i * 2) * 0.16);
        s.visible = P.lichtsterkte > 0.5;
      });
      am.color.multiplyScalar(1);
      ach.material.opacity = 1;
    });
    const kl = am.color;
    H.dim = async (k, d = 0.4) => {
      const a = P.lichtsterkte,
        c0 = kl.clone().multiplyScalar(1 / (H._km || 1)),
        m0 = H._km || 1;
      await P.tween(d, (e) => {
        const q = P.lerp(a, k, e),
          m = P.lerp(m0, k, e);
        P.dim(q);
        H._km = m;
        kl.copy(c0).multiplyScalar(m);
      });
    };
    return H;
  };
})();
