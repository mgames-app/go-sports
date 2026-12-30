// FIGURE: piloti e kart sono le immagini di Marco. Ogni immagine sta su una forma con un leggero rilievo: quando il kart gira,
// testa, schiena e ruote si spostano una rispetto all'altra. Due viste: d = da dietro, f = tre quarti davanti (muso a destra).
const LARGA = 1.95, CG = 22, RG = 26, texturaDi = {}, forme = {};
const tex = (f, che = 'kart') => texturaDi[che + f] ||= (() => { const t = trama(`${che}-${f}`); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; })();
// le tre misure dei personaggi: cresce o cala solo il corpo sopra le mani, sedile e kart restano uguali. x dal centro, u sopra le mani, in pixel dell'immagine; R = zona di passaggio
const misuraPilota = (id, x, u, T = MISURE.kart, R = 40) => { const m = (T[id] ?? 1) - 1; return u <= 0 ? [x, u] : [x * (1 + m * Math.min(1, u / R)), u < R ? u + m * u * u / (2 * R) : u + m * (u - R / 2)]; };
function formaFigura(id, v) { return forme[id + v] ||= (() => {
  const F = FIGURE[id][v], D = FIGURE[id].d, k = v === 'd' ? LARGA / F.larg : LARGA / D.larg * (D.basso / F.basso), z = new Uint8Array(dati64(F.z)), p = [], u = [], c = [], ix = [], cx = v === 'd' ? F.x0 + F.larg / 2 : F.w / 2;
  for (let j = 0; j <= RG; j++) for (let i = 0; i <= CG; i++) { const X = Math.round(i / CG * (F.w - 1)), Y = Math.round(j / RG * (F.h - 1)); const h = F.larg * .441, [mx, mu] = v === 'd' ? misuraPilota(id, X - cx, F.basso - Y - h) : [X - cx, F.basso - Y - h]; p.push(-mx * k, (mu + h) * k, (z[j * (CG + 1) + i] / 200 - .2) * LARGA * .62); u.push(X / F.w, 1 - Y / F.h); c.push((X - cx) / F.larg, (F.basso - Y) / F.larg); }
  for (let j = 0; j < RG; j++) for (let i = 0; i < CG; i++) { const a = j * (CG + 1) + i, b = a + 1, d = a + CG + 1; ix.push(a, d, b, b, d, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('luogo', new THREE.Float32BufferAttribute(c, 2)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.2, 0), 2.6); return g; })(); }
function materiaFigura(id, v, pilota) {
  const m = new THREE.MeshBasicMaterial({ map: tex(id + '-' + v, pilota ? 'pilota' : 'kart'), side: 2, alphaTest: .35 }), U = { t: { value: 0 }, vento: { value: 0 }, piega: { value: 0 }, giro: { value: 0 }, luce: { value: 1 } }; m.alphaToCoverage = true;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 luogo;varying vec2 vL;uniform float t,vento,piega;')
      // busto e testa si piegano in curva; fasce, code e capelli (in alto e lontano dal centro) sventolano
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=luogo;float su=max(0.,luogo.y-.42);transformed.x-=piega*su*su*.55;float fuori=smoothstep(.13,.5,abs(luogo.x+.02))*smoothstep(.55,.72,luogo.y);transformed.y+=sin(t*11.+luogo.x*13.)*.085*fuori*vento;transformed.x+=sin(t*8.+luogo.y*7.)*.03*fuori*vento;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;uniform float giro,luce;')
      .replace('#include <fog_fragment>', (v === 'd' && !pilota ? `{ // gomme: tacche che scorrono verso l'alto, così si vede che girano
        float g=smoothstep(.245,.265,abs(vL.x))*(1.-smoothstep(.45,.47,abs(vL.x)))*(1.-smoothstep(.36,.42,vL.y)),a=asin(clamp((vL.y-.19)/.2,-1.,1.)),b=abs(fract((a-giro)*1.4324+step(.357,abs(vL.x))*.5)-.5);gl_FragColor.rgb*=1.-g*.62*smoothstep(.27,.33,b)*(.35+.65*cos(a));gl_FragColor.rgb+=g*.05*(1.-smoothstep(.2,.28,b))*cos(a);}` : '') + '\ngl_FragColor.rgb*=luce;\n#include <fog_fragment>'); };
  m.customProgramCacheKey = () => 'fig' + v + !!pilota; m.userData.U = U; return m; }
