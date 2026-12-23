/* Motor: tekenen, licht, gloed, camera, bewegingen en bouwstenen */
(function () {
  'use strict';
  const T = window.THREE,
    P = (window.P = window.P || {});
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  P.rustig = rustig;
  P.snel = 1;
  P.sein = 0;

  class Gestopt extends Error {}
  P.Gestopt = Gestopt;
  P.C = (k) => new T.Color(k);
  P.rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  P.kiesUit = (a) => a[Math.floor(Math.random() * a.length)];
  P.schud = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  P.lerp = (a, b, k) => a + (b - a) * k;
  P.klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  P.E = {
    uit: (k) => 1 - Math.pow(1 - k, 3),
    in: (k) => k * k * k,
    io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    lin: (k) => k,
    veer: (k) => (k === 0 ? 0 : k === 1 ? 1 : Math.pow(2, -9 * k) * Math.sin((k * 9 - 0.75) * 2.094) + 1),
    terug: (k) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2),
    stuit: (k) => {
      const n = 7.5625,
        d = 2.75;
      if (k < 1 / d) return n * k * k;
      if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75;
      if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375;
      return n * (k -= 2.625 / d) * k + 0.984375;
    },
  };

  /* ---------- renderer ---------- */
  const doekEl = document.getElementById('wereld');
  const r = (P.r = new T.WebGLRenderer({ canvas: doekEl, antialias: false, powerPreference: 'high-performance' }));
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFSoftShadowMap;
  r.toneMapping = T.NoToneMapping;
  r.info.autoReset = false;
  const sc = (P.sc = new T.Scene()),
    cam = (P.cam = new T.PerspectiveCamera(35, 16 / 9, 0.1, 260));
  sc.add(cam);

  /* licht: altijd dezelfde lampen, alleen kleur en plek veranderen per decor */
  const hemel = new T.HemisphereLight('#ffffff', '#ffffff', 1),
    zon = new T.DirectionalLight('#ffffff', 1),
    tegen = new T.DirectionalLight('#ffffff', 0.5);
  zon.castShadow = true;
  zon.shadow.mapSize.set(2048, 2048);
  zon.shadow.bias = -0.0004;
  zon.shadow.normalBias = 0.03;
  zon.shadow.radius = 5;
  sc.add(hemel, zon, zon.target, tegen, tegen.target);
  P.licht = (o) => {
    hemel.color.set(o.boven);
    hemel.groundColor.set(o.onder);
    hemel.intensity = o.hemel;
    zon.color.set(o.zon);
    zon.intensity = o.kracht;
    zon.position.set(...o.van);
    zon.target.position.set(...(o.naar || [0, 0, 0]));
    tegen.color.set(o.tegen || '#fff');
    tegen.intensity = o.tegenk || 0;
    tegen.position.set(...(o.tegenvan || [0, 5, -10]));
    tegen.target.position.set(...(o.naar || [0, 0, 0]));
    const s = zon.shadow.camera;
    s.left = -o.bereik;
    s.right = o.bereik;
    s.top = o.bereik;
    s.bottom = -o.bereik;
    s.near = 1;
    s.far = o.ver || 60;
    s.updateProjectionMatrix();
    sc.fog = o.mist ? new T.Fog(o.mist, o.mistvan, o.misttot) : null;
    sc.background = P.C(o.mist || '#000');
    P.lichtsterkte = 1;
    P.lichtbasis = o;
  };
  P.dim = (k) => {
    const o = P.lichtbasis;
    hemel.intensity = o.hemel * k;
    zon.intensity = o.kracht * k;
    tegen.intensity = (o.tegenk || 0) * k;
    P.lichtsterkte = k;
    sc.traverse((m) => {
      if (m.material && m.material.envMapIntensity !== undefined) {
        if (m.material.userData.env === undefined) m.material.userData.env = m.material.envMapIntensity;
        m.material.envMapIntensity = m.material.userData.env * k;
      }
    });
  };

  /* spiegelende omgeving: een kleine studio met softboxen */
  (function () {
    const s = new T.Scene(),
      g = new T.BoxGeometry(1, 1, 1);
    const wand = new T.Mesh(
      new T.SphereGeometry(20, 24, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader:
          'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 p;void main(){float h=p.y/20.;vec3 c=mix(vec3(.62,.30,.30),vec3(.95,.72,.66),smoothstep(-.6,.1,h));c=mix(c,vec3(.55,.72,.82),smoothstep(.1,.9,h));gl_FragColor=vec4(c*.75,1.);}',
      }),
    );
    s.add(wand);
    const vak = (x, y, z, w, h, d, k) => {
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(k, k * 0.95, k * 0.86) }));
      m.position.set(x, y, z);
      m.scale.set(w, h, d);
      s.add(m);
    };
    vak(0, 14, 2, 12, 0.3, 7, 7);
    vak(-13, 5, 6, 0.3, 7, 5, 4);
    vak(13, 6, 3, 0.3, 8, 4, 4);
    vak(0, 5, 15, 10, 3, 0.3, 2.4);
    const pm = new T.PMREMGenerator(r);
    sc.environment = pm.fromScene(s, 0.035).texture;
    pm.dispose();
  })();

  /* ---------- nabewerking: gloed, kleur, randen ---------- */
  const q = new T.Mesh(new T.PlaneGeometry(2, 2)),
    qs = new T.Scene(),
    qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  qs.add(q);
  q.frustumCulled = false;
  const v = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const sm = (f, un) =>
    new T.ShaderMaterial({
      vertexShader: v,
      fragmentShader: 'precision highp float;varying vec2 u;' + f,
      uniforms: un,
      depthTest: false,
      depthWrite: false,
    });
  const mFel = sm(
    'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px;vec3 s=min(texture2D(t,u+o).rgb,vec3(6.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(1.12,1.9,l);}gl_FragColor=vec4(c*.25,1.);}',
    { t: { value: null }, px: { value: new T.Vector2() } },
  );
  const mWaas = sm(
    'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0702;gl_FragColor=vec4(c,1.);}',
    { t: { value: null }, d: { value: new T.Vector2() } },
  );
  const mEind = sm(
    `uniform sampler2D t,a,b;uniform float gloed,flits,ar;
    vec3 zacht(vec3 x){vec3 s=max(x-.78,0.);return min(x,.78)+.22*(1.-exp(-s/.42));}
    void main(){vec3 c=texture2D(t,u).rgb+(texture2D(a,u).rgb*.65+texture2D(b,u).rgb*.9)*gloed;c=zacht(c);
    float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);vec2 p=(u-.5)*vec2(min(ar,1.8)/1.6,1.);c*=1.-.34*smoothstep(.32,.95,length(p));c=mix(c,vec3(1.),flits);
    c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));float n=fract(sin(dot(u,vec2(12.98,78.23)))*43758.5);gl_FragColor=vec4(c+(n-.5)/255.,1.);}`,
    {
      t: { value: null },
      a: { value: null },
      b: { value: null },
      gloed: { value: 1 },
      flits: { value: 0 },
      ar: { value: 1.78 },
    },
  );
  let rt,
    b1,
    b2,
    b3,
    b4,
    W = 2,
    H = 2,
    kwal = 2;
  const maakRT = (w, h, s) =>
    new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: s || 0, depthBuffer: !!s || s === 0 });
  function maat() {
    const w = innerWidth,
      h = innerHeight,
      d = Math.min(devicePixelRatio || 1, kwal === 2 ? 1.5 : 1) * (kwal === 0 ? 0.75 : 1);
    r.setPixelRatio(1);
    W = Math.max(2, Math.round(w * d));
    H = Math.max(2, Math.round(h * d));
    r.setSize(W, H, false);
    [rt, b1, b2, b3, b4].forEach((x) => x && x.dispose());
    rt = maakRT(W, H, kwal ? 4 : 0);
    const a = maakRT(W >> 2, H >> 2),
      k = [a, a.clone(), maakRT(W >> 4, H >> 4), maakRT(W >> 4, H >> 4)];
    [b1, b2, b3, b4] = k;
    k.forEach((x) => {
      x.depthBuffer = false;
    });
    cam.aspect = w / h;
    P.beeld();
  }
  let fov = 35;
  P.beeld = () => {
    const a = cam.aspect,
      b = 16 / 9;
    cam.fov =
      a < b
        ? T.MathUtils.radToDeg(2 * Math.atan(Math.tan(T.MathUtils.degToRad(fov / 2)) * Math.min(b / a, 1.75)))
        : fov;
    cam.updateProjectionMatrix();
  };
  const pas = (m, doel) => {
    q.material = m;
    r.setRenderTarget(doel);
    r.render(qs, qc);
  };
  P.flits = (k = 0.8) => {
    mEind.uniforms.flits.value = rustig ? 0 : k;
  };
  function teken() {
    r.info.reset();
    r.setRenderTarget(rt);
    r.render(sc, cam);
    if (kwal) {
      mFel.uniforms.t.value = rt.texture;
      mFel.uniforms.px.value.set(1 / W, 1 / H);
      pas(mFel, b1);
      for (let i = 0; i < 2; i++) {
        mWaas.uniforms.t.value = b1.texture;
        mWaas.uniforms.d.value.set(((1 + i) * 4) / W, 0);
        pas(mWaas, b2);
        mWaas.uniforms.t.value = b2.texture;
        mWaas.uniforms.d.value.set(0, ((1 + i) * 4) / H);
        pas(mWaas, b1);
      }
      mWaas.uniforms.t.value = b1.texture;
      for (let i = 0; i < 2; i++) {
        mWaas.uniforms.d.value.set(((1 + i) * 16) / W, 0);
        pas(mWaas, b4);
        mWaas.uniforms.t.value = b4.texture;
        mWaas.uniforms.d.value.set(0, ((1 + i) * 16) / H);
        pas(mWaas, b3);
        mWaas.uniforms.t.value = b3.texture;
      }
    }
    const e = mEind.uniforms;
    e.t.value = rt.texture;
    e.a.value = b1.texture;
    e.b.value = b3.texture;
    e.gloed.value = kwal ? 1 : 0;
    e.ar.value = cam.aspect;
    pas(mEind, null);
  }
  addEventListener('resize', maat);

  /* ---------- tijd en bewegingen ---------- */
  const lopers = new Set();
  P.t = 0;
  P.loop = (f) => {
    lopers.add(f);
    return () => lopers.delete(f);
  };
  P.tween = (duur, f, ease = P.E.io) =>
    new Promise((ok, nee) => {
      const s = P.sein;
      let t = 0;
      f(ease(0), 0);
      const stop = P.loop((dt) => {
        if (s !== P.sein) {
          stop();
          nee(new Gestopt());
          return;
        }
        t += dt;
        const k = duur <= 0 ? 1 : Math.min(1, t / duur);
        f(ease(k), k);
        if (k >= 1) {
          stop();
          ok();
        }
      });
    });
  P.wacht = (d) => P.tween(d, () => {});
  P.los = (p) => {
    p &&
      p.catch &&
      p.catch((e) => {
        if (!(e instanceof Gestopt)) console.error(e);
      });
    return p;
  };

  /* camera */
  const c0 = { p: new T.Vector3(0, 10, 16), k: new T.Vector3(), drift: 1, tril: 0, id: 0 };
  P.camera = c0;
  P.camNu = (p, k, f) => {
    c0.id++;
    c0.p.set(...p);
    c0.k.set(...k);
    if (f) {
      fov = f;
      P.beeld();
    }
  };
  P.camNaar = (p, k, duur = 1.6, f, ease = P.E.io) => {
    const id = ++c0.id,
      a = c0.p.clone(),
      b = c0.k.clone(),
      pp = new T.Vector3(...p),
      kk = new T.Vector3(...k),
      f0 = fov;
    return P.los(
      P.tween(
        duur,
        (e) => {
          if (id !== c0.id) return;
          c0.p.lerpVectors(a, pp, e);
          c0.k.lerpVectors(b, kk, e);
          if (f) {
            fov = P.lerp(f0, f, e);
            P.beeld();
          }
        },
        ease,
      ),
    );
  };
  P.schok = (k = 0.3) => {
    if (!rustig) c0.tril = Math.max(c0.tril, k);
  };
  const kijk = new T.Vector3();
  function camStap(dt) {
    const d = rustig ? 0 : c0.drift,
      t = P.t;
    cam.position.copy(c0.p);
    const af = cam.position.distanceTo(c0.k) * 0.012 * d;
    cam.position.x += Math.sin(t * 0.31) * af;
    cam.position.y += Math.sin(t * 0.23 + 1) * af * 0.6;
    if (c0.tril > 0.001) {
      cam.position.x += (Math.random() - 0.5) * c0.tril;
      cam.position.y += (Math.random() - 0.5) * c0.tril;
      c0.tril *= Math.pow(0.02, dt);
    }
    kijk.copy(c0.k);
    cam.lookAt(kijk);
  }
  P.fps = 60;
  let vorig = 0,
    traag = 0;
  function lus(nu) {
    requestAnimationFrame(lus);
    if (P.pauze) {
      vorig = nu;
      return;
    }
    let dt = (nu - vorig) / 1000;
    vorig = nu;
    if (dt > 0 && dt < 0.5) P.fps = P.fps * 0.95 + (1 / dt) * 0.05;
    dt = Math.min(dt, 0.06) * P.snel;
    if (!(dt > 0)) return;
    P.t += dt;
    for (const f of [...lopers]) {
      try {
        f(dt, P.t);
      } catch (e) {
        if (!(e instanceof Gestopt)) {
          lopers.delete(f);
          console.error(e);
        }
      }
    }
    camStap(dt);
    const fl = mEind.uniforms.flits;
    if (fl.value > 0.002) fl.value *= Math.pow(0.004, dt);
    else fl.value = 0;
    teken();
    if (P.autoKwal !== false && !document.hidden && P.t > 6) {
      traag = P.fps < 26 ? traag + 1 : 0;
      if (traag > 90 && kwal > 0) {
        kwal--;
        traag = 0;
        P.fps = 60;
        r.shadowMap.type = T.PCFShadowMap;
        maat();
      }
    }
  }
  P.begin = () => {
    maat();
    requestAnimationFrame((n) => {
      vorig = n;
      requestAnimationFrame(lus);
    });
  };
  P.kwaliteit = (k) => {
    kwal = k;
    maat();
  };

  /* ---------- bouwstenen ---------- */
  const mats = {};
  P.mat = (kleur, o) => {
    const s = kleur + JSON.stringify(o || 0);
    return (
      mats[s] ||
      (mats[s] = new T.MeshPhysicalMaterial(
        Object.assign({ color: kleur, roughness: 0.5, metalness: 0, envMapIntensity: 0.3 }, o),
      ))
    );
  };
  P.lak = (kleur) => P.mat(kleur, { roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.5 });
  P.goud = () => P.mat('#ffc24a', { roughness: 0.24, metalness: 0.85, envMapIntensity: 1.5 });
  P.plat = (o) => new T.MeshBasicMaterial(o);
  P.gloei = (kleur, k = 1.6) => {
    const s = 'g' + kleur + k;
    if (!mats[s]) {
      mats[s] = new T.MeshBasicMaterial({ color: P.C(kleur).multiplyScalar(k) });
      mats[s].userData.vast = true;
    }
    return mats[s];
  };
  P.mesh = (g, m, x = 0, y = 0, z = 0, ouder, schaduw = true) => {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    if (schaduw) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
    ouder && ouder.add(o);
    return o;
  };
  P.doek = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const gc = {};
  const cache = (s, f) => gc[s] || (gc[s] = f());
  P.G = {
    bol: (s = 24) => cache('b' + s, () => new T.SphereGeometry(1, s, Math.round(s * 0.7))),
    doos: () => cache('d', () => new T.BoxGeometry(1, 1, 1)),
    cil: (a, b, h, s = 24) => cache('c' + [a, b, h, s], () => new T.CylinderGeometry(a, b, h, s)),
    kegel: (a, h, s = 24) => cache('k' + [a, h, s], () => new T.ConeGeometry(a, h, s)),
    capsule: (a, l) => cache('p' + [a, l], () => new T.CapsuleGeometry(a, l, 8, 18)),
    ring: (a, b, s = 40, boog = 6.2832) => cache('r' + [a, b, s, boog], () => new T.TorusGeometry(a, b, 12, s, boog)),
    schijf: (a, s = 40) => cache('s' + [a, s], () => new T.CircleGeometry(a, s)),
    vlak: (w, h) => cache('v' + [w, h], () => new T.PlaneGeometry(w, h)),
    rond: (w, h, d, rad = 0.08) =>
      cache('o' + [w, h, d, rad], () => {
        const b = Math.min(rad * 0.6, d * 0.3),
          s = new T.Shape(),
          x = -w / 2 + b,
          y = -h / 2 + b,
          W2 = w - 2 * b,
          H2 = h - 2 * b,
          q = Math.min(rad, W2 / 2.01, H2 / 2.01);
        s.moveTo(x + q, y);
        s.lineTo(x + W2 - q, y);
        s.quadraticCurveTo(x + W2, y, x + W2, y + q);
        s.lineTo(x + W2, y + H2 - q);
        s.quadraticCurveTo(x + W2, y + H2, x + W2 - q, y + H2);
        s.lineTo(x + q, y + H2);
        s.quadraticCurveTo(x, y + H2, x, y + H2 - q);
        s.lineTo(x, y + q);
        s.quadraticCurveTo(x, y, x + q, y);
        const g = new T.ExtrudeGeometry(s, {
          depth: d - 2 * b,
          bevelEnabled: true,
          bevelSize: b,
          bevelThickness: b,
          bevelSegments: 4,
          curveSegments: 8,
        });
        g.translate(0, 0, -(d - 2 * b) / 2);
        return g;
      }),
    draai: (pts, s = 32) =>
      new T.LatheGeometry(
        pts.map((p) => new T.Vector2(p[0], p[1])),
        s,
      ),
  };
  /* veel losse blokjes samenvoegen tot één vorm, met kleur per hoekpunt */
  const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    Eu = new T.Euler(),
    V1 = new T.Vector3(),
    V2 = new T.Vector3(),
    N3 = new T.Matrix3();
  P.Bouw = class {
    constructor() {
      this.p = [];
      this.n = [];
      this.c = [];
      this.basis = new T.Matrix4();
    }
    zet(x = 0, y = 0, z = 0, ry = 0, s = 1) {
      this.basis.compose(V1.set(x, y, z), Q.setFromEuler(Eu.set(0, ry, 0)), V2.set(s, s, s));
      return this;
    }
    voeg(g, kleur, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
      const i = g.index ? g.index.array : null,
        a = g.attributes.position.array,
        b = g.attributes.normal.array,
        k = kleur.isColor ? kleur : P.C(kleur),
        n = i ? i.length : a.length / 3;
      M.compose(V1.set(x, y, z), Q.setFromEuler(Eu.set(rx, ry, rz)), V2.set(sx, sy, sz)).premultiply(this.basis);
      N3.getNormalMatrix(M);
      for (let q = 0; q < n; q++) {
        const w = (i ? i[q] : q) * 3;
        V1.set(a[w], a[w + 1], a[w + 2]).applyMatrix4(M);
        V2.set(b[w], b[w + 1], b[w + 2])
          .applyMatrix3(N3)
          .normalize();
        this.p.push(V1.x, V1.y, V1.z);
        this.n.push(V2.x, V2.y, V2.z);
        this.c.push(k.r, k.g, k.b);
      }
      return this;
    }
    klaar(mat, ouder, schaduw = true) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
      return P.mesh(g, mat, 0, 0, 0, ouder, schaduw);
    }
  };
  P.kleurmat = (o) =>
    new T.MeshPhysicalMaterial(Object.assign({ vertexColors: true, roughness: 0.55, envMapIntensity: 0.4 }, o));
  P.lichtmat = () => new T.MeshBasicMaterial({ vertexColors: true });
  P.gloedtex = P.doek(128, 128, (c, w) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,.4)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
  P.gloed = (kleur, s, op, ouder, x = 0, y = 0, z = 0) => {
    const q = new T.Sprite(
      new T.SpriteMaterial({
        map: P.gloedtex,
        color: kleur,
        transparent: true,
        opacity: op,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    q.scale.setScalar(s);
    q.position.set(x, y, z);
    ouder && ouder.add(q);
    return q;
  };
  P.weg = (g) => {
    if (!g) return;
    g.parent && g.parent.remove(g);
    g.traverse((o) => {
      if (o.material && o.material.map && o.userData.eigen) {
        o.material.map.dispose();
        o.material.dispose();
      }
    });
  };

  /* tekst op een bordje in de wereld */
  P.bord = (tekst, o = {}) => {
    const { w = 512, h = 160, maat = 96, kleur = '#fff', vlak = null, font = 'Bagel' } = o;
    const t = P.doek(w, h, (c) => {
      if (vlak) {
        c.fillStyle = vlak;
        c.fillRect(0, 0, w, h);
      }
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = kleur;
      let m = maat;
      do {
        c.font = `${o.dikte || 400} ${m}px ${font}, sans-serif`;
        m -= 3;
      } while (c.measureText(tekst).width > w - 24 && m > 18);
      if (o.rand) {
        c.lineWidth = o.rand * 2;
        c.lineJoin = 'round';
        c.strokeStyle = o.randkleur || '#3a0d22';
        c.strokeText(tekst, w / 2, h / 2 + 4);
      }
      c.fillText(tekst, w / 2, h / 2 + 4);
    });
    return t;
  };

  /* deeltjes: munten, confetti, spetters */
  const munt = () =>
    cache('munt', () => {
      const g = new T.CylinderGeometry(0.17, 0.17, 0.045, 22);
      g.rotateX(Math.PI / 2);
      return g;
    });
  P.muntgeo = munt;
  P.vonken = (o) => {
    /* {n, van:[x,y,z], soort:'munt'|'confetti'|'nat', kracht, omhoog, ouder, duur} */
    const n = Math.round((o.n || 40) * (rustig ? 0.3 : 1)),
      s = o.soort || 'confetti',
      geo = s === 'munt' ? munt() : s === 'nat' ? P.G.bol(8) : cache('snip', () => new T.PlaneGeometry(0.13, 0.2)),
      mt =
        s === 'munt'
          ? P.goud()
          : s === 'nat'
            ? P.mat('#ffe9a8', { roughness: 0.1, transparent: true, opacity: 0.85 })
            : cache('snipmat', () => new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.45 }));
    const im = new T.InstancedMesh(geo, mt, n),
      k = o.kleuren || ['#e8304f', '#ffc24a', '#2f8fe0', '#2fb58a', '#ff8fb0', '#fff3e0'],
      st = [],
      hulp = new T.Object3D(),
      kr = o.kracht || 4;
    im.frustumCulled = false;
    im.castShadow = s === 'munt';
    for (let i = 0; i < n; i++) {
      const h = P.rnd(6.283),
        f = Math.sqrt(P.rnd()) * kr * (o.breed || 0.6);
      st.push({
        x: o.van[0] + P.rnd(-1, 1) * (o.spreid || 0.1),
        y: o.van[1],
        z: o.van[2] + P.rnd(-1, 1) * (o.spreid || 0.1),
        a: Math.cos(h) * f,
        b: (o.omhoog === undefined ? 1 : o.omhoog) * kr * P.rnd(0.7, 1.5),
        c: Math.sin(h) * f,
        r: P.rnd(6),
        d: P.rnd(-9, 9),
        e: P.rnd(-7, 7),
        s: (o.maat || 1) * (s === 'nat' ? P.rnd(0.03, 0.1) : P.rnd(0.8, 1.2)),
      });
      if (s === 'confetti') im.setColorAt(i, P.C(P.kiesUit(k)));
    }
    (o.ouder || sc).add(im);
    const duur = o.duur || 3.2,
      zw = s === 'confetti' ? 3.4 : 11;
    let t = 0;
    const vl = o.vloer === undefined ? 0 : o.vloer;
    const stop = P.loop((dt) => {
      t += dt;
      const kk = t > duur - 0.5 ? Math.max(0, (duur - t) / 0.5) : 1;
      st.forEach((q, i) => {
        q.b -= zw * dt;
        if (s === 'confetti') {
          q.b = Math.max(q.b, -1.5);
          q.a *= 0.985;
          q.c *= 0.985;
          q.x += Math.sin(t * 5 + q.r) * 0.01;
        }
        q.x += q.a * dt;
        q.y += q.b * dt;
        q.z += q.c * dt;
        if (q.y < vl + 0.04) {
          q.y = vl + 0.04;
          q.b *= s === 'munt' ? -0.4 : 0;
          q.a *= 0.6;
          q.c *= 0.6;
          q.d *= 0.5;
          q.e *= 0.5;
        }
        hulp.position.set(q.x, q.y, q.z);
        hulp.rotation.set(q.r + q.d * t, q.r * 2 + q.e * t, q.r);
        hulp.scale.setScalar(q.s * kk);
        hulp.updateMatrix();
        im.setMatrixAt(i, hulp.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
      if (t >= duur) {
        stop();
        im.removeFromParent();
        im.dispose();
      }
    });
  };
})();
