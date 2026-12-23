/* De maker van dit spel: SharpClicks, https://sharpclicks.nl
   Het kantoortje in de stad en het woordmerk op het beginscherm staan hier bij elkaar.
   Naam en logo zijn van SharpClicks en vallen niet onder de MIT-licentie, zie LICENSE. */
(function () {
  'use strict';
  const P = (window.P = window.P || {});
  const SHARP = [
      'M152.5-1136.46c-65.06,0-97.59-29.66-97.59-89s32.53-87.43,97.59-87.43h135.79l.19,78.41h-135.98c-13.01,0-19.52,3.01-19.52,9.02,0,7.06,6.5,10.58,19.52,10.58h39.04c65.06,0,97.59,29.14,97.59,87.43s-32.53,89-97.59,89H55.11v-78.41h136.42c13.01,0,19.52-3.53,19.52-10.58,0-6.01-6.51-9.02-19.52-9.02h-39.04Z',
      'M309.77-1312.88h77.33v98.01h97.59l-.19-58.81.46-39.2h77.8v274.43h-78.07v-98.01h-97.59v98.01l-77.33.02',
      'M1122.97-1312.88l-171.13-.18,33,35,.58,239.63h78.71l-.08-78.72h58.92c65.6,0,98.4-26.79,98.4-94.37s-32.8-101.37-98.4-101.37ZM1122.97-1195.24h-59l-.04-38.55h59.04c13.12,0,19.68,5.76,19.68,19.28s-6.56,19.28-19.68,19.28Z',
      'M890.84-1117.06c58-20,74.13-46.58,74.13-98.35,0-64.71-32.58-97.06-97.74-97.06l-256.47-.41,263.87,274.46h91.2l-75-78.63ZM865.54-1195.77h-50.28l-35.04-37.88h89.56c9.23,0,16.71,5.47,16.71,14.68v7.27c0,9.35-11.59,15.92-20.95,15.92Z',
      'M750.84 -1137.06 583.36 -1312.64 583.84 -1068.06 641.04 -1122.87 674.41 -1039.29 706.93 -1052.27 673.07 -1137.06 750.84 -1137.06Z',
    ],
    CLICKS = [
      'M1377.75-1312.88h78.07v78.41h-78.07c-16.14,0-29.93,5.75-41.38,17.25-11.45,11.5-17.17,25.36-17.17,41.56s5.72,30.06,17.17,41.56c11.45,11.5,25.24,17.25,41.38,17.25h78.07v78.42h-78.07c-37.74,0-69.94-13.39-96.61-40.19-26.68-26.79-40.01-59.14-40.01-97.04s13.33-70.25,40.01-97.04c26.67-26.79,58.88-40.19,96.61-40.19Z',
      'M1475.51-1312.88h79.61v196.02h77.88v78.41h-156.95',
      'M1731.78-1312.88v274.43h-78.07l-.19-274.43h78.26Z',
      'M1887.72-1312.88h78.07v78.41h-78.07c-16.14,0-29.93,5.75-41.38,17.25-11.45,11.5-17.17,25.36-17.17,41.56s5.72,30.06,17.17,41.56c11.45,11.5,25.24,17.25,41.38,17.25h78.07v78.41h-78.07c-37.74,0-69.94-13.39-96.61-40.18-26.68-26.79-40.01-59.13-40.01-97.03s13.33-70.24,40.01-97.03c26.67-26.79,58.88-40.18,96.61-40.18Z',
      'M2363.25-1136.51c-65.06-.22-97.49-29.99-97.29-89.33.2-58.29,32.82-87.32,97.88-87.11l135-.11-75,79-60.27-.47c-13.01-.04-19.53,2.94-19.55,8.95-.02,7.06,6.47,10.61,19.48,10.65l39.04.13c65.06.22,97.49,29.47,97.29,87.76-.2,59.34-32.83,88.89-97.88,88.68l-136.32-.46.21-78.24,136.38.28c13.01.04,19.53-3.46,19.55-10.52.02-6.01-6.48-9.04-19.49-9.08l-39.04-.13Z',
      'M1985.84-1313.06l77.9.18v127.43l86.61-127.43,94.49-.18-100,149,102,125h-101l-82.1-100.72v101.35h-78.03',
    ],
    BLAUW = '#008AFC';
  P.WOORDMERK = `<svg viewBox="55 -1313 2446 275.5" fill="currentColor" aria-hidden="true">${[...SHARP, ...CLICKS].map((d) => `<path d="${d}"/>`).join('')}</svg>`;

  /* het logo op twee regels, als plaatje voor op een bord */
  const bord = () =>
    P.doek(1024, 448, (c, w, h) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      c.fillStyle = BLAUW;
      const s = 0.62;
      const regel = (l, x, y) => {
        c.save();
        c.translate(w / 2 + (x - 717) * s, h / 2 + (y - 286) * s);
        c.scale(s, s);
        l.forEach((d) => c.fill(new Path2D(d)));
        c.restore();
      };
      regel(SHARP, -55, 1313);
      regel(CLICKS, 173 - 1242, 1313 + 297);
    });

  /* kantoortje met een bord op het dak en een wiebelende muispijl */
  P.sharpclicksKantoor = (ouder, x, z, ry) => {
    const T = window.THREE,
      G = P.G,
      D = G.doos(),
      g = new T.Group(),
      vol = new P.Bouw(),
      lamp = new P.Bouw(),
      licht = new T.Color(1.35, 1.15, 0.8),
      wit = '#fff4e6';
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    ouder.add(g);
    vol.voeg(D, BLAUW, 0, 0.6, -0.5, 1.9, 1.2, 1.2);
    vol.voeg(D, wit, 0, 1.23, -0.5, 2.02, 0.1, 1.32);
    vol.voeg(D, '#f4f7ff', 0, 1.3, -0.5, 1.92, 0.07, 1.22);
    vol.voeg(D, wit, 0, 0.05, -0.45, 2, 0.1, 1.34);
    for (const m of [-1, 1]) {
      vol.voeg(D, wit, m * 0.55, 0.62, 0.11, 0.62, 0.72, 0.04);
      lamp.voeg(D, licht, m * 0.55, 0.62, 0.135, 0.53, 0.63, 0.02);
      vol.voeg(D, wit, m * 0.55, 0.62, 0.15, 0.03, 0.63, 0.015);
    }
    vol.voeg(D, wit, 0, 0.5, 0.11, 0.38, 0.9, 0.04);
    vol.voeg(D, '#0A4E94', 0, 0.48, 0.135, 0.29, 0.8, 0.02);
    lamp.voeg(D, licht, 0, 0.7, 0.15, 0.2, 0.28, 0.01);
    for (const m of [-1, 1]) vol.voeg(D, '#0A4E94', m * 0.7, 1.4, -0.35, 0.07, 0.3, 0.07);
    vol.voeg(G.rond(2.16, 0.98, 0.14, 0.09), '#0A71D9', 0, 1.98, -0.35);
    vol.voeg(D, '#f4f7ff', 0, 2.5, -0.35, 2.05, 0.06, 0.18);
    vol.klaar(P.kleurmat({ roughness: 0.5 }), g);
    lamp.klaar(P.lichtmat(), g, false).receiveShadow = false;
    P.mesh(G.vlak(2, 0.84), new T.MeshBasicMaterial({ map: bord() }), 0, 1.97, -0.275, g, false);

    const vorm = new T.Shape();
    [
      [167.5, 175.6],
      [0, 0],
      [0.5, 244.6],
      [57.7, 189.8],
      [91, 273.4],
      [123.6, 260.4],
      [89.7, 175.6],
    ].forEach(([a, b], i) => vorm[i ? 'lineTo' : 'moveTo']((a - 84) / 300, (137 - b) / 300));
    const pg = new T.ExtrudeGeometry(vorm, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 3,
    });
    pg.translate(0, 0, -0.06);
    const pijl = P.mesh(pg, P.lak(BLAUW), 0, 3.15, -0.35, g);
    P.loop((dt, t) => {
      if (!ouder.visible) return;
      pijl.rotation.y = Math.sin(t * 0.9) * 0.7;
      pijl.position.y = 3.15 + Math.sin(t * 1.7) * 0.05;
    });
    return g;
  };
})();
