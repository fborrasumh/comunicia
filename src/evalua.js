/* ── segunda conversación, competencias y calidad ── */
const _hay = (texto, ks) => { const h = _pad(texto); return ks.some(k => _busca(h, k) >= 0); };
/* conductas imprescindibles del caso que faltan */
const criticosDe = (caso, hechas) => caso.crit.filter(id => !hechas.includes(id));
const TOPE_CRITICO = 0.4;
/* ¿qué pasó entre la primera y la segunda conversación? reg = registro de la primera en S.consultas */
function evolucion(casoId, reg) {
  const v = VISITA2[casoId]; if (!v || !reg) return null;
  const faltan = v.claves.filter(id => !(reg.hechas || []).includes(id)), cerrado = v.claves.includes('preocup') && !faltan.includes('preocup') && !reg.abierto;
  return {tipo: !faltan.length && !cerrado ? 'bien' : 'mal', faltan, cerrado};
}
/* la persona tal como llega a esta conversación (la segunda sobrescribe parte del guion) */
function vistaCaso(casoId, visita = 1, tipo = 'bien') {
  const c = CASO_(casoId); if (visita !== 2 || !VISITA2[casoId]) return c;
  const o = VISITA2[casoId][tipo], r = {};
  for (const lg of Object.keys(c.r)) r[lg] = {...c.r[lg], ...(o.r[lg] || {})};
  return {...c, entrada: o.entrada, r, docente: o.docente, visita: 2, evol: tipo, ini: tipo === 'bien' ? 60 : 35, crit: [], k: {...c.k, ...(VISITA2[casoId].k || {})}};
}
/* competencias (lista de verificación tipo ECOE, calculada por el código; NO es una nota) */
const COMPETENCIAS = [
  {id: 'v', es: 'Vínculo: acogida, empatía y respeto', en: 'Rapport: welcome, empathy and respect', pt: 'Vínculo: acolhimento, empatia e respeito'},
  {id: 'e', es: 'Exploración: preguntar antes de informar', en: 'Exploration: ask before informing', pt: 'Exploração: perguntar antes de informar'},
  {id: 'i', es: 'Información: clara y suficiente', en: 'Information: clear and sufficient', pt: 'Informação: clara e suficiente'},
  {id: 'a', es: 'Acuerdo y cierre', en: 'Agreement and closing', pt: 'Acordo e fecho'},
  {id: 'abiertas', es: 'Preguntas abiertas (al menos un tercio)', en: 'Open questions (at least a third)', pt: 'Perguntas abertas (pelo menos um terço)'},
  {id: 'barreras', es: 'Sin frases que cierran la conversación', en: 'No phrases that shut the conversation down', pt: 'Sem frases que fecham a conversa'},
  {id: 'confianza', es: 'Te contó lo que más le importaba', en: 'They told you what mattered most', pt: 'Contou-lhe o que mais lhe importava'},
  {id: 'critica', es: 'Lo imprescindible del caso', en: 'The essential part of the case', pt: 'O imprescindível do caso'},
  {id: 'tiempo', es: 'Gestión del tiempo', en: 'Time management', pt: 'Gestão do tempo'}
];
/* estado de cada competencia: 'si' · 'parcial' · 'no' · null (no aplica) */
function competencias(caso, an, cons) {
  const out = {}, todas = conductasDe(caso), crit = criticosDe(caso, an.hechas);
  for (const cp of COMPETENCIAS) {
    let est = null, det = '';
    if (cp.id.length === 1) { const cs = todas.filter(id => COND[id].comp === cp.id), n = cs.filter(id => an.hechas.includes(id)).length; if (cs.length) { est = n * 3 >= cs.length * 2 ? 'si' : n ? 'parcial' : 'no'; det = n + '/' + cs.length; } }
    else if (cp.id === 'abiertas' && PROTOCOLOS[caso.prot].abiertas) { const f = an.preguntas ? an.abiertas / an.preguntas : 0; est = f >= 1 / 3 ? 'si' : an.abiertas ? 'parcial' : 'no'; det = an.abiertas + '/' + an.preguntas; }
    else if (cp.id === 'barreras' && an.frases) { est = !an.barr.length ? 'si' : an.barr.length === 1 ? 'parcial' : 'no'; det = String(an.barr.length); }
    else if (cp.id === 'confianza' && caso.umbral !== null) est = an.abierto ? 'si' : 'no';
    else if (cp.id === 'critica' && caso.crit.length) { est = crit.length ? 'no' : 'si'; det = (caso.crit.length - crit.length) + '/' + caso.crit.length; }
    else if (cp.id === 'tiempo' && cons && cons.limite) { est = cons.agotado ? 'no' : 'si'; det = Math.round((cons.dur || 0) / 60) + '/' + Math.round(cons.limite / 60) + ' min'; }
    out[cp.id] = {est, det};
  }
  return out;
}
/* autoevaluación: lo que la persona cree haber hecho frente a lo que detecta el código */
function calibra(creo, hechas, todas) { const c = new Set(creo), h = new Set(hechas); return {coincide: todas.filter(id => c.has(id) === h.has(id)).length, total: todas.length, creiaSi: todas.filter(id => c.has(id) && !h.has(id)), creiaNo: todas.filter(id => !c.has(id) && h.has(id))}; }
const ORAL = Object.fromEntries(ORALES.map(o => [o.id, o]));
/* ideas clave cubiertas en una explicación (orientativo, por palabras clave) */
function evaluaOral(id, texto, lang) { const o = ORAL[id]; if (!o) return null; const k = el => el.k[lang] || el.k.es; return o.ideas.map(el => ({id: el.id, ok: _hay(texto, k(el))})); }
function siguienteOral(ra, hechos) { const its = ORALES.filter(o => !ra || o.ra === ra).map(o => o.id); const pend = its.filter(id => !hechos.includes(id)); return (pend.length ? pend : its)[0] || null; }

