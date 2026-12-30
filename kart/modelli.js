// MODELLI: rimonta gli oggetti della pista (dati in modelli-mondo.js), materiali e colori. Misure del modello x SCALA = metri.
const SCALA = .48, linC = c => new THREE.Color(c).convertSRGBToLinear();
const dati64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
// colori dei vertici salvati "a radice": lo shader li riporta lineari e aggiunge un filo di luce sul bordo
function materia({ orlo = .32, ...o } = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNo,vVi;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvNo=transformedNormal;vVi=-mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNo,vVi;').replace('#include <color_fragment>', '#ifdef USE_COLOR\ndiffuseColor.rgb*=vColor*vColor;\n#endif')
      .replace('#include <fog_fragment>', `float orlo=pow(1.-abs(dot(normalize(vNo),normalize(vVi))),3.);gl_FragColor.rgb+=diffuseColor.rgb*orlo*${orlo.toFixed(2)};\n#include <fog_fragment>`); };
  m.customProgramCacheKey = () => 'm' + orlo; return m;
}
const matFisso = materia();
function geometrie(J) { return J.map(q => { const g = new THREE.BufferGeometry(), p = Float32Array.from(new Int16Array(dati64(q.p)), v => v / 6000 * SCALA); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(new Int8Array(dati64(q.n)), v => v / 127), 3)); g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(new Uint8Array(dati64(q.c)), v => v / 255), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(dati64(q.i)), 1)); return { g: q.g, m: q.m, G: g }; }); }
function unisci(L) { // [{G, tinta lineare o null, dx, dy, dz}] -> una forma sola, con le tinte già dentro
  let nv = 0, ni = 0; for (const q of L) { nv += q.G.attributes.position.count; ni += q.G.index.count; }
  const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), c = new Float32Array(nv * 3), ix = new Uint32Array(ni); let a = 0, b = 0;
  for (const { G, t, d = [0, 0, 0] } of L) { const P = G.attributes.position.array, C = G.attributes.color.array, k = P.length / 3, r = t ? [t.r, t.g, t.b].map(Math.sqrt) : [1, 1, 1]; n.set(G.attributes.normal.array, a * 3); for (let i = 0; i < P.length; i++) { p[a * 3 + i] = P[i] + d[i % 3]; c[a * 3 + i] = C[i] * r[i % 3]; } const I = G.index.array; for (let i = 0; i < I.length; i++) ix[b + i] = I[i] + a; a += k; b += I.length; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g; }