const texOmbra = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const x = c.getContext('2d'); x.filter = 'blur(6px)'; x.fillStyle = '#1a1030'; x.fillRect(11, 14, 42, 68); return new THREE.CanvasTexture(c); })();
const matOmbra = new THREE.MeshBasicMaterial({ map: texOmbra, transparent: true, depthWrite: false, opacity: .62, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const matBolla = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v;uniform float t;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.);vec3 c=.6+.4*cos(6.28*(f*1.2+n.y*.3+t*.2+vec3(0.,.33,.67)));gl_FragColor=vec4(c,f*.75+.07);}' });
const gBolla = new THREE.SphereGeometry(1, 24, 18), gOmbra = new THREE.PlaneGeometry(2.7, 3.1).rotateX(-Math.PI / 2);
// solo il pilota, da mettere sul kart in 3D: stessa materia, ma si appoggia al sedile
function formaPilota(id, v) { return forme['p' + id + v] ||= (() => { const F = PILOTA[id][v], k = LARGA / FIGURE[id].d.larg * (v === 'f' ? 1.04 : 1), z = new Uint8Array(dati64(F.z)), p = [], u = [], c = [], ix = [];
  for (let j = 0; j <= RG; j++) for (let i = 0; i <= CG; i++) { const X = Math.round(i / CG * (F.w - 1)), Y = Math.round(j / RG * (F.h - 1)); const [mx, mu] = misuraPilota(id, X - F.cx, F.sedile - Y, MISURE.kartF); p.push(-mx * k, mu * k, z[j * (CG + 1) + i] / 200 * LARGA * .55); u.push(X / F.w, 1 - Y / F.h); c.push((X - F.cx) / FIGURE[id].d.larg, .56 + (F.sedile - Y) / FIGURE[id].d.larg); }
  for (let j = 0; j < RG; j++) for (let i = 0; i < CG; i++) { const a = j * (CG + 1) + i, d = a + CG + 1; ix.push(a, d, a + 1, a + 1, d, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('luogo', new THREE.Float32BufferAttribute(c, 2)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .5, 0), 2.4); return g; })(); }
const ASSE_VOL = new THREE.Vector3(0, .62, -.78).normalize();
const MAX_D = .5, MAX_F = .35, CAMBIO = 1.4; // quanto può girare il rilievo (radianti) e da quale angolo si passa alla vista davanti
function creaKart(p) {
  const g = new THREE.Group(), perno = new THREE.Group(), viste = {}, ombra = new THREE.Mesh(gOmbra, matOmbra), bolla = new THREE.Mesh(gBolla, matBolla); ombra.renderOrder = 1; bolla.position.y = 1.15; bolla.scale.setScalar(1.75); bolla.visible = false; g.add(perno, ombra, bolla);
  for (const q of ['d', 'f']) { const m = viste[q] = new THREE.Mesh(formaFigura(p.id, q), materiaFigura(p.id, q)); m.visible = false; perno.add(m); }
  // giraVerso: dove guarda il kart; vista: direzione dalla telecamera al kart; alza: inclinazione della telecamera
  let uni = null; const faiUni = liv => { const k = creaKartJ(COLORI_J[p.id] || p.tinta, liv), sed = creaSeduto(p.id), f = new THREE.Mesh(formaPilota(p.id, 'f'), materiaFigura(p.id, 'f', true)); g.add(k.g, sed.g, f); k.g.scale.setScalar(.95); sed.g.scale.setScalar(.95); f.scale.setScalar(.95); return { ...k, sed, f }; }, pos = new THREE.Vector3();
  return { sui3D: false, vicino: false, g, bolla, ombra, perno, p, giro: 0, stringe: 1,
    mostra({ ordine = 2, verso, vista, pendenza, rollio, salto, alza, t, vento, piega, dt, visibile, sterza = 0 }) {
      if (uni) uni.g.visible = uni.sed.g.visible = uni.f.visible = false;
      if (this.sui3D) { uni ||= faiUni(this.vicino ? 0 : 1); ombra.visible = perno.visible = false; const M = uni, ro = rollio * 1.6; let a = (verso - vista) % (Math.PI * 2); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; const f = Math.abs(a) > CAMBIO, sp = a > 0 ? -1 : 1;
        M.g.visible = visibile; M.sed.g.visible = visibile && !f; M.f.visible = visibile && f; M.volante.visible = M.sedile.visible = f; M.g.rotation.set(pendenza, verso, 0, 'YXZ'); M.corpo.rotation.z = ro; M.corpo.position.y = salto; for (const q of M.ruote) { q.r.rotation.x = this.giro * (q.d ? 1.15 : 1); if (q.d) q.perno.rotation.y = -sterza; } M.volante.quaternion.setFromAxisAngle(ASSE_VOL, -sterza * 2.2);
        const chiave = 'u' + f + (f ? sp : ''); if (chiave !== this.chiave) { if (this.chiave && dt) this.stringe = .25; this.chiave = chiave; } this.stringe += (1 - this.stringe) * Math.min(1, dt * 16);
        if (!f) { pos.set(-Math.sin(ro) * SEDE[1] * SJ, SEDE[1] * SJ * Math.cos(ro) + salto, SEDE[2] * SJ).multiplyScalar(.95).applyEuler(M.g.rotation); M.sed.g.position.copy(pos); M.sed.g.rotation.set(alza, vista, ro, 'YXZ'); M.sed.g.scale.x = this.stringe * .95; M.sed.mostra(-a * 57.2958, { t, vento, piega: 0, giro: 0, dt: dt || 0, ordine }); }
        else { M.f.renderOrder = ordine; pos.set(-Math.sin(ro) * .8, .74 + salto, .06).applyEuler(M.g.rotation); M.f.position.copy(pos); M.f.rotation.set(0, vista + Math.max(-MAX_F, Math.min(MAX_F, (a - Math.sign(a) * 2.4) * .5)), ro, 'YXZ'); M.f.scale.set(sp * this.stringe * .95, .95, 1); const U = M.f.material.userData.U; U.t.value = t; U.vento.value = vento; } return; }
      perno.visible = true; ombra.position.set(0, 0, 0);
      let a = (verso - vista) % (Math.PI * 2); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; const f = Math.abs(a) > CAMBIO, q = f ? 'f' : 'd', m = viste[q]; viste.d.visible = visibile && !f; viste.f.visible = visibile && f; ombra.visible = visibile;
      let r, sp = 1; if (f) { sp = a > 0 ? -1 : 1; r = Math.max(-MAX_F, Math.min(MAX_F, (a - Math.sign(a) * 2.4) * .5)); } else r = Math.max(-MAX_D, Math.min(MAX_D, a * .85));
      // cambiando vista la figura si stringe per un attimo, come una carta che gira
      const chiave = q + sp; if (chiave !== this.chiave) { if (this.chiave && dt) this.stringe = .25; this.chiave = chiave; } this.stringe += (1 - this.stringe) * Math.min(1, dt * 16);
      m.scale.set(sp * this.stringe, 1, 1); perno.rotation.set(-alza * .55 + (f ? 0 : pendenza * .4), vista + r, rollio, 'YXZ'); perno.position.set(-Math.sin(vista) * .95, salto, -Math.cos(vista) * .95);
      ombra.rotation.set(pendenza, verso, 0, 'YXZ'); const U = m.material.userData.U; U.t.value = t; U.vento.value = vento; U.piega.value = piega * (f ? -sp * .5 : 1); U.giro.value = this.giro; } };
}
