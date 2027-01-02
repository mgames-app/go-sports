const LARGA = 1.95, CG = 22, RG = 26, texturaDi = {}, forme = {};
const tex = (f, che = 'kart') => texturaDi[che + f] ||= (() => { const t = trama(`${che}-${f}`); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; })();
function materiaFigura(id, v, pilota) {
  const m = new THREE.MeshBasicMaterial({ map: tex(id + '-' + v, pilota ? 'pilota' : 'kart'), side: 2, alphaTest: .35 }), U = { t: { value: 0 }, vento: { value: 0 }, piega: { value: 0 }, giro: { value: 0 }, luce: { value: 1 } }; m.alphaToCoverage = true;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 luogo;varying vec2 vL;varying float vZ;uniform float t,vento,piega;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvZ=-mvPosition.z;vec4 zz=projectionMatrix*(mvPosition+vec4(0.,0.,.62,0.));gl_Position.z=zz.z/zz.w*gl_Position.w;')
      // busto e testa si piegano in curva; fasce, code e capelli (in alto e lontano dal centro) sventolano
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=luogo;float su=max(0.,luogo.y-.42);transformed.x-=piega*su*su*.55;float fuori=smoothstep(.13,.5,abs(luogo.x+.02))*smoothstep(.55,.72,luogo.y);transformed.y+=sin(t*11.+luogo.x*13.)*.085*fuori*vento;transformed.x+=sin(t*8.+luogo.y*7.)*.03*fuori*vento;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;varying float vZ;uniform float giro,luce;').replace('#include <map_fragment>', DISSOLVI + '\n#include <map_fragment>')
      .replace('#include <fog_fragment>', (v === 'd' && !pilota ? `{ // gomme: tacche che scorrono verso l'alto, così si vede che girano
        float g=smoothstep(.245,.265,abs(vL.x))*(1.-smoothstep(.45,.47,abs(vL.x)))*(1.-smoothstep(.36,.42,vL.y)),a=asin(clamp((vL.y-.19)/.2,-1.,1.)),b=abs(fract((a-giro)*1.4324+step(.357,abs(vL.x))*.5)-.5);gl_FragColor.rgb*=1.-g*.62*smoothstep(.27,.33,b)*(.35+.65*cos(a));gl_FragColor.rgb+=g*.05*(1.-smoothstep(.2,.28,b))*cos(a);}` : '') + '\ngl_FragColor.rgb*=luce;\n#include <fog_fragment>'); };
  m.customProgramCacheKey = () => 'fig' + v + !!pilota; m.userData.U = U; return m; }
