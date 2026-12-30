/* ══ Lógica pura de ComunicIA (sin DOM): se prueba en Node con vm. Mismos eventos y misma hora → misma ruta.
   La IA no interviene en nada de este fichero. ══ */
const ITEM = Object.fromEntries(BANCO.map(q => [q.id, q]));
const DIA = 864e5;
const INTERVALOS = [0, 1, 3, 7, 16];          // días hasta el siguiente repaso según la «caja» del ítem (Leitner)
const SEPARACION = 3;                          // un ítem no se repite hasta que pasen al menos 3 preguntas
const dificultad = b => (b - 2.5) * 0.8;       // Bloom 1..4 → dificultad en la escala del modelo
const pAcierto = (th, d) => 1 / (1 + Math.exp(-(th - d)));
const dominioDe = th => pAcierto(th, dificultad(3));   // prob. de acertar un ítem de «aplicar»
const NIVELES = [[0.5, 'Inicial'], [0.7, 'En progreso'], [0.85, 'Bueno'], [Infinity, 'Consolidado']];
const nivel = p => NIVELES.find(([l]) => p < l)[1];

/* PRNG reproducible (mulberry32) y semilla desde texto */
function prng(sem) { let a = typeof sem === 'number' ? sem >>> 0 : semillaDe(sem); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function semillaDe(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function baraja(arr, sem) { const r = prng(sem), a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/* orden de las opciones en pantalla (para no memorizar posiciones) */
const ordenOpciones = (id, n = 0) => baraja([0, 1, 2, 3], id + '|' + n);

/* ── modelo de dominio por unidad (Elo simplificado) + estado de repaso por ítem ── */
function modelo(eventos) {
  const th = {}, nRa = {}, items = {};
  CURR.ra.forEach(r => { th[r.id] = 0; nRa[r.id] = 0; });
  for (const e of eventos) {
    if (e.tipo !== 'resp' || !ITEM[e.item]) continue;
    const q = ITEM[e.item], y = e.ok ? 1 : 0, p = pAcierto(th[q.ra], dificultad(q.b));
    nRa[q.ra]++; th[q.ra] += Math.max(0.45, 1.6 / Math.sqrt(nRa[q.ra])) * (y - p);
    const s = items[q.id] || {caja: 0, n: 0, ok: 0};
    s.n++; if (y) { s.ok++; s.caja = Math.min(s.caja + 1, INTERVALOS.length - 1); } else s.caja = 0;
    s.ult = e.ts; s.due = e.ts + INTERVALOS[s.caja] * DIA; items[q.id] = s;
  }
  const dom = {}; CURR.ra.forEach(r => dom[r.id] = nRa[r.id] ? dominioDe(th[r.id]) : null);
  return {th, nRa, items, dom};
}

/* ── siguiente actividad: reglas deterministas y explicables (el motivo se guarda como datos y se redacta al pintar) ── */
function siguiente(eventos, ahora) {
  const m = modelo(eventos), resp = eventos.filter(e => e.tipo === 'resp');
  const recientes = new Set(resp.slice(-SEPARACION).map(e => e.item)), ultRa = resp.length ? ITEM[resp.at(-1).item]?.ra : null;
  // 1) diagnóstico inicial: una pregunta de cada RA aún sin respuesta (la de nivel de Bloom más bajo)
  const sinDatos = CURR.ra.find(r => !m.nRa[r.id]);
  if (sinDatos) { const q = BANCO.filter(x => x.ra === sinDatos.id).sort((a, b) => a.b - b.b || a.id.localeCompare(b.id))[0]; return {item: q.id, motivo: {tipo: 'diagnostico', ra: q.ra}}; }
  // 2) repaso espaciado: ítems vencidos, primero los fallados y los más antiguos
  const vencidos = Object.entries(m.items).filter(([id, s]) => s.due <= ahora && !recientes.has(id)).sort((a, b) => a[1].caja - b[1].caja || a[1].due - b[1].due || a[0].localeCompare(b[0]));
  if (vencidos.length) { const [id, s] = vencidos[0]; return {item: id, motivo: {tipo: 'repaso', ra: ITEM[id].ra, fallo: s.caja === 0, dias: Math.max(0, Math.round((ahora - s.ult) / DIA))}}; }
  // 3) RA con menor dominio; se intercala (no repite el RA anterior si hay otro casi igual de flojo)
  const orden = CURR.ra.map(r => r.id).sort((a, b) => m.dom[a] - m.dom[b] || a.localeCompare(b));
  let ra = orden[0];
  if (ra === ultRa && orden[1] && m.dom[orden[1]] - m.dom[ra] < 0.08) ra = orden[1];
  const cand = BANCO.filter(q => q.ra === ra && !recientes.has(q.id));
  const nuevos = cand.filter(q => !m.items[q.id]);
  let q;
  if (nuevos.length) q = nuevos.sort((a, b) => Math.abs(dificultad(a.b) - m.th[ra]) - Math.abs(dificultad(b.b) - m.th[ra]) || a.id.localeCompare(b.id))[0];
  else q = cand.sort((a, b) => (m.items[a.id].due - m.items[b.id].due) || a.id.localeCompare(b.id))[0];
  if (!q) q = BANCO.find(x => x.ra === ra);
  return {item: q.id, motivo: {tipo: m.dom[ra] >= 0.85 ? 'consolidar' : 'refuerzo', ra, dom: m.dom[ra], nuevo: !m.items[q.id]}};
}
const pendientesRepaso = (eventos, ahora) => Object.values(modelo(eventos).items).filter(s => s.due <= ahora).length;

/* cobertura de los 22 objetivos de la guía: preguntas respondidas y aciertos por objetivo */
function porObjetivo(eventos) {
  const o = Object.fromEntries(CURR.objetivos.map(x => [x.id, {n: 0, ok: 0, total: BANCO.filter(q => q.obj === x.id).length}]));
  for (const e of eventos) if (e.tipo === 'resp' && ITEM[e.item]) { const x = o[ITEM[e.item].obj]; x.n++; if (e.ok) x.ok++; }
  return o;
}

/* ── conversación: qué conductas aparecen, qué frases la cierran y cómo cambia la confianza (lo decide el código, no la IA) ── */
const _pad = s => ' ' + norm(s) + ' ';
const _busca = (h, k) => h.indexOf(' ' + norm(k) + (k.endsWith(' ') ? ' ' : ''));
const CASO_ = id => CASOS.find(c => c.id === id);
const conductasDe = caso => PROTOCOLOS[caso.prot].fases.flatMap(f => f.c);
/* lo que cuenta es la palabra clave del caso si la tiene, y si no la general */
const clavesDe = (caso, id, lang) => { const k = (caso.k && caso.k[id]) || COND[id].k; return k[lang] || k.es; };
function detecta(caso, texto, lang) {
  const h = _pad(texto), cs = conductasDe(caso).filter(id => clavesDe(caso, id, lang).some(k => k !== '__' && _busca(h, k) >= 0));
  /* «¿le parece bien si hablamos?» pide permiso; «¿qué le parece si probamos otra?» propone un plan */
  if (cs.includes('permiso') && (cs.includes('plan') || / que (le|lhe) parece /.test(h))) { const pide = / (habl|pregunt|coment|talk|ask|discuss|fal[ae]|pergunt)/.test(h); return cs.filter(id => id !== (pide ? 'plan' : 'permiso')); }
  return cs;
}
/* frases que cierran: no cuentan si llevan «no» justo delante («no es culpa suya») */
const NEG = {es: ['no', 'nunca', 'tampoco'], en: ['not', 'never', 't'], pt: ['nao', 'nunca']};
function barrerasEn(caso, texto, lang) {
  const h = _pad(texto), out = [];
  for (const id of PROTOCOLOS[caso.prot].barr) if ((BARR[id].k[lang] || BARR[id].k.es).some(k => { const i = _busca(h, k); return i >= 0 && !(NEG[lang] || NEG.es).includes(h.slice(0, i).trim().split(' ').at(-1)); })) out.push(id);
  return out;
}
const GANA = {v: 8, e: 3, i: 3, a: 3}, GANA_X = {interprete: 12, disculpa: 12, noculpa: 12}, PIERDE = 18;
/* recorre lo que ha dicho el estudiante y devuelve el estado tras cada frase. Mismas frases → mismo estado */
function estadoConv(caso, frases, lang) {
  const vistas = new Set(), barr = []; let conf = caso.ini, abierto = false; const pasos = [];
  for (const f of frases) {
    const cs = detecta(caso, f, lang), bs = barrerasEn(caso, f, lang), antes = conf;
    for (const id of cs) if (!vistas.has(id)) { vistas.add(id); conf += GANA_X[id] || GANA[COND[id].comp]; }
    conf -= PIERDE * bs.length; conf = Math.max(0, Math.min(100, conf)); barr.push(...bs);
    const pide = caso.umbral !== null && cs.includes('preocup'), cerrado = pide && conf < caso.umbral;
    if (pide && !cerrado && !bs.length) abierto = true;
    pasos.push({cs, bs, conf, dif: conf - antes, cerrado});
  }
  return {pasos, conf, abierto, vistas: [...vistas], barr};
}
/* respuesta SIN IA: si la frase cierra, reacciona a eso; si no, contesta a la conducta más específica */
function respuestaLocal(caso, frases, lang) {
  const p = estadoConv(caso, frases, lang).pasos.at(-1), r = caso.r[lang] || caso.r.es, i = Math.max(0, ['es', 'en', 'pt'].indexOf(lang));
  if (p.bs.length) return caso.barrera[i];
  if (p.cerrado) return caso.cerrada[i];
  const prin = PRIORIDAD.find(id => p.cs.includes(id) && r[id]);
  if (!prin) return caso.umbral === null && frases.length > 1 ? caso.cerrada[i] : NO_ENTIENDO[lang] || NO_ENTIENDO.es;
  return r[prin];
}
const esAbierta = (texto, lang) => String(texto).split(/[.?!¿¡,;:]+/).map(norm).filter(Boolean).some(f => (ABIERTAS[lang] || ABIERTAS.es).some(a => f === a || f.startsWith(a + ' ')));
const esPregunta = texto => /[?¿]/.test(String(texto));
/* resumen de una conversación */
function analizaConv(caso, turnos, lang) {
  const fr = turnos.filter(x => x.de === 'est').map(x => x.txt), e = estadoConv(caso, fr, lang), todas = conductasDe(caso);
  const preg = fr.filter(x => esPregunta(x) || esAbierta(x, lang)), hechas = todas.filter(id => e.vistas.includes(id));
  return {frases: fr.length, preguntas: preg.length, abiertas: preg.filter(x => esAbierta(x, lang)).length, hechas, faltan: todas.filter(id => !hechas.includes(id)), barr: e.barr, conf: e.conf, abierto: e.abierto, pasos: e.pasos, total: todas.length};
}
/* la respuesta de la IA como personaje se acepta solo si no usa términos vetados, no inventa cifras y no destapa lo que aún no toca */
function revisaRespuestaIA(caso, txt, lang, abierto = true) {
  const n = _pad(txt), guion = Object.values(caso.r[lang] || caso.r.es).join(' ') + ' ' + [caso.rol, caso.entrada].map(x => x[lang] || x.es).join(' ') + ' ' + (caso.ficha ? (caso.ficha[lang] || caso.ficha.es).join(' ') : '');
  const prohibida = caso.no.find(p => n.includes(' ' + norm(p) + ' ')), cifras = numerosNuevos(txt, guion);
  const clave = caso.clave ? [...new Set(norm((caso.r[lang] || caso.r.es).preocup).split(' ').filter(w => w.length >= 5))] : [];
  const destapa = !abierto && clave.length > 0 && clave.filter(w => n.includes(' ' + w)).length >= Math.max(2, Math.min(3, Math.ceil(clave.length / 3)));
  return {ok: !prohibida && !cifras.length && !destapa && String(txt).trim().length > 0, prohibida: prohibida || null, cifras, destapa};
}
/* el comentario de la IA no puede poner notas (la IA nunca califica) */
const pareceNota = s => /\b\d{1,3}\s?%|\b\d+(?:[.,]\d+)?\s?\/\s?10\b|\b(?:nota|calificaci[oó]n|aprobad|suspens|grade|score|pass mark|classifica[cç][aã]o|aprovad|reprovad)\w*|\b(?:te pongo|te doy|merece[s]?|sacas?|i give you|i'd give you|you deserve|you get|dou-te|daria)\s+(?:un|una|a|an|um|uma)?\s*\d/i.test(String(s));

/* ── exportación del banco a Moodle (GIFT) ── */
const giftEsc = s => String(s).replace(/([~=#{}:\\])/g, '\\$1');
function bancoGIFT(lang) {
  return BANCO.map(q => { const x = q[lang] || q.es; return `// ${q.id} · U${+q.ra} · objetivo ${q.obj} · Bloom ${q.b}\n$CATEGORY: ComunicIA/U${+q.ra}\n::${q.id}::${giftEsc(x.q)} {\n${x.o.map((o, i) => (i === q.c ? '=' : '~') + giftEsc(o)).join('\n')}\n####${giftEsc(x.e)}\n}`; }).join('\n\n') + '\n';
}