/* ══ evaluación a partir del JSON de cada estudiante (lógica pura, sin DOM).
   El panel del profesorado RECALCULA todo desde los eventos y las consultas; no se fía de resúmenes. ══ */
/* SHA-256 sin dependencias (huella de integridad del JSON y clave del profesorado) */
function sha256s(str) {
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  const b = new TextEncoder().encode(str), l = b.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n);
  m.set(b); m[l] = 0x80; const dv = new DataView(m.buffer); dv.setUint32(n - 4, l * 8 >>> 0); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], w = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
    let [a, bb, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
const SAL = 'ComunicIA-1972';
/* huella: detecta cambios hechos a mano en el JSON. No es una firma criptográfica: quien lea este código puede recalcularla. */
function huellaDe(d) { const {huella, ...resto} = d; return sha256s(SAL + JSON.stringify(resto)); }
const huellaOk = d => typeof d.huella === 'string' && d.huella === huellaDe(d);

const PESOS_DEF = {conversaciones: 40, conocimiento: 25, trabajo: 20, oral: 15};
const NIV = {si: 1, parcial: 0.5, no: 0};
const media = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const unidadDe = c => 'U' + (+c.ra[0]);
/* calidad de una conversación registrada: competencias recalculadas por el código (0 a 1) */
function calidadConsulta(c) {
  const caso = CASO_(c.caso), hechas = (c.hechas || []).filter(id => conductasDe(caso).includes(id));
  const cp = competencias(caso, {hechas, preguntas: c.preguntas || 0, abiertas: c.abiertas || 0, frases: c.frases || 0, barr: c.barr || [], abierto: !!c.abierto}, {limite: c.limite || 0, dur: c.dur || 0, agotado: !!c.agotado});
  const critico = criticosDe(caso, hechas).length > 0, v = media(Object.values(cp).filter(x => x.est).map(x => NIV[x.est]));
  return {cp, critico, q: critico ? Math.min(TOPE_CRITICO, v) : v};   // lo imprescindible no se compensa con lo demás
}
/* evaluación completa de un estudiante a partir de su JSON (o de su estado local) */
function evaluacion(d, pesos = PESOS_DEF) {
  const ev = (d.eventos || []).map(e => ({...e, ts: typeof e.ts === 'string' ? Date.parse(e.ts) : e.ts}));
  const m = modelo(ev), resp = ev.filter(e => e.tipo === 'resp' && ITEM[e.item]), ok = resp.filter(e => e.ok).length;
  const conocimiento = 10 * media(CURR.ra.map(r => m.dom[r.id] ?? 0));
  const cons = (d.consultas || []).filter(c => CASO_(c.caso)), mejor = {}, porComp = {};
  for (const c of cons) { if ((c.visita || 1) !== 1) continue; const r = calidadConsulta(c); if (!(c.caso in mejor) || r.q > mejor[c.caso].q) mejor[c.caso] = r; }
  for (const r of Object.values(mejor)) for (const [k, x] of Object.entries(r.cp)) if (x.est) (porComp[k] = porComp[k] || []).push(NIV[x.est]);
  const nPac = Object.keys(mejor).length, calidad = media(Object.values(mejor).map(r => r.q));
  const conversaciones = 10 * (0.5 * nPac / CASOS.length + 0.5 * calidad);
  const porUnidad = {}; CURR.unidades.forEach(u => porUnidad[u.id] = {hechos: 0, total: 0});
  CASOS.forEach(c => { const u = unidadDe(c); porUnidad[u].total++; if (mejor[c.id]) porUnidad[u].hechos++; });
  const mejorOral = {};
  for (const e of ev) if (e.tipo === 'oral' && ORAL[e.item] && e.de) mejorOral[e.item] = Math.max(mejorOral[e.item] ?? 0, Math.min(1, (e.ideas || 0) / e.de));
  const nOral = Object.keys(mejorOral).length, ideas = media(Object.values(mejorOral)), oral = 10 * (0.5 * nOral / ORALES.length + 0.5 * ideas);
  const oralUnidad = {}; CURR.unidades.forEach(u => oralUnidad[u.id] = {hechos: 0, total: 0});
  ORALES.forEach(o => { const u = 'U' + (+o.ra); oralUnidad[u].total++; if (o.id in mejorOral) oralUnidad[u].hechos++; });
  /* taller (mejor versión de cada texto) y defensa (mejor ensayo: partes del guion dichas) */
  const textos = {}; for (const e of ev) if (e.tipo === 'texto' && TEXTO[e.sub] && e.de) textos[e.sub] = Math.max(textos[e.sub] ?? 0, Math.min(1, (e.ok || 0) / e.de));
  const defs = ev.filter(e => e.tipo === 'defensa' && e.de), defensa = defs.length ? Math.max(...defs.map(e => Math.min(1, (e.dichas || 0) / e.de))) : 0;
  const taller = TEXTOS.reduce((s, x) => s + (textos[x.id] ?? 0), 0) / TEXTOS.length, trabajo = 10 * (0.5 * taller + 0.5 * defensa);
  const notas = {conversaciones, conocimiento, trabajo, oral}, sp = Object.values(pesos).reduce((a, b) => a + (+b || 0), 0) || 1;
  const indice = Object.keys(notas).reduce((s, k) => s + notas[k] * (+pesos[k] || 0), 0) / sp, v2 = cons.filter(c => c.visita === 2);
  return {notas, indice, dom: m.dom, nRa: m.nRa, nResp: resp.length, pctOk: resp.length ? ok / resp.length : null, nPac, calidad, nCriticos: Object.values(mejor).filter(r => r.critico).length,
    porComp: Object.fromEntries(Object.entries(porComp).map(([k, a]) => [k, media(a)])), porUnidad, mejor, nV2: v2.length, nV2bien: v2.filter(c => c.evol === 'bien').length, nOral, ideas, oralUnidad, textos, nDef: defs.length, defensa,
    ultima: Math.max(0, ...ev.map(e => e.ts || 0), ...cons.map(c => Date.parse(c.ts) || 0))};
}
