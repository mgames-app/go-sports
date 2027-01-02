// GIOCO: disegno, telecamera, comandi e schermate.
{
  const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
  const mem = { leggi(k, d) { try { return JSON.parse(localStorage.getItem('kart-' + k)) ?? d; } catch { return d; } }, scrivi(k, v) { try { localStorage.setItem('kart-' + k, JSON.stringify(v)); } catch { } } };
  let dove = mem.leggi('pista', 'baia') in PISTE ? mem.leggi('pista', 'baia') : 'baia', P = pista(dove);
  let scelto = mem.leggi('pilota3', 6) % PILOTI.length, livello = mem.leggi('livello', 'facile'), sterzo = mem.leggi('comando', 'pulsanti') === 'dito' ? 'dito' : 'pulsanti', muto = mem.leggi('muto', false);
  let stato = 'menu', G = null, T = 0, renderer, lez = null, foglioAperto = null; // stato: menu, gara, pausa, esito, fine
  const dito_ = matchMedia('(pointer:coarse)').matches, orologio = t => { t = Math.max(0, t); const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + (Math.floor(s * 10) / 10).toFixed(1).replace('.', it() ? ',' : '.'); };
  const nomeDi = k => k.pil.nome[LINGUA.n], ordine = n => it() ? n + '°' : n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

  // mosse speciali: 0 ariete (forti), 1 fulmine (veloci), 2 scambio (furbi)
  const COLM = ['#e5301f', '#e39a00', '#8a3ffc'], SEGNI = ['<svg viewBox="0 0 24 24"><path d="M12 21c-4-2-5-5-5-9M12 21c4-2 5-5 5-9M7 12C1 12 1 4 6.500 4c3 0 3.500 4 1 4M17 12c6 0 6-8 .5-8-3 0-3.500 4-1 4M7 12q5-5 10 0"/></svg>', '<svg viewBox="0 0 24 24"><path d="M14 2 5 14h6l-2 8 10-13h-6z" fill="currentColor"/></svg>', '<svg viewBox="0 0 24 24"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>'];
  const ICONE = Object.fromEntries(['peperoncino', 'shuriken', 'mochi', 'bolla', 'fumo'].map(n => [n, `<img src="${FIG(n)}" alt="">`]));

  // ---------- scena ----------
  try { renderer = new THREE.WebGLRenderer({ canvas: $('#tela'), antialias: true, powerPreference: 'high-performance' }); } catch { Attesa.togli(); document.body.dataset.guasto = t('no3d'); throw new Error('WebGL non disponibile'); }
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .3, 900), logo = trama('logo'); logo.encoding = THREE.sRGBEncoding;
  // un mondo per pista, costruito la prima volta che la si sceglie; in scena ce n'è uno solo
  const mondi = {}; let mondo;
  function entraMondo() { if (!mondi[dove]) { const g = new THREE.Group(); mondi[dove] = Object.assign((dove === 'vulcano' ? creaVulcano : creaMondo)(g, P, logo), { gruppo: g, nebbia: g.fog }); scena.add(g); } mondo = mondi[dove]; for (const k in mondi) mondi[k].gruppo.visible = k === dove; scena.fog = mondo.nebbia; if (!renderer.shadowMap.enabled) mondo.sole.castShadow = false; }
  entraMondo();
  const PR = [Math.min(devicePixelRatio, 2), Math.min(devicePixelRatio, 1.5), 1.15, .9]; let qual = 0, W = 1, H = 1;
  function misura() { W = innerWidth; H = innerHeight; renderer.setPixelRatio(PR[Math.min(qual, 3)]); renderer.setSize(W, H, false); cam.aspect = W / H; }
  addEventListener('resize', misura); misura();
  const visti = PILOTI.map(p => { const v = creaKart(p); scena.add(v.g); return v; });
  const metti = (g, n) => Array.from({ length: n }, () => { const m = new THREE.Mesh(g, matFisso); m.visible = false; m.castShadow = true; scena.add(m); return m; });
  const paccoM = metti(pezzoUnico('pacco'), 30), gomM = metti(pezzoUnico('mochi'), 14), popM = metti(pezzoUnico('shuriken'), 8), vk = k => visti[PILOTI.indexOf(k.pil)];
  // petali di ciliegio: si muovono da soli attorno alla telecamera
  let petaliP; const petali = (() => { const n = 110, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: n * 3 }, Math.random), 3)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, h: { value: 1 }, o: { value: new THREE.Vector3() }, su: { value: -1.5 }, tinta: { value: new THREE.Vector3(1, .7, .8) } }, vertexShader: 'uniform float t,h,su;uniform vec3 o;varying float a;void main(){vec3 b=vec3(46.,20.,46.);vec3 q=position*b+vec3(t*1.6+sin(t+position.x*40.)*.7,t*su,sin(t*.8+position.z*30.));q=mod(q-o,b)-b*.5+o;a=t*2.+position.x*20.;vec4 p=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*p;gl_PointSize=.2*h/max(1.,-p.z);if(-p.z<4.)gl_PointSize=0.;}', fragmentShader: 'varying float a;uniform vec3 tinta;void main(){vec2 d=gl_PointCoord-.5;float c=cos(a),s=sin(a);d=vec2(d.x*c-d.y*s,(d.x*s+d.y*c)*2.);if(length(d)>.5)discard;gl_FragColor=vec4(tinta,.95);}' })); m.frustumCulled = false; scena.add(m); petaliP = m; return m.material.uniforms; })();

  const finti = []; // kart finti lasciati dallo Scambio
  const MIS = { pacco: .78, mochi: .95, shuriken: .95 };
  // ---------- scintille, fumo, briciole ----------
  const NP = 420, pp = { p: new Float32Array(NP * 3), c: new Float32Array(NP * 3), s: new Float32Array(NP), v: new Float32Array(NP * 3), t: new Float32Array(NP), d: new Float32Array(NP), g: new Float32Array(NP), s0: new Float32Array(NP), o: new Float32Array(NP), i: 0 };
  const gPt = new THREE.BufferGeometry(); gPt.setAttribute('position', new THREE.BufferAttribute(pp.p, 3)); gPt.setAttribute('c', new THREE.BufferAttribute(pp.c, 3)); gPt.setAttribute('s', new THREE.BufferAttribute(pp.s, 1)); gPt.setAttribute('o', new THREE.BufferAttribute(pp.o, 1));
  const punti = new THREE.Points(gPt, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 1 } }, vertexShader: 'attribute vec3 c;attribute float s,o;varying vec3 k;varying float w;uniform float h;void main(){k=c;w=o;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=s*h/max(1.,-p.z);}', fragmentShader: 'varying vec3 k;varying float w;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(k*(1.05-d*.5),w>=1.?1.:w*smoothstep(.5,.1,d));}' })); punti.frustumCulled = false; scena.add(punti);
  const colori = {}; const col = h => colori[h] ||= new THREE.Color(h);
  function spruzza(x, y, z, vx, vy, vz, tinta, s, vita, g = 14, op = 1) { const i = pp.i = (pp.i + 1) % NP, c = col(tinta); pp.p.set([x, y, z], i * 3); pp.v.set([vx, vy, vz], i * 3); pp.c.set([c.r, c.g, c.b], i * 3); pp.s0[i] = s; pp.t[i] = pp.d[i] = vita; pp.g[i] = g; pp.o[i] = op; }
  function muoviPunti(dt) { for (let i = 0; i < NP; i++) { if (pp.t[i] <= 0) { pp.s[i] = 0; continue; } pp.t[i] -= dt; pp.v[i * 3 + 1] -= pp.g[i] * dt; for (let k = 0; k < 3; k++) pp.p[i * 3 + k] += pp.v[i * 3 + k] * dt; pp.s[i] = pp.s0[i] * Math.max(0, pp.t[i] / pp.d[i]) ** .5; } for (const a of ['position', 'c', 's', 'o']) gPt.attributes[a].needsUpdate = true; }
  const r = n => (Math.random() - .5) * n, TS = ['#fff6ea', '#4fc3ff', '#ffb01f', '#ff5ad1'];
  const botto = (x, y, z, cs, n, f, s = .5) => { for (let i = 0; i < n; i++) spruzza(x, y + .8, z, r(f), Math.random() * f * .7, r(f), cs[i % cs.length], s * (.6 + Math.random() * .8), .5 + Math.random() * .5); };

  // ---------- gara ----------
  function nuovaGara(lezione) { fermo = 0; // otto in pista: chi guidi tu e altri sette presi a caso
    const altri = PILOTI.filter((_, i) => i !== scelto); for (let i = altri.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [altri[i], altri[j]] = [altri[j], altri[i]]; }
    G = new Gara(P, { piloti: lezione ? [PILOTI[scelto]] : [PILOTI[scelto], ...altri.slice(0, 7)], giocatore: 0, livello, sterzo, lezione: !!lezione }); visti.forEach(v => { v.g.visible = false; v.giro = 0; v.chiave = null; }); camA = G.io.h; camP = null; scossa = 0; pp.t.fill(0); }
  const spenti = {}, effetto = k => { try { return (localStorage.getItem('go-' + k) ?? spenti[k]) !== '0'; } catch { return spenti[k] !== '0'; } };
  let fermo = 0, scVista = 0, camA = 0, volo = 0, camP = null, scossa = 0, fovX = 0, camY = 0;
  const com = { sterzo: 0, corsia: null, derapa: false, usa: false };

  function disegnaKart(dt) {
    G.kart.forEach((k, i) => { const v = vk(k), c = P.centro(k.s), incl = Math.cos(P.wrap(k.h - c.a)); const d1 = P.suolo((k.s + .9) % P.L, k.lat), d0 = P.suolo((k.s - .9 + P.L) % P.L, k.lat); let pen = -Math.atan2(d1 - d0, 1.8) * incl; if (k.aria && !k.saltino) pen = -Math.max(-.35, Math.min(.35, k.vy * .035));
      v.g.position.set(k.x, k.y, k.z); v.px = (v.px || 0) + (pen - (v.px || 0)) * Math.min(1, dt * 12); v.sl = (v.sl || 0) + (k.dir * .38 + k.st * .1 - (v.sl || 0)) * Math.min(1, dt * 9);
      const gv = k.giravolta > 0 ? 1 - k.giravolta / REGOLE.acrobazia.dura : 0, tc = k.cadendo > 0 ? (REGOLE.caduta - k.cadendo) * 5 : k.testacoda > 0 ? (1.15 - k.testacoda) / 1.15 * Math.PI * 4 : gv * gv * (3 - 2 * gv) * Math.PI * 2; 
      const bl = Math.max(-.4, Math.min(.4, (k.bz * Math.sin(k.h) - k.bx * Math.cos(k.h)) * .07)); v.ro = (v.ro || 0) + (k.st * .1 + k.dir * .07 - bl - (v.ro || 0)) * Math.min(1, dt * 9); const su = G.t < 0 || k.v > 2 ? Math.sin(T * 38 + i) * .012 : 0, lam = k.inv > 0 && !k.testacoda && T * 12 % 1 > .6, fr = Math.min(1, k.v / 25); v.giro += Math.min(.25, 14 * Math.tanh(k.v / 11) * dt); // oltre questa velocità l'occhio vedrebbe le ruote girare al contrario
      const dx = k.x - cam.position.x, dz = k.z - cam.position.z, dy = cam.position.y - k.y - .9, salto = su;
      v.vicino = k.io;
      const come = v.come = { ordine: 3 - Math.min(.999, Math.hypot(dx, dz) / 1000), verso: k.h - v.sl + tc, vista: Math.atan2(dx, dz), pendenza: v.px, rollio: -v.ro * .4, salto, alza: Math.atan2(dy, Math.hypot(dx, dz)), t: T + i, vento: .25 + fr, piega: k.st * .5 + k.dir * .5, sterza: k.dir ? -k.dir * .3 + k.st * .15 : k.st * .42, dt, visibile: !lam }; v.mostra(come);
      v.ombra.visible = !k.grande && !(k.cadendo > 0) || P.suolo(k.s, k.lat) > -99; v.ombra.position.y = P.suolo(k.s, k.lat) - k.y + .05; v.ombra.scale.setScalar(Math.max(.55, 1 - (k.y - P.suolo(k.s, k.lat)) * .12));
      v.bolla.visible = k.scudo > 0 && (k.scudo > 1.5 || T * 8 % 1 > .4); v.g.visible = true;
      // mosse speciali: lo sperone dell'ariete davanti al kart, che intanto cresce; chi sta per usarne una lampeggia
      if (k.ariete > 0 && !v.sperone) { v.sperone = new THREE.Mesh(gSperone, matSperone); v.sperone.renderOrder = 1.5; v.g.add(v.sperone); } if (v.sperone) { v.sperone.visible = k.ariete > 0 && (k.ariete > .7 || T * 9 % 1 > .4); v.sperone.rotation.set(0, k.h - v.sl, 0); } v.gr = (v.gr || 1) + ((k.ariete > 0 ? 1.2 : 1) - (v.gr || 1)) * Math.min(1, dt * 8); v.g.scale.setScalar(v.gr);
      if (k.preav > 0 && dt && Math.random() < .7) spruzza(k.x + r(1.8), k.y + 2.6 + r(.8), k.z + r(1.8), 0, 2.5, 0, T * 8 % 1 > .5 ? COLM[k.pil.ruolo] : '#ffffff', .6, .35, 0);
      // effetti
      const sx = Math.sin(k.h - v.sl), cz = Math.cos(k.h - v.sl), dietro = (l, a, y) => [k.x - sx * a - cz * l, k.y + y, k.z - cz * a + sx * l], vicino = Math.hypot(k.x - cam.position.x, k.z - cam.position.z) < 70; if (!vicino || !dt) return;
      if (!k.aria && k.v > 7 && Math.random() < dt * (k.dir || Math.abs(k.st) > .4 ? 34 : 16)) { const q = Math.random() < .5 ? -.75 : .75; spruzza(...dietro(q, 1.15, .1), -sx * 2 + r(1.2), .7 + Math.random() * .8, -cz * 2 + r(1.2), Math.abs(k.lat) > P.MEZZA + 1 ? (dove === 'vulcano' ? '#b08a8f' : '#9ccf62') : '#e9e0ee', .6 + Math.random() * .5, .5, -1.5, .4); }
      if (k.dir && !k.aria) { const l = G.livDer(k); for (const q of [-.8, .8]) if (Math.random() < dt * (l ? 45 : 22)) spruzza(...dietro(q, .8, .12), r(3) - sx * 3, 1.5 + Math.random() * 3, r(3) - cz * 3, TS[l], l ? .26 + l * .05 : .34, .32); }
      if (k.fulmine > 0) { for (const q of [-.9, 0, .9]) spruzza(...dietro(q + r(.3), 1.6, .5), r(.5), r(.4), r(.5), q ? '#fff27a' : '#7fe3ff', .75, 1.1, 0, .85); if (Math.random() < .5) spruzza(...dietro(r(3), r(2), 1 + r(1.5)), r(8), r(5), r(8), '#ffffff', .3, .2, 0); }
      if (k.ariete > 0 && Math.random() < dt * 60) spruzza(...dietro(r(2), -2, .5 + Math.random()), sx * 3 + r(3), 2, cz * 3 + r(3), Math.random() < .5 ? '#ff5a1f' : '#ffcf33', .5, .3, 0);
      if (k.turbo > 0) for (const q of [-.3, .3]) if (Math.random() < dt * 55) spruzza(...dietro(q, 1.45, .62), -sx * 4 + r(1), .5 + r(1), -cz * 4 + r(1), Math.random() < .5 ? '#ffcf33' : '#ff6a2e', .5, .22, 0);
      if (!k.aria && Math.abs(k.lat) > P.MEZZA + 1 && k.v > 8 && Math.random() < dt * 30) spruzza(...dietro(r(1.6), 1, .1), r(2), 2 + Math.random() * 2, r(2), dove === 'vulcano' ? '#ff8a3a' : '#6aa331', .4, .4);
      if (k.grande) for (const q of [-.8, .8]) if (Math.random() < dt * 60) spruzza(...dietro(q, 1.2, .5), r(.6), r(.6), r(.6), k.acro ? '#ffe100' : '#ffffff', .42, .55, 0, .8); // scie di volo
      if (k.fumo > 0 && !k.io && Math.random() < dt * 26) spruzza(k.x + r(1.6), k.y + 1 + Math.random(), k.z + r(1.6), r(1), 1.5, r(1), Math.random() < .5 ? '#5b5468' : '#7a7288', 1.1, .7, 0);
      if (k.testacoda > 0 && Math.random() < dt * 25) spruzza(k.x + r(1.4), k.y + 2.4, k.z + r(1.4), 0, .6, 0, '#ffcf33', .3, .4, 0); });
  }
  // ---------- specchietto: la stessa scena guardata all'indietro, piccola e disegnata un fotogramma sì e uno no ----------
  const retro = new THREE.PerspectiveCamera(26, 3.6, .5, 900), tela2 = new THREE.WebGLRenderTarget(384, 104, { samples: 2 }); renderer.setRenderTarget(tela2); renderer.setRenderTarget(null); tela2.texture.encoding = THREE.sRGBEncoding; tela2.isXRRenderTarget = true; /* così usa gli stessi colori e gli stessi shader dello schermo */ let turnoS = 0, pienoS = false;
  const vetro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { m: { value: tela2.texture } }, vertexShader: 'varying vec2 q;void main(){q=vec2(1.-uv.x,uv.y);gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D m;varying vec2 q;void main(){gl_FragColor=vec4(texture2D(m,q).rgb,1.);}' })); vetro.frustumCulled = false; const camV = new THREE.Camera();
  const LONTANO_S = 55, KART_S = 75; // oltre, nello specchietto restano solo cielo, strada e terreno
  function specchio() {
    const k = G.io, su = stato === 'gara' && !lez; if ($('#specchio').hidden === su) { $('#specchio').hidden = !su; pienoS = false; rettS = null; } if (!su) return;
    if (k.cadendo > 0 && pienoS) return; if (pienoS && ++turnoS % (qual > 2 ? 3 : 2)) return; pienoS = true;
    const a = camA, y = camY + 2.7; retro.position.set(k.x - Math.sin(a) * .4, y, k.z - Math.cos(a) * .4); retro.lookAt(k.x - Math.sin(a) * 12, y - 1.5, k.z - Math.cos(a) * 12); retro.updateMatrixWorld();
    const prima = []; G.kart.forEach(q => { const v = vk(q); if (q === k) { v.g.visible = false; return; } const dx = q.x - retro.position.x, dz = q.z - retro.position.z, d = Math.hypot(dx, dz); if (d > KART_S || dx * Math.sin(a) + dz * Math.cos(a) > 0) { v.g.visible = false; prima.push([v]); return; } prima.push([v, v.chiave, v.stringe]); v.mostra({ ...v.come, vista: Math.atan2(dx, dz), alza: Math.atan2(retro.position.y - q.y - .9, d), ordine: 3 - Math.min(.999, d / 1000), dt: 0 }); });
    const nascosti = []; mondo.gruppo.traverseVisible(o => { if (!o.isInstancedMesh && !o.isPoints) return; const S = o.geometry.boundingSphere; if (o.isPoints || Math.hypot(S.center.x - k.x, S.center.z - k.z) - S.radius > LONTANO_S) nascosti.push(o); }); nascosti.forEach(o => o.visible = false); petaliP.visible = false;
    const h = punti.material.uniforms.h, h0 = h.value, om = renderer.shadowMap.autoUpdate; h.value = 104 / (2 * Math.tan(retro.fov * Math.PI / 360)); renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(tela2); renderer.render(scena, retro); renderer.setRenderTarget(null); contoS = { calls: renderer.info.render.calls, tri: renderer.info.render.triangles };
    renderer.shadowMap.autoUpdate = om; h.value = h0; petaliP.visible = true; nascosti.forEach(o => o.visible = true); vk(k).g.visible = true; for (const [v, c, s] of prima) { v.g.visible = true; if (c !== undefined) { v.mostra({ ...v.come, dt: 0 }); v.chiave = c; v.stringe = s; } }
  }
  let rettS = null, contoS = null; addEventListener('resize', () => rettS = null);
  function incolla() { if (stato !== 'gara' || lez || !pienoS) return; rettS ||= $('#specchio').getBoundingClientRect(); const R = rettS; renderer.autoClear = false; renderer.setViewport(R.left + 3, H - R.bottom + 3, R.width - 6, R.height - 6); renderer.render(vetro, camV); renderer.setViewport(0, 0, W, H); renderer.autoClear = true; }
  // chi è a tiro dell'arma che si lascia dietro (il mochi): abbastanza vicino da non poterlo schivare bene, e sulla stessa corsia
  const pV = new THREE.Vector3(); let avevoTiro = false;
  function tiro() { const k = G.io, e = $('#mira'), q = k.ogg === 'mochi' && !k.grande && !(k.cadendo > 0) ? G.kart.filter(b => b !== k && !(b.cadendo > 0) && !(b.inv > 0) && k.prog - b.prog > 5 && k.prog - b.prog < 24 && Math.abs(b.lat - k.lat) < 2.2).sort((a, b) => b.prog - a.prog)[0] : null; $('#specchio').classList.toggle('tiro', !!q); $('#ogg').classList.toggle('tiro', !!q); if (!!q !== avevoTiro) { avevoTiro = !!q; if (q) Suoni.fai('pronto'); }
    if (!q) { e.hidden = true; return; } pV.set(q.x, q.y + 1, q.z).project(retro); e.hidden = false; e.style.left = (.5 - pV.x / 2) * 100 + '%'; e.style.top = (.5 - pV.y / 2) * 100 + '%'; }
  function disegnaOggetti() {
    for (let i = G.pacchi.length; i < paccoM.length; i++) paccoM[i].visible = false;
    G.pacchi.forEach((b, i) => { const m = paccoM[i], a = Math.max(0, Math.min(1, (.35 - b.via) / .35)); m.visible = b.via < .35; m.scale.setScalar(a * MIS.pacco + .001); m.position.set(b.x, b.y + 1.15 + Math.sin(T * 2.5 + i) * .15, b.z); m.rotation.y = T * 1.2 + i; });
    for (const v of finti) v.g.visible = false; G.gomme.filter(g => g.finto).slice(0, 4).forEach(g => { const v = finti.find(v => v.p === g.finto && !v.g.visible) || (finti.push(creaKart(g.finto)), scena.add(finti.at(-1).g), finti.at(-1)), dx = g.x - cam.position.x, dz = g.z - cam.position.z, c = Math.min(1, g.eta * 4); v.g.visible = true; v.g.position.set(g.x, g.y, g.z); v.g.scale.setScalar(c + .001); v.mostra({ ordine: 3 - Math.min(.999, Math.hypot(dx, dz) / 1000), verso: g.a + Math.sin(T * 9) * .06, vista: Math.atan2(dx, dz), pendenza: 0, rollio: Math.sin(T * 7) * .12, salto: Math.abs(Math.sin(T * 6)) * .1, alza: Math.atan2(cam.position.y - g.y - .9, Math.hypot(dx, dz)), t: T, vento: .2, dt: .016, visibile: true }); if (Math.random() < .25) spruzza(g.x + r(2), g.y + 2.4, g.z + r(2), 0, 1, 0, '#b98cff', .3, .5, 0); });
    gomM.forEach((m, i) => { const g = G.gomme[i]; m.visible = !!g && !g.finto; if (m.visible) { m.position.set(g.x, g.y, g.z); m.scale.setScalar(MIS.mochi * Math.min(1, g.eta * 5 + .2)); } });
    popM.forEach((m, i) => { const l = G.lanci[i]; m.visible = !!l; if (l) { m.position.set(l.x, l.y + 1, l.z); m.rotation.set(0, T * 18, 0); m.scale.setScalar(MIS.shuriken); } });
  }
  function telecamera(dt) {
    const vert = H > W, k = G.io;
    if (stato === 'menu') { const a = k.h - .6 + Math.sin(T * .35) * .12, d = vert ? 9.2 : 6.4, alza = vert ? -2 : .15; const lato = vert ? 0 : -1.65; cam.fov = vert ? 46 : 38; const cx = k.x + Math.sin(a) * d, cz = k.z + Math.cos(a) * d; cam.position.set(cx, k.y + 2.1, cz); cam.lookAt(k.x - Math.cos(a) * lato, k.y + 1.15 + alza * (vert ? .9 : 0), k.z + Math.sin(a) * lato); cam.updateProjectionMatrix(); return; }
    volo = Math.max(0, Math.min(1, volo + dt * (k.grande ? 2.4 : -1.8)));
    if (k.cadendo > 0) { cam.lookAt(k.x, k.y + 1, k.z); return; } // caduto dal ponte: la telecamera resta su e lo guarda precipitare
    const arrivo = stato === 'esito' || stato === 'fine'; const avanti = P.centro(k.s + 7 + k.v * .22).a, segue = Math.cos(P.wrap(k.m - avanti)) > .3; let mira = segue ? k.m + P.wrap(avanti - k.m) * (sterzo === 'dito' ? .85 : .55) : k.m; if (k.testacoda > 0) mira = avanti; camA = P.wrap(camA + P.wrap(mira - camA) * (1 - Math.exp(-dt * 7)));
    const a = arrivo ? k.m + Math.PI - .5 + Math.sin(T * .3) * .4 : camA, alto = volo * volo * (3 - 2 * volo), d = arrivo ? 6.5 : (vert ? 7.4 : 5.9) + alto * 3.2, h = arrivo ? 2.1 : (vert ? 4.1 : 3.05) + alto * 1.6;
    { const f = k.fulmine > 0 ? 20 : k.turbo > 0 ? 13 : 0; fovX += (f - fovX) * Math.min(1, dt * (f ? 7 : 3)); } cam.fov = (vert ? 74 : 62) + fovX + alto * 7;
    if (!camP) camY = k.y; camP = true; camY += (k.y - camY) * Math.min(1, dt * (k.grande ? 9 : k.aria ? 5 : 14)); scossa = Math.max(0, scossa - dt * 2.4); const sc = scVista = effetto('scossa') ? scossa * scossa * .5 : 0;
    cam.position.set(k.x - Math.sin(a) * d + r(sc), Math.max(camY + h, P.suolo(k.s, k.lat) + 1.2) + r(sc), k.z - Math.cos(a) * d + r(sc)); const av = arrivo ? 0 : 5; cam.lookAt(k.x + Math.sin(a) * av, camY + (arrivo ? 1.2 : 1.25), k.z + Math.cos(a) * av); cam.updateProjectionMatrix();
  }

  // ---------- pannelli in gara ----------
  const faiMappa = () => { const xs = P.P.map(p => p.x), zs = P.P.map(p => p.z), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs), k = 186 / Math.max(b - a, d - c); const f = (x, z) => [110 - (x - (a + b) / 2) * k, 110 - (z - (c + d) / 2) * k]; const s = document.createElement('canvas'); s.width = s.height = 220; const g = s.getContext('2d'); g.lineJoin = 'round'; for (const [w, q] of [[21, '#17131f'], [11, '#ffffff']]) { g.lineWidth = w; g.strokeStyle = q; g.beginPath(); P.P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...f(p.x, p.z))); g.closePath(); g.stroke(); } const p = P.P[0], [x, y] = f(p.x, p.z); g.fillStyle = '#e02b2b'; g.fillRect(x - 9, y - 3, 18, 6); return { s, f }; }; let MP = faiMappa();
  const mx = $('#mappa').getContext('2d'); let oraP = false, ultimoPosto = 0, tAvv = 0, ultOgg = '', ruota = 0;
  function grido(t) { const e = $('#grido'); e.textContent = t; e.classList.remove('si'); void e.offsetWidth; e.classList.add('si'); }
  function avviso(t, d = 1.4) { $('#avviso').textContent = t; $('#avviso').classList.add('si'); tAvv = d; }
  function pannelli(dt) {
    const k = G.io; if (k.posto !== ultimoPosto) { const e = $('#posto'); e.innerHTML = ordine(k.posto).replace(/^(\d+)(.*)$/, '<b>$1</b><span>$2</span>'); if (k.posto < ultimoPosto) { e.classList.remove('su'); void e.offsetWidth; e.classList.add('su'); } ultimoPosto = k.posto; }
    $('#giro').textContent = lez ? t('lezione') : t('giroDi', Math.min(REGOLE.giri, Math.max(1, k.giro + 1)), REGOLE.giri); $('#tempo').textContent = orologio(k.arrivo ?? G.t);
    mx.clearRect(0, 0, 220, 220); mx.drawImage(MP.s, 0, 0); [...G.kart].sort((a, b) => a.io - b.io).forEach(q => { const [x, y] = MP.f(q.x, q.z); mx.fillStyle = q.io ? '#ffe100' : q.pil.tinta; mx.strokeStyle = q.io ? '#17131f' : '#17131f'; mx.lineWidth = q.io ? 5 : 3; mx.beginPath(); mx.arc(x, y, q.io ? 12 : 7, 0, 7); mx.fill(); mx.stroke(); });
    const o = $('#ogg'); let chi = k.ogg || ''; if (k.sorte > 0) { ruota += dt; chi = 'gira' + Math.floor(ruota * 9) % 5; } if (chi !== ultOgg) { const g = chi.startsWith('gira'); o.firstChild.innerHTML = g ? Object.values(ICONE)[+chi[4]] : ICONE[chi] || ''; o.className = g ? 'gira' : chi ? 'pronto' : 'vuoto'; o.setAttribute('aria-label', k.ogg ? t('usa', OGGETTI[k.ogg].nome[LINGUA.n]) : t('vuoto')); ultOgg = chi; }
    { const M = $('#mossa'), att = k.ariete > 0 ? k.ariete / REGOLE.mosse.ariete.dura : k.fulmine > 0 ? k.fulmine / REGOLE.mosse.fulmine.dura : 0, R = k.pil.ruolo; if (M.dataset.r !== R + LINGUA.id) { M.dataset.r = R + LINGUA.id; M.style.setProperty('--c', COLM[R]); M.firstElementChild.innerHTML = SEGNI[R]; M.setAttribute('aria-label', t('mossa' + R)); } M.style.setProperty('--q', (att || k.mossa).toFixed(3)); M.className = att ? 'usa' : k.mossa >= 1 ? 'pronta' : ''; }
    $('#der').dataset.c = k.dir ? G.livDer(k) : 0; const ora = !lez && G.t < 0 && G.t > -1.02; if (ora !== oraP) { oraP = ora; $('#der').classList.toggle('ora', ora); $('#der').firstElementChild.textContent = t(ora ? 'ora' : 'derapa'); } // al via il tasto lampeggia quando è il momento del turbo
    if (tAvv > 0 && (tAvv -= dt) <= 0) $('#avviso').classList.remove('si');
    const pop = G.lanci.find(l => l.a === k && k.prog - l.prog < 60); if (pop) { if (tAvv <= .2) Suoni.fai('avviso'); avviso(t('arrivaShuriken'), .4); } else if (k.contro && k.v > 4) avviso(t('contromano'), .3);
    const pn = $('#fumo'); pn.classList.toggle('si', k.fumo > 0); if (k.fumo > 0) pn.style.opacity = Math.min(1, k.fumo / 1.4);

  }
  function fumata() { let h = ''; for (let i = 0; i < 9; i++) { const x = [10, 88, 30, 70, 50, 18, 80, 40, 62][i] + r(8), y = [34, 38, 56, 58, 40, 72, 74, 22, 24][i] + r(8), q = [40, 40, 30, 30, 24, 34, 34, 30, 30][i]; h += `<i style="left:${x}%;top:${y}%;width:${q}vmax;height:${q}vmax;animation-delay:${-i * .4}s"></i>`; } $('#fumo').innerHTML = h; }

  // ---------- lezione iniziale ----------
  function passoLezione(n) { lez.n = n; lez.t = 0; const c = $('#lezione'); if (n > 4) return; c.innerHTML = `<b>${n + 1}/5</b><p>${t((dito_ ? n ? 'dito' : sterzo : 'tasto') + n)}</p>`; c.classList.remove('su'); void c.offsetWidth; c.classList.add('su'); $('#zona').classList.toggle('mostra', n === 0); $('#der').classList.toggle('mostra', n === 1); $('#ogg').classList.toggle('mostra', n === 4); }
  function lezione(dt) { const k = G.io; if (G.t < 0) return; lez.t += dt; if (lez.n === 0) { if (k.st > .2) lez.dx += dt; if (k.st < -.2) lez.sx += dt; if (lez.dx > .25 && lez.sx > .25) passoLezione(1); } else if (lez.n === 2 && !k.dir && lez.t > .1 && k.turbo <= 0) passoLezione(1); }
  const segnaLezione = e => { if (!lez || !e.k?.io) return; if (lez.n === 1 && e.tipo === 'scintille') passoLezione(2); else if (lez.n === 2 && e.tipo === 'turbo') { Suoni.fai('pronto'); passoLezione(3); if (e.k.ogg) passoLezione(4); } else if (lez.n === 3 && e.tipo === 'pronto') passoLezione(4); else if (lez.n === 4 && e.tipo === 'usa') { passoLezione(5); mem.scrivi('lezione', true); grido(t('bravo')); $('#lezione').innerHTML = ''; lez.fine = 1.8; } };

  function eventi() {
    for (const e of G.eventi) { segnaLezione(e); const k = e.k, io = k && k.io, vic = k && Math.hypot(k.x - G.io.x, k.z - G.io.z) < 30;
      if (stato === 'menu') continue;
      if (e.tipo === 'conto') { grido(e.n); Suoni.fai('conto'); }
      if (e.tipo === 'via') { const sc = G.io.scatto, bene = sc > 0 && sc < 1.1; grido(t(bene && !lez ? 'partiTurbo' : 'via')); if (!lez && !bene) avviso(t((sc ? 'presto' : 'mancato') + (dito_ ? '' : 'T')), 2.6); Suoni.fai('via'); $('#gara').classList.add('via'); Suoni.suonaMusica(true); }
      if (e.tipo === 'turbo' && io) { Suoni.fai('turbo'); scossa = .35; }
      if (e.tipo === 'mossaPronta' && io) { Suoni.fai('pronto'); const n = mem.leggi('mosse', 0); avviso(n < 3 ? t('spiegaM' + k.pil.ruolo) : t('mossa' + k.pil.ruolo) + '!', n < 3 ? 3.2 : 1.2); mem.scrivi('mosse', n + 1); }
      if (e.tipo === 'preavviso' && vic) { Suoni.fai('avviso'); avviso(t('prepara' + e.m, nomeDi(k)), 1.3); }
      if (e.tipo === 'mossa') { if (vic) { Suoni.fai(e.m === 1 ? 'turbo' : e.m ? 'scambio' : 'ariete'); botto(k.x, k.y, k.z, [COLM[e.m], '#ffffff', '#ffe100'], 24, 12, .6); } if (io) { scossa = .5; grido(t('mossa' + e.m) + '!'); if (effetto('vibrazione')) navigator.vibrate?.(60); if (e.m === 2) avviso(e.preso ? t('rubato', nomeDi(e.v)) : t('soloFinto'), 1.6); } else if (e.v?.io) { Suoni.fai('avviso'); avviso(t(e.preso ? 'tiRuba' : 'finto', nomeDi(k)), 1.8); } if (e.v) botto(e.v.x, e.v.y, e.v.z, [COLM[2], '#ffffff'], 12, 8, .4); }
      if (e.tipo === 'travolto') { botto(k.x, k.y, k.z, ['#ff5a1f', '#ffe100', '#ffffff'], 20, 13, .5); if (vic) Suoni.fai('colpito'); if (io) { scossa = .9; avviso(t('tiTravolge', nomeDi(e.da))); if (effetto('vibrazione')) navigator.vibrate?.(120); } else if (e.da.io) { scossa = .5; fermo = .05; avviso(t('travolto', nomeDi(k))); } }
      if (e.tipo === 'spento' && io) { Suoni.fai('urto'); avviso(t('spento')); } if (e.tipo === 'scia' && io) avviso(t('scia'), .8);
      if (e.tipo === 'scintille' && io) Suoni.fai('scintille', e.l);
      if (e.tipo === 'pacco') { botto(e.b.x, e.b.y, e.b.z, ['#e02b2b', '#fff1d6', '#ffe100'], 14, 9, .4); if (io) Suoni.fai('pacco'); }
      if (e.tipo === 'pronto' && io) Suoni.fai('pronto'); if (e.tipo === 'usa' && vic) Suoni.fai('usa');
      if (e.tipo === 'salta' && vic) { Suoni.fai(io ? 'decollo' : 'salto'); if (io) { scossa = .5; if (effetto('vibrazione')) navigator.vibrate?.(60); const n = mem.leggi('giravolte', 0); if (n < 3 && !lez) avviso(t(dito_ ? 'giravoltaDito' : 'giravoltaTasto'), 1.5); } }
      if (e.tipo === 'cade' && vic) { Suoni.fai(io ? 'colpito' : 'salto'); if (io) { scossa = .7; grido(t('caduto')); if (effetto('vibrazione')) navigator.vibrate?.(150); } }
      if (e.tipo === 'tuffo') { botto(e.x, e.y, e.z, ['#ff7a14', '#ffd94a', '#d93410'], io ? 30 : 16, 16, .8); if (io) { camA = k.h; camY = P.suolo(k.s, k.lat); } }
      if (e.tipo === 'acrobazia' && io) { Suoni.fai('pronto'); mem.scrivi('giravolte', mem.leggi('giravolte', 0) + 1); }
      if (e.tipo === 'atterra' && e.grande) { botto(k.x, k.y - .6, k.z, e.bravo ? ['#ffe100', '#ff9a2e', '#ffffff'] : ['#e9e0ee', '#cbb9c6'], io ? 24 : 10, 11, .5); if (io) { scossa = .8; if (e.bravo) grido(t('bravo')); if (effetto('vibrazione')) navigator.vibrate?.(50); } }
      if (e.tipo === 'colpito' && (io || e.da?.io) && !lez && stato === 'gara') fermo = .07;
      if (e.tipo === 'colpito') { if (e.con === 'mochi') botto(k.x, k.y, k.z, ['#ff6fb5', '#ff9acb'], 18, 9); if (vic) Suoni.fai('colpito'); if (io) { scossa = 1; if (effetto('vibrazione')) navigator.vibrate?.(120); } else if (e.da?.io && stato === 'gara') avviso(t('colpito', nomeDi(k))); }
      if (e.tipo === 'esplode') botto(e.x, e.y, e.z, ['#ffe100', '#ff9a2e', '#ffffff'], 26, 14, .5);
      if (e.tipo === 'scoppia') { botto(k.x, k.y, k.z, ['#a8e6f5', '#ff9acb', '#fff'], 16, 8, .3); if (vic) Suoni.fai('scoppia'); }
      if (e.tipo === 'fumo' && io) { fumata(); Suoni.fai('fumo'); avviso(t('fumoDa', nomeDi(e.da))); }
      if (e.tipo === 'urto' && (io || e.altro?.io)) { const g = Math.min(1, e.forte / 9); Suoni.fai('urto'); scossa = Math.max(scossa, .3 + g * .4); if (e.fianco && g > .4) { const q = e.altro, mx = (k.x + q.x) / 2, mz = (k.z + q.z) / 2; botto(mx, k.y, mz, ['#ffffff', '#ffe100', '#ffb01f'], 8 + g * 10 | 0, 9, .34); if (stato === 'gara') fermo = .03 + g * .03; if (effetto('vibrazione')) navigator.vibrate?.(30 + g * 50 | 0); } if (e.male && e.at.io) avviso(t((e.su.pil.peso || 1) > (k.pil.peso || 1) * 1.1 ? 'pesante' : 'respinto', nomeDi(e.su)), 1.2); }
      if (e.tipo === 'buttato' && stato === 'gara') { if (e.da.io) { avviso(t(e.dove === 'ponte' ? 'buttato' : 'spintoFuori', nomeDi(k)), 1.8); Suoni.fai('pronto'); } else if (io) avviso(t('tiHa', nomeDi(e.da)), 1.8); } if (e.tipo === 'muro' && io) { Suoni.fai('muro'); scossa = .6; }
      if (e.tipo === 'salto' && io) Suoni.fai('salto'); if (e.tipo === 'atterra' && io) Suoni.fai('atterra');
      if (e.tipo === 'giro' && io && !lez) { const u = e.n === REGOLE.giri; grido(u ? t('ultimo') : t('giro', e.n)); Suoni.fai('giro'); Suoni.velocizza(u); }
      if (e.tipo === 'arrivo' && io) { stato = 'esito'; $('#avviso').classList.remove('si'); tAvv = 0; grido(k.posto === 1 ? t('vinto') : t('posto', ordine(k.posto))); Suoni.fai('arrivo'); Suoni.suonaMusica(false); com.sterzo = 0; com.derapa = false; attesa = 2.2; if (k.posto <= 3) for (let i = 0; i < 5; i++) botto(k.x + r(8), k.y + 3, k.z + r(8), ['#e02b2b', '#ffe100', '#1d84ee', '#ffffff'], 24, 14, .4); }
    } G.eventi.length = 0;
  }

  // ---------- comandi ----------
  // «dito»: il kart si sposta quanto il pollice. «pulsanti»: metà sinistra e metà destra della zona.
  const tasti = {}, zona = $('#zona'), leva = $('#leva'), PX = 15; let dito = null, base = 0, base0 = 0, dStz = 0, corsia = null, tastiera = false; // PX: pixel di dito per ogni metro di strada
  const frecce = () => { $('#sin').classList.toggle('giu', dStz < 0); $('#des').classList.toggle('giu', dStz > 0); };
  function muoviDito(x) { if (sterzo === 'pulsanti') { const b = zona.getBoundingClientRect(); dStz = x < b.left + b.width / 2 ? -1 : 1; return frecce(); }
    const lim = P.MEZZA - REGOLE.dito.bordo; corsia = base0 + (x - base) / PX; if (Math.abs(corsia) > lim) { corsia = Math.sign(corsia) * lim; base = x; base0 = corsia; } leva.style.left = x + 'px'; }
  zona.addEventListener('pointerdown', e => { if (dito != null || stato !== 'gara') return; dito = e.pointerId; try { zona.setPointerCapture(dito); } catch { } base = e.clientX; base0 = G.io.meta ?? G.io.lat; if (sterzo === 'dito') { const b = zona.getBoundingClientRect(); leva.style.top = (e.clientY - b.top) + 'px'; leva.style.opacity = 1; } muoviDito(e.clientX); });
  zona.addEventListener('pointermove', e => { if (e.pointerId === dito) muoviDito(e.clientX); });
  const molla = e => { if (e.pointerId === dito) { dito = null; dStz = 0; corsia = null; leva.style.opacity = 0; frecce(); } }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zona.addEventListener(n, molla);
  let derDito = false; const der = $('#der'); der.addEventListener('pointerdown', e => { derDito = true; der.classList.add('giu'); try { der.setPointerCapture(e.pointerId); } catch { } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) der.addEventListener(n, () => { derDito = false; der.classList.remove('giu'); });
  $('#ogg').addEventListener('pointerdown', () => com.usa = true);
  $('#mossa').addEventListener('pointerdown', () => com.mossa = true);
  addEventListener('keydown', e => { if (e.repeat) return; tasti[e.code] = true; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && stato === 'gara') e.preventDefault(); if (stato === 'gara' && ['KeyX', 'Enter', 'ArrowUp'].includes(e.code)) com.usa = true; if (stato === 'gara' && ['KeyC', 'ArrowDown'].includes(e.code)) com.mossa = true; if (e.code === 'Escape' || e.code === 'KeyP') indietro(); }); addEventListener('keyup', e => tasti[e.code] = false);
  function azzera() { dito = null; dStz = 0; corsia = null; derDito = false; leva.style.opacity = 0; frecce(); der.classList.remove('giu'); for (const k in tasti) tasti[k] = false; } addEventListener('blur', azzera);
  for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (stato === 'gara') e.preventDefault(); }, { passive: false });
  function leggi() { const t = (tasti.ArrowRight || tasti.KeyD ? 1 : 0) - (tasti.ArrowLeft || tasti.KeyA ? 1 : 0); com.sterzo = t || dStz; com.corsia = corsia; if (t && sterzo === 'dito') { com.corsia = G.io.lat + t * 2.6; tastiera = true; } else if (tastiera) { com.corsia = G.io.lat + (G.io.vl || 0) * .08; tastiera = false; } com.derapa = derDito || !!tasti.Space || !!tasti.ShiftLeft; }

  // ---------- schermate ----------
  const foglio = $('#foglio'), carta = foglio.firstElementChild; let attesa = 0;
  const bt = (a, testo, c = '') => `<button class="bt ${c}" data-a="${a}"><span>${testo}</span></button>`;
  const tris = (chi, voci, ora) => `<div class="tris" role="group" aria-label="${t(chi)}">${voci.map(v => `<button data-${chi}="${v}" aria-pressed="${v === ora}"><span>${t(chi === 'pista' ? 'pista_' + v : v)}</span></button>`).join('')}</div>`;
  // vibrazione del telefono e scossa dello schermo: stesse chiavi in tutti gli sport di Go Sports (go-vibrazione, go-scossa: 1 o 0, accese se mancano)
  const effetti = () => `<div class="tris effetti">${(navigator.vibrate ? ['vibrazione', 'scossa'] : ['scossa']).map(k => `<button role="switch" data-effetto="${k}" aria-checked="${effetto(k)}"><span>${t(k)}<i></i></span></button>`).join('')}</div>`;
  const comandi = () => `<h3>${t('sterzo')}</h3>${tris('sterzo', ['pulsanti', 'dito'], sterzo)}<p class="spiega">${t('spiega_' + sterzo)}</p>`;
  function apri(tipo, html, scuro) { foglioAperto = tipo; carta.className = 'carta ' + tipo; carta.innerHTML = html; foglio.className = scuro ? 'scuro' : ''; foglio.hidden = false; foglio.scrollTop = 0; }
  function chiudi() { foglioAperto = null; foglio.hidden = true; }
  function mostraMenu() { stato = 'menu'; lez = null; chiudi(); $('#gara').hidden = true; $('#menu').hidden = false; $('#fumo').style.opacity = 0; Suoni.suonaMusica(false); aggiorna(); nuovaGara(); }
  function salva() { for (const [k, v] of Object.entries({ pilota3: scelto, livello, comando: sterzo, muto, pista: dove })) mem.scrivi(k, v); }
  function aggiorna() { const p = PILOTI[scelto], n = LINGUA.n; document.documentElement.lang = LINGUA.id; $$('[data-t]').forEach(e => e.innerHTML = t(e.dataset.t)); $$('[data-et]').forEach(e => e.setAttribute('aria-label', t(e.dataset.et)));
    $$('#piloti button').forEach((b, i) => { b.setAttribute('aria-pressed', i === scelto); b.setAttribute('aria-label', PILOTI[i].nome[n]); }); $('#nome').innerHTML = `${p.nome[n]}<em style="--m:${COLM[p.ruolo]}" aria-label="${t('mossa')}: ${t('mossa' + p.ruolo)}">${SEGNI[p.ruolo]}${t('mossa' + p.ruolo)}</em>`; $('#detto').textContent = p.detto[n]; $('#barre').innerHTML = p.barre.map((v, i) => `<span>${t('dote' + i)}</span><i aria-label="${v}/5">${'<b></b>'.repeat(v)}${'<u></u>'.repeat(5 - v)}</i>`).join('');
    $('#piste').innerHTML = tris('pista', Object.keys(PISTE), dove); $('#livelli').innerHTML = tris('livello', ['facile', 'normale', 'difficile'], livello); $('#gara').dataset.guida = sterzo; $('#lingua').innerHTML = `<span><b class="${n ? '' : 'si'}">EN</b> / <b class="${n ? 'si' : ''}">IT</b></span>`; $$('.audio').forEach(b => b.classList.toggle('muto', muto)); salva(); }
  function parti(e, lezioneSi) { Suoni.avvia(); Suoni.zitto(muto); Suoni.velocizza(false); Suoni.suonaMusica(false); azzera(); schermoIntero(); const fai = lezioneSi === true || (e !== 'subito' && !mem.leggi('lezione', false)); lez = fai ? { n: 0, t: 0, dx: 0, sx: 0 } : null; nuovaGara(fai); chiudi(); $('#menu').hidden = true; const g = $('#gara'); g.hidden = false; g.className = lez ? 'lezione' : ''; $$('.mostra').forEach(x => x.classList.remove('mostra')); $('#lezione').innerHTML = ''; $('#fumo').style.opacity = 0; $('#avviso').classList.remove('si'); tAvv = 0; ultimoPosto = 0; ultOgg = null; com.usa = com.mossa = false; stato = 'gara'; if (lez) passoLezione(0); }
  function saltaLezione() { mem.scrivi('lezione', true); parti('subito'); }
  function pausa() { if (stato !== 'gara') return; stato = 'pausa'; Suoni.pausa(true); azzera(); mostraPausa(); }
  const mostraPausa = () => { apri('pausa', `<h2>${t('pausa')}</h2><div class="due"><div>${bt('riprendi', t('continua'), 'g')}${lez ? bt('salta', t('salta')) : bt('ripeti', t('ricomincia'))}${bt('menu', t('menu'))}</div><div>${comandi()}${effetti()}</div></div>`, true); };
  function riprendi() { stato = 'gara'; chiudi(); Suoni.pausa(false); }
  function fineLezione() { stato = 'fine'; G.io.arrivo = G.t; azzera(); $('#gara').hidden = true; apri('fatta', `<h2>${t('pronto2')}</h2><p>${t('pronto3')}</p>${bt('subito', t('corri'), 'g')}${bt('menu', t('menu'))}`); }
  function esito() { stato = 'fine'; $('#fumo').style.opacity = 0; $('#avviso').classList.remove('si'); tAvv = 0; const R = G.risultati(), k = G.io, posto = R.findIndex(x => x.k === k) + 1, ch = 'record-' + (dove === 'baia' ? '' : dove + '-') + livello, best = mem.leggi(ch, null), giro = Math.min(...k.tempi), nuovo = best == null || k.arrivo < best; if (nuovo) mem.scrivi(ch, k.arrivo);
    apri('esito', `<h2>${posto === 1 ? t('vinto') : t('posto', ordine(posto))}</h2><div class="due"><ol>${R.map((x, i) => `<li class="${x.k === k ? 'io' : ''}"><b>${i + 1}</b><img src="${FIG('faccia-' + x.k.pil.id)}" alt=""><i style="background:${x.k.pil.tinta}"></i><span>${nomeDi(x.k)}</span><span>${orologio(x.t)}</span></li>`).join('')}</ol><div><p>${t('migliore')} <b>${orologio(giro)}</b><br>${nuovo ? t('nuovoRecord') : t('record') + ' <b>' + orologio(best) + '</b>'}</p>${bt('ripeti', t('rigioca'), 'g')}${bt('menu', t('cambia'))}</div></div>`); carta.firstElementChild.insertAdjacentHTML('afterbegin', posto === 1 ? `<img src="${FIG('coppa')}" alt="">` : ''); $('#gara').hidden = true; }
  function vaiPista(id) { dove = id; P = pista(id); aggiorna(); const fai = () => { entraMondo(); MP = faiMappa(); ambiente(); nuovaGara(); };
    if (mondi[id]) return fai(); Attesa.mostra({ testo: t('pista_' + id), quota: .4, ritardo: 1 }); setTimeout(() => { fai(); disegna(.016); Attesa.togli(); }, 60); } // la prima volta la pista va costruita: intanto si vede la schermata
  function ambiente() { const v = dove === 'vulcano'; petali.su.value = v ? 1.7 : -1.5; petali.tinta.value.set(...(v ? [1, .62, .2] : [1, .7, .8])); } ambiente();
  const azioni = { riprendi, ripeti: () => parti('subito'), subito: () => parti('subito'), salta: saltaLezione, menu: mostraMenu, chiudi };
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.a && azioni[d.a]) { Suoni.pausa(false); azioni[d.a](); } else if (d.sterzo) { sterzo = d.sterzo; G.sterzo = sterzo; G.io.meta = null; $$('[data-sterzo]').forEach(x => x.setAttribute('aria-pressed', x.dataset.sterzo === sterzo)); $$('.spiega').forEach(x => x.innerHTML = t('spiega_' + sterzo)); $('#gara').dataset.guida = sterzo; salva(); } else if (d.effetto) { const s = effetto(d.effetto) ? '0' : '1'; try { localStorage.setItem('go-' + d.effetto, s); } catch { spenti[d.effetto] = s; } b.setAttribute('aria-checked', s === '1'); if (s === '1' && d.effetto === 'vibrazione') navigator.vibrate?.(60); } else if (d.pista) { if (d.pista !== dove) vaiPista(d.pista); } else if (d.livello) { livello = d.livello; aggiorna(); nuovaGara(); }
    else if (d.pil) { scelto = +d.pil; sedutoPronto(PILOTI[scelto].id); tex(PILOTI[scelto].id + '-f', 'pilota'); aggiorna(); nuovaGara(); } else if (b.classList.contains('audio')) { muto = !muto; Suoni.zitto(muto); $$('.audio').forEach(x => x.classList.toggle('muto', muto)); salva(); } });
  $('#piloti').innerHTML = [0, 1, 2].map(r => `<b data-t="ruolo${r}"></b>` + PILOTI.map((p, i) => p.ruolo !== r ? '' : `<button data-pil="${i}" style="--c:${p.tinta}"><img src="${FIG('faccia-' + p.id)}" alt=""></button>`).join('')).join('');
  // prima schermata: la copertina. Dopo «Gioca» si scarica dalla memoria e non torna più
  $('#entra').onclick = () => { $('#menu').classList.remove('prima'); $('#cop').remove(); };
  $('#corri').onclick = () => parti(); $('#pausa').onclick = pausa; $('#impara').onclick = () => parti('', true); $('#lingua').onclick = () => { LINGUA.cambia(); aggiorna(); }; $('#saltalez').onclick = saltaLezione;
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
  if (/\/go-sports\//.test(location.pathname)) $('#altri').hidden = false;

  // ---------- tasto Indietro: gara, pausa, menu del kart, menu degli sport ----------
  function indietro() { if (stato === 'gara') lez ? mostraMenu() : pausa(); else if (stato !== 'menu') { Suoni.pausa(false); mostraMenu(); } }
  const servono = () => stato === 'gara' && !lez ? 2 : stato !== 'menu' || foglioAperto ? 1 : 0, segno = () => { try { return history.state?.kart || 0; } catch { return 0; } };
  let voci = segno(), torno = false;
  function allinea() { if (torno) return; const n = servono(); try { if (n > voci) while (voci < n) history.pushState({ kart: ++voci }, ''); else if (n < voci) { torno = true; setTimeout(() => torno = false, 1000); history.go(n - voci); voci = n; } } catch { } }
  addEventListener('popstate', () => { const n = segno(), mio = torno && n === voci; torno = false; if (mio) return; const prima = voci; voci = n; if (n < prima) indietro(); allinea(); });
  setInterval(allinea, 250);
  function schermoIntero() { if (!dito_ || document.fullscreenElement || ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode:${m})`).matches)) return; try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => { }); } catch { } }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) pausa(); });

  // ---------- ciclo ----------
  let ult = 0, somma = 0, conta = 0;
  function passo(dt) { // un fotogramma di gioco, senza disegno
    if (fermo > 0) { fermo -= dt; return; } // pausa al colpo
    T += dt; matBolla.uniforms.t.value = T;
    if (stato === 'gara' || stato === 'esito' || stato === 'fine') { if (stato === 'gara') leggi(); const n = Math.max(1, Math.ceil(dt * 60 - .15)); for (let i = 0; i < n; i++) { G.avanza(dt / n, com); com.usa = com.mossa = false; } eventi(); }
    if (stato === 'esito' && (attesa -= dt) <= 0) esito();
    if (lez) lezione(dt);
    if (lez?.fine && (lez.fine -= dt) <= 0) { lez = null; fineLezione(); }
  }
  function disegna(dt) { mondo.anim.forEach(f => f(T)); telecamera(dt); disegnaKart(dt); disegnaOggetti(); muoviPunti(dt); mondo.segui(G.io, cam.position); punti.material.uniforms.h.value = H * renderer.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360)); petali.t.value = T; petali.h.value = punti.material.uniforms.h.value; petali.o.value.copy(cam.position); if (mondo.altezza) mondo.altezza.value = petali.h.value; if (stato === 'gara' || stato === 'esito') pannelli(dt); specchio(); if (stato === 'gara') tiro(); renderer.render(scena, cam); incolla(); }
  function ciclo(t) { requestAnimationFrame(ciclo); const vero = (t - ult) / 1000; ult = t; if (manuale || vero <= 0) return; const dt = Math.min(.05, vero);
    if (stato === 'pausa') return; passo(dt); disegna(dt); Suoni.musica(); Suoni.motore(G.io.v, G.io.turbo > 0, G.io.dir && !G.io.aria, stato === 'gara');
    if (vero < .2) { somma += vero; if (++conta >= 80) { if (somma / conta > .0235 && qual < 4) { qual++; if (qual === 4) { renderer.shadowMap.enabled = false; mondo.sole.castShadow = false; scena.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } else misura(); } somma = conta = 0; } } }
  let manuale = false;
  window.prova = { scena, renderer, cam, get mondo() { return mondo; }, vaiPista, get G() { return G; }, get stato() { return stato; }, get info() { return { ...renderer.info.render, qual, specchio: contoS, com: { ...com } }; }, manuale(v) { manuale = v; }, passo, disegna, parti, com, pilota(v) { this.auto = v; }, evento(e) { G.eventi.push(e); eventi(); }, scossa: () => scVista };
  window.kartProva = { get stato() { return stato; } };
  // mentre si guarda il menu arrivano le figure da gara: prima chi guidi tu, poi gli altri uno alla volta
  sedutoPronto(PILOTI[scelto].id); PILOTI.forEach((p, i) => setTimeout(() => { sedutoPronto(p.id); tex(p.id + '-f', 'pilota'); }, 1500 + i * 350)); // la vista davanti serve allo specchietto
  mostraMenu(); disegna(.016);
  // la schermata di caricamento se ne va quando c'è la copertina, o dopo 4 secondi
  new Promise(r => { const c = $('#cop'); c.onload = r; setTimeout(r, 4000); c.src = FIG('copertina'); }).then(() => Attesa.togli()); requestAnimationFrame(t => { ult = t; requestAnimationFrame(ciclo); });
}