const texOmbra = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const x = c.getContext('2d'); x.filter = 'blur(6px)'; x.fillStyle = '#1a1030'; x.fillRect(11, 14, 42, 68); return new THREE.CanvasTexture(c); })();
const matOmbra = new THREE.MeshBasicMaterial({ map: texOmbra, transparent: true, depthWrite: false, opacity: .62, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const matBolla = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v;uniform float t;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.);vec3 c=.6+.4*cos(6.28*(f*1.2+n.y*.3+t*.2+vec3(0.,.33,.67)));gl_FragColor=vec4(c,f*.75+.07);}' });
// sperone dell'ariete: due archi di luce rossa davanti al muso
const gSperone = (() => { const p = [], c = [], arco = (r, y0, y1, z0) => { const N = 14; for (let i = 0; i < N; i++) { const a = -1.25 + 2.5 * i / N, b = -1.25 + 2.5 * (i + 1) / N, P = (t, y, k) => [Math.sin(t) * r * k, y, z0 + Math.cos(t) * r * 1.35 * k]; for (const [t, y, k, o] of [[a, y0, 1, 1], [b, y0, 1, 1], [b, y1, .72, 0], [a, y0, 1, 1], [b, y1, .72, 0], [a, y1, .72, 0]]) { p.push(...P(t, y, k)); c.push(o); } } }; arco(1.65, .15, 1.7, .35); arco(1.85, .1, .75, .45); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('o', new THREE.Float32BufferAttribute(c, 1)); return g; })();
const matSperone = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, vertexShader: 'attribute float o;varying float w;void main(){w=o;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float w;void main(){gl_FragColor=vec4(mix(vec3(1.,.25,.05),vec3(1.,.85,.25),w*w),.25+.6*w);}' });
const gBolla = new THREE.SphereGeometry(1, 24, 18), gOmbra = new THREE.PlaneGeometry(2.7, 3.1).rotateX(-Math.PI / 2);
// solo il pilota, da mettere sul kart in 3D: stessa materia, ma si appoggia al sedile
function formaPilota(id) { return forme[id] ||= (() => { const F = PILOTA[id].f, k = LARGA * 1.2 / F.larg, z = new Uint8Array(dati64(F.z)), p = [], u = [], c = [], ix = [];
  for (let j = 0; j <= RG; j++) for (let i = 0; i <= CG; i++) { const X = Math.round(i / CG * (F.w - 1)), Y = Math.round(j / RG * (F.h - 1)), x = X - F.cx, y = F.sedile - Y; p.push(-x * k, y * k, z[j * (CG + 1) + i] / 200 * LARGA * .4); u.push(X / F.w, 1 - Y / F.h); c.push(x / F.larg, .5 + y / F.larg); }
  for (let j = 0; j < RG; j++) for (let i = 0; i < CG; i++) { const a = j * (CG + 1) + i, d = a + CG + 1; ix.push(a, d, a + 1, a + 1, d, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('luogo', new THREE.Float32BufferAttribute(c, 2)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .5, 0), 2.4); return g; })(); }
const ASSE_VOL = new THREE.Vector3(0, .62, -.78).normalize();
const MAX_F = .35, CAMBIO = 1.4; // quanto può girare il rilievo (radianti) e da quale angolo si passa alla vista davanti
function creaKart(p) {
  const g = new THREE.Group(), ombra = new THREE.Mesh(gOmbra, matOmbra), bolla = new THREE.Mesh(gBolla, matBolla); ombra.renderOrder = 1; bolla.position.y = 1.15; bolla.scale.setScalar(1.75); bolla.visible = false; g.add(ombra, bolla);
  // verso: dove guarda il kart; vista: direzione dalla telecamera al kart; alza: inclinazione della telecamera. Il kart è in 3D (fine per chi guida, leggero per gli altri), il pilota è la sua immagine: da dietro a sei angoli, davanti una
  const fatti = [], pos = new THREE.Vector3(); let sed = null, f3 = null;
  const fai = liv => { if (!sed) { sed = creaSeduto(p.id); f3 = new THREE.Mesh(formaPilota(p.id), materiaFigura(p.id, 'f', true)); sed.g.scale.setScalar(.95); g.add(sed.g, f3); } const k = creaKartJ(p.tinta, liv, p.bordo); k.g.scale.setScalar(.95); g.add(k.g); return k; };
  return { vicino: false, g, bolla, ombra, p, giro: 0, stringe: 1, chiave: null,
    mostra({ ordine = 2, verso, vista, pendenza, rollio, salto, alza, t, vento, dt, visibile, sterza = 0 }) {
      const liv = this.vicino ? 0 : 1, M = fatti[liv] ||= fai(liv), ro = rollio * 1.6; fatti.forEach((k, i) => k.g.visible = visibile && i === liv); ombra.visible = false; // l'ombra vera la fa il kart in 3D
      let a = (verso - vista) % (Math.PI * 2); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; const f = Math.abs(a) > CAMBIO, sp = a > 0 ? -1 : 1;
      sed.g.visible = visibile && !f && sedutoPronto(p.id); f3.visible = visibile && f && !!f3.material.map.image; M.volante.visible = f ? !f3.visible : !sed.g.visible; M.sedile.visible = f || !sed.g.visible;
      M.g.rotation.set(pendenza, verso, 0, 'YXZ'); M.corpo.rotation.z = ro; M.corpo.position.y = salto; for (const q of M.ruote) { q.r.rotation.x = this.giro * (q.d ? 1.15 : 1); if (q.d) q.perno.rotation.y = -sterza; } M.volante.quaternion.setFromAxisAngle(ASSE_VOL, -sterza * 2.2);
      const chiave = 'u' + f + (f ? sp : ''); if (chiave !== this.chiave) { if (this.chiave && dt) this.stringe = .25; this.chiave = chiave; } this.stringe += (1 - this.stringe) * Math.min(1, dt * 16); // cambiando vista la figura si stringe per un attimo, come una carta che gira
      pos.set(-Math.sin(ro) * SEDE[1] * SJ, SEDE[1] * SJ * Math.cos(ro) + salto, SEDE[2] * SJ).multiplyScalar(.95).applyEuler(M.g.rotation);
      if (!f) { sed.g.position.copy(pos); sed.g.rotation.set(alza, vista, ro, 'YXZ'); sed.g.scale.x = this.stringe * .95; sed.mostra(-a * 57.2958, { t, vento, piega: 0, giro: 0, dt: dt || 0, ordine }); }
      else { f3.renderOrder = ordine; f3.position.copy(pos); f3.rotation.set(0, vista + Math.max(-MAX_F, Math.min(MAX_F, (a - Math.sign(a) * 2.53) * .5)), ro, 'YXZ'); f3.scale.set(sp * this.stringe * .95, .95, 1); const U = f3.material.userData.U; U.t.value = t; U.vento.value = vento; } } };
}
