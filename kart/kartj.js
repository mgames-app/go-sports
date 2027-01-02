// VICINO: chi passa accanto alla telecamera si dissolve a puntini fra 4,2 e 2,2 metri, così non copre la vista e non compare di colpo.
const DISSOLVI = 'if(vZ<4.2&&vZ<2.2+2.*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;';
const SJ = 1.95 * 1.2 / 340 * 82, RJ = [["ruotaD", 1.40, .60, 1.35], ["ruotaD", -1.40, .60, 1.35], ["ruotaP", 1.42, .76, -.95], ["ruotaP", -1.42, .76, -.95]], VOLJ = [0, 1.95, .62];
function plasticaJ(ruota) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vN,vV;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvO=position;vN=transformedNormal;vV=-mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vN,vV;').replace('#include <color_fragment>', `{float vZ=vV.z;${DISSOLVI}}diffuseColor.rgb*=vColor*vColor;
${ruota ? `float ra=length(vO.yz),gi=atan(vO.z,vO.y)*1.59155,g=step(R*.8,ra)*smoothstep(R*.84,R*.9,ra),lato=vO.x>-R*.1?.5:0.,f=abs(fract(gi+lato)-.5),w=max(fwidth(gi)*1.,.02);w=min(w,.1);float buio=max(smoothstep(.37-w,.37+w,f),smoothstep(R*.07,R*.045,abs(vO.x+R*.1)));diffuseColor.rgb*=mix(1.,mix(1.12,.58,buio),g);` : ''}`)
      .replace('#include <fog_fragment>', `vec3 nn=normalize(vN),vv=normalize(vV);float su=dot(nn,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),orlo=pow(1.-abs(dot(nn,vv)),3.);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*(.98+.3*su),.62);gl_FragColor.rgb+=diffuseColor.rgb*orlo*.3+vec3(.05,.045,.05)*pow(max(0.,dot(nn,normalize(vv+(viewMatrix*vec4(0.,1.6,0.,0.)).xyz))),14.);\n#include <fog_fragment>`);
    if (ruota) s.fragmentShader = s.fragmentShader.replace(/\bR\*/g, ruota.toFixed(4) + '*'); };
  m.customProgramCacheKey = () => 'plj' + ruota; return m; }
const MJ = {}, plastJ = r => MJ[r] ||= plasticaJ(r), formeJ = {}, pezziJ = liv => formeJ[liv] ||= geometrie(KART3D2[liv]).map(q => { const a = q.G.attributes.position.array; for (let i = 0; i < a.length; i++) a[i] *= SJ / SCALA; return q; });
function creaKartJ(tinta, liv = 0, bordo = '#fff0dd') {
  const T = { tinta1: linC(tinta), tinta2: linC(bordo), cerchio: linC('#ffc91c') }, g = new THREE.Group(), corpo = new THREE.Group(), Q = pezziJ(liv), ruote = []; g.add(corpo);
  const lum = (c, e) => materia({ color: linC(c), emissive: linC(c), emissiveIntensity: e }), prendi = n => unisci(Q.filter(q => q.g === n && q.m !== 'luce' && q.m !== 'stop').map(q => ({ G: q.G, t: T[q.m] })));
  corpo.add(new THREE.Mesh(prendi('corpo'), plastJ(0))); for (const [n, c, e] of [['luce', '#30b4e0', .3], ['stop', '#f5201c', .4]]) corpo.add(new THREE.Mesh(unisci(Q.filter(q => q.m === n).map(q => ({ G: q.G }))), lum(c, e)));
  const volante = new THREE.Mesh(prendi('volante'), plastJ(0)), sedile = new THREE.Mesh(prendi('sedile'), plastJ(0)); volante.position.set(...VOLJ.map(v => v * SJ)); corpo.add(volante, sedile);
  const F = { ruotaD: prendi('ruotaD'), ruotaP: prendi('ruotaP') }; for (const [n, x, y, z] of RJ) { const perno = new THREE.Group(), r = new THREE.Mesh(F[n], plastJ(y * SJ)); perno.position.set(x * SJ, y * SJ, z * SJ); perno.add(r); g.add(perno); ruote.push({ perno, r, d: n === 'ruotaD' }); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return { g, corpo, volante, sedile, ruote };
}
// PILOTA SEDUTO: pilota, coda, sedile e volante dai 6 angoli, appoggiati al sedile del kart in 3D
const SEDE = [0, 1.45, -.3];
function creaSeduto(id) { const q = creaAngoli(id), k = SJ / 82; const p = new THREE.Group(); p.add(q.g);
  return { g: p, mostra(gradi, o) { q.mostra(gradi, o); const r = q.ora() / 57.2958, c = Math.abs(r), X = SEDE[2] * Math.sin(c) * 82, Y = (SEDE[1] * .966 + SEDE[2] * Math.cos(c) * .2588) * 82; q.g.position.set(X * k * Math.sign(r), -Y * k, 0); } }; }
