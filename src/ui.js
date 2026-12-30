/* ══ ComunicIA · interfaz. La lógica pura (modelo, ruta, conductas, confianza, evaluación) está en nucleo.js, evalua.js y taller.js;
   aquí solo se pinta y se llama a la IA. Idiomas: frases en español con t(); diccionarios en i18n.js. El estado guarda DATOS, no frases. ══ */
const STEPS = ['Inicio', 'Ruta', 'Conversaciones', 'Tutor oral', 'Taller', 'Defensa', 'Progreso'];
const HUBS = ['Guía docente', 'Profesorado'];
const NAV = [['Empezar', 'Prueba el ejemplo: no necesita clave.'], ['Siguiente: conversaciones', 'Responde y pulsa «Siguiente pregunta».'], ['Siguiente: tutor oral', 'Habla o escribe; termina la conversación para ver el análisis.'], ['Siguiente: taller', 'Explica en voz alta antes de ver la respuesta.'],
  ['Siguiente: defensa', 'Arregla un texto o prueba a explicar un riesgo.'], ['Siguiente: progreso', 'Escribe el guion, ensaya en voz alta y contesta al tribunal.'], ['Volver al inicio', 'Descarga tu progreso o calcula tu nota.']];
const RENDER = {0: pintaInicio, 1: pintaRuta, 2: pintaConsulta, 3: pintaTutor, 4: pintaTaller, 5: pintaDefensa, 6: pintaProgreso, 7: pintaGuia, 8: pintaProf};
const GLOS = [
  ['¿Qué es ComunicIA?', 'Un sistema de práctica para Técnicas de Comunicación (asignatura 1972, Grado en Medicina, UMH) construido a partir de su guía docente.'],
  ['Conversaciones', 'Trece personas simuladas: pacientes, familiares, compañeros, un periodista y un asistente crítico a un congreso. Cada conversación se analiza con su protocolo (SPIKES, Open Disclosure, SBAR, entrevista motivacional…).'],
  ['Confianza', 'Un nivel de 0 a 100 que calcula el código. Sube con las conductas de vínculo (saludar, nombrar la emoción, pedir permiso, disculparse) y baja con las frases que cierran la conversación («no se preocupe», reñir, tecnicismos, prisas). Si es bajo, la persona no te cuenta lo que más le importa. Es un modelo didáctico simplificado, no una medida validada.'],
  ['Análisis de la conversación', 'El código busca palabras clave para saber qué conductas del protocolo aparecen. Es orientativo: una frase poco habitual puede no reconocerse, una palabra suelta puede contar de más y no se valoran el tono, la mirada ni los silencios.'],
  ['Lo imprescindible', 'Casi todos los casos tienen algo que no puede faltar (por ejemplo, pedir disculpas tras un evento adverso). Si no aparece, la app lo avisa y la calidad de esa conversación no pasa del 40 %, por bien que hayas hecho lo demás.'],
  ['Segunda conversación', 'Dos personas vuelven semanas después. Cómo vuelven lo decide el código, no la IA: depende de lo que hiciste la primera vez.'],
  ['Modo ECOE', 'Con cronómetro, la conversación termina sola al acabarse el tiempo (7 minutos, como una estación de ECOE, o 4). En este modo no ves la confianza ni el protocolo.'],
  ['Ruta adaptativa', 'Primero, una pregunta de cada unidad (diagnóstico). Después el código elige: repasos que te tocan (primero lo fallado) y, si no hay, la unidad con menos dominio, intercalando temas. Siempre ves el porqué.'],
  ['Dominio', 'Probabilidad estimada de acertar una pregunta de aplicación de esa unidad, calculada con un modelo tipo Elo a partir de tus respuestas. Es una estimación, no una nota.'],
  ['Taller', 'Cuatro textos por arreglar con una lista de comprobación automática. La legibilidad se calcula con la fórmula de Szigriszt-Pazos y la escala INFLESZ en español, Flesch en inglés y su adaptación en portugués. La lista comprueba la forma, no si el contenido es cierto.'],
  ['Defensa', 'Ensayo del trabajo individual, que vale el 50 % de la nota: guion, exposición cronometrada, preguntas del tribunal y autoevaluación con los criterios de la guía. La guía no dice cuánto dura la defensa: pregúntalo.'],
  ['Qué hace la IA', 'Con tu clave, la IA interpreta a la persona y, si lo pides, comenta tu conversación, tu respuesta oral o tu defensa. El código decide la confianza, descarta las respuestas que destapan algo antes de tiempo o inventan cifras, y comprueba que las citas del comentario aparecen en lo que dijiste. La IA nunca pone notas.'],
  ['Voz', 'El micrófono usa el reconocimiento de voz del navegador (Chrome o Edge; en otros navegadores, escribe). La voz de la persona la genera tu sistema.'],
  ['Entrega y panel del profesorado', 'En «Tu progreso» descargas un JSON con tu nombre y todo tu trabajo (nunca el texto que escribiste). El profesorado lo sube a su panel con su clave: la app recalcula todo desde tus respuestas y da un índice orientativo con pesos que decide el profesorado. Una huella detecta si el archivo se modificó a mano.'],
  ['Privacidad', 'Todo se guarda solo en este navegador. Las personas son ficticias: no escribas datos de pacientes reales. Antes del primer envío a tu proveedor de IA ves lo que sale.'],
  ['Límites', 'Las preguntas, los casos y los protocolos no los ha revisado aún el profesorado. Practicar aquí no sustituye a hablar con personas ni a los talleres de clase, y no está demostrado que mejore el rendimiento.'],
  ['Fuentes', 'SPIKES: Baile y cols. (2000), doi.org/10.1634/theoncologist.5-4-302. SBAR: Müller y cols. (2018), doi.org/10.1136/bmjopen-2018-022202. Segunda víctima: Wu (2000), doi.org/10.1136/bmj.320.7237.726. Respuesta a eventos adversos: Mira y cols. (2017), doi.org/10.1093/intqhc/mzx056. INFLESZ: Barrio-Cantalejo y cols. (2008), doi.org/10.4321/S1137-66272008000300004.']
];
const VACIO = () => ({eventos: [], actual: null, cons: null, consultas: [], notas: {}, seud: '', esEjemplo: false, orales: {}, oral: null, textos: {}, textoSel: 'paciente', textoVisto: {}, riesgo: {a: 4, b: 3}, retoSem: '', retoVer: false, def: null});
let S = VACIO();
let ENVIO_OK = false;
const L = o => (o && (o[LANG] || o.es)) || '';
const raTxt = r => L(UNI(r.u));
const OBJ = id => CURR.objetivos.find(o => o.id === id);
const objTxt = o => LANG === 'es' ? o.lit : o[LANG];
const RA = id => CURR.ra.find(r => r.id === id);
const UNI = id => CURR.unidades.find(u => u.id === id);
const pct = x => nf(x * 100) + ' %';
const dec = (x, d = 1) => Number(x).toLocaleString(locale(), {maximumFractionDigits: d, minimumFractionDigits: 0});
const CASO = CASO_;
const registra = e => { S.eventos.push({...e, ts: e.ts || Date.now()}); S.esEjemplo = false; guardaYa(); };   // cada respuesta se guarda al instante

/* ── ejemplo sin clave: progreso de demostración y una conversación con Carmen ── */
function consultaDemo(lang) {
  const c = CASO(DEMO.caso), turnos = [], fr = [];
  DEMO.q[lang].forEach(q => { fr.push(q); turnos.push({de: 'est', txt: q}); turnos.push({de: 'pac', txt: respuestaLocal(c, fr, lang)}); });
  return {caso: c.id, visita: 1, limite: 0, t0: Date.UTC(2026, 9, 1), dur: 252, lang, turnos, fin: true, fb: null, auto: {creo: ['saludo', 'espacio', 'sabe', 'quiere', 'aviso', 'hecho', 'empatia', 'preocup']}, reg: Date.UTC(2026, 9, 1)};
}
const registroDe = (c, caso, a, ts) => ({caso: c.caso, visita: c.visita || 1, evol: c.evol || null, ts, hechas: a.hechas, preguntas: a.preguntas, abiertas: a.abiertas, frases: a.frases, barr: a.barr, abierto: a.abierto, conf: a.conf, dur: c.dur, limite: c.limite, agotado: !!c.agotado});
function aplicaEjemplo() {
  const T0 = Date.UTC(2026, 9, 1), ev = [];
  for (let k = 0; k < 21; k++) { const s = siguiente(ev, T0 + k * 36e5), q = ITEM[s.item]; ev.push({tipo: 'resp', item: s.item, ok: (k * 7 + +q.ra) % 3 !== 0, ts: T0 + k * 36e5}); }
  S.eventos = ev; S.actual = null; S.cons = consultaDemo(LANG);
  S.consultas = [registroDe(S.cons, CASO(DEMO.caso), analizaConv(CASO(DEMO.caso), S.cons.turnos, LANG), T0)];
  S.esEjemplo = true;
}
window.addEventListener('langchange', () => { if (S.esEjemplo) { S.cons = consultaDemo(LANG); guarda(); } });

/* ── 0 · inicio ── */
function pintaInicio() {
  const n = S.eventos.filter(e => e.tipo === 'resp').length;
  $('inicioProj').innerHTML = n && !S.esEjemplo ? `${esc(t('Llevas {0} respuestas guardadas en este navegador.', n))} <button class="btn btn-ghost btn-sm" id="btnCont" type="button">${esc(t('Seguir con la ruta'))}</button>` : '';
}
$('btnStart').onclick = () => go(2);
$('btnGuia').onclick = () => go(7);
$('btnEjemplo').onclick = () => {
  if (S.eventos.length && !S.esEjemplo && !confirm(t('El ejemplo sustituye tu progreso guardado en este navegador. ¿Continuar?'))) return;
  aplicaEjemplo(); guarda(); go(2); toast(t('Ejemplo de demostración, sin usar la IA'));
};
document.addEventListener('click', e => { if (e.target.id === 'btnCont') go(1); });

/* ── 1 · ruta adaptativa ── */
function motivoTxt(m) {
  const ra = 'U' + (+m.ra);
  if (m.tipo === 'diagnostico') return t('Diagnóstico inicial: primera pregunta de {0}.', ra);
  if (m.tipo === 'repaso') return m.fallo ? (m.dias === 1 ? t('Repaso: la fallaste hace 1 día; recuperarla ahora la fija.') : m.dias ? t('Repaso: la fallaste hace {0} días; recuperarla ahora la fija.', m.dias) : t('Repaso: la fallaste hace un momento; vuelve tras otras preguntas para recuperarla.'))
    : (m.dias === 1 ? t('Repaso espaciado: la acertaste hace 1 día; recordarla ahora la afianza.') : t('Repaso espaciado: la acertaste hace {0} días; recordarla ahora la afianza.', m.dias));
  if (m.tipo === 'consolidar') return t('Consolidación: todas tus unidades van bien; practicas la {0}, la de menos dominio ({1}).', ra, pct(m.dom));
  return t('Refuerzo: la {0} es tu unidad con menos dominio ({1}).', ra, pct(m.dom)) + (m.nuevo ? ' ' + t('Pregunta nueva, cerca de tu nivel.') : '');
}
function nuevaPregunta() { const s = siguiente(S.eventos, Date.now()); S.actual = {item: s.item, motivo: s.motivo, resp: null, vez: S.eventos.filter(e => e.item === s.item).length}; guarda(); }
function pintaRuta() {
  if (!S.actual) nuevaPregunta();
  const a = S.actual, q = ITEM[a.item], x = q[LANG] || q.es, orden = ordenOpciones(q.id, a.vez), u = UNI(RA(q.ra).u);
  const res = a.resp !== null;
  $('rutaCard').innerHTML = `<p class="fa-motivo">${ico('target')} ${esc(motivoTxt(a.motivo))}</p>
    <p class="fa-tags"><span class="fa-chip">${u.id} · ${esc(L(u))}</span> <span class="fa-chip" title="${esc(objTxt(OBJ(q.obj)))}">${esc(t('Objetivo {0}', q.obj))}</span> <span class="fa-chip">${esc(t('Bloom: {0}', t(['', 'recordar', 'comprender', 'aplicar', 'analizar'][q.b])))}</span>${q.caso ? ` <span class="fa-chip">${esc(t('Caso clínico'))}</span>` : ''}</p>
    <h3 class="fa-q" id="rutaQ" tabindex="-1">${esc(x.q)}</h3>
    <div class="fa-ops" role="group" aria-labelledby="rutaQ">${orden.map((i, k) => {
      const cls = !res ? '' : i === q.c ? ' ok' : i === a.resp ? ' mal' : '';
      return `<button class="fa-op${cls}" type="button" data-op="${i}" ${res ? 'disabled' : ''} aria-pressed="${a.resp === i}"><span class="fa-let">${'ABCD'[k]}</span><span>${esc(x.o[i])}</span>${res && i === q.c ? ` <b class="fa-mark">✓</b>` : res && i === a.resp ? ` <b class="fa-mark">✗</b>` : ''}</button>`; }).join('')}</div>
    ${res ? `<div class="${a.resp === q.c ? 'okbox' : 'aviso'} fa-fb" role="status"><b>${esc(a.resp === q.c ? t('Correcto.') : t('No es correcta. La respuesta es la {0}.', 'ABCD'[orden.indexOf(q.c)]))}</b> ${esc(x.e)}</div>
      <div class="actions"><button class="btn btn-primary" id="btnSigP" type="button">${ico('right')} ${esc(t('Siguiente pregunta'))}</button></div>` : `<p class="help">${esc(t('Piensa la respuesta antes de leer las opciones: recuperar de memoria es lo que fija el aprendizaje.'))}</p>`}`;
  $$('#rutaCard [data-op]').forEach(b => b.onclick = () => responde(+b.dataset.op));
  if ($('btnSigP')) $('btnSigP').onclick = () => { nuevaPregunta(); pintaRuta(); $('rutaQ').focus(); };
  pintaDomMini();
}
function responde(i) { const a = S.actual; if (a.resp !== null) return; a.resp = i; registra({tipo: 'resp', item: a.item, ok: i === ITEM[a.item].c}); pintaRuta(); $('btnSigP')?.focus(); }
function barra(d) { return d === null ? `<span class="fa-bar"><i style="width:0"></i></span><small class="muted">${esc(t('sin datos'))}</small>` : `<span class="fa-bar" role="img" aria-label="${esc(pct(d))}"><i style="width:${Math.round(d * 100)}%;--c:${d < .5 ? '#C9441F' : d < .7 ? '#A86B00' : d < .85 ? '#1F6FB2' : '#0E7C6B'}"></i></span><small>${esc(pct(d))} · ${esc(t(nivel(d)))}</small>`; }
function pintaDomMini() {
  const m = modelo(S.eventos), pend = pendientesRepaso(S.eventos, Date.now());
  $('rutaDom').innerHTML = `<h3>${esc(t('Tu dominio'))}</h3>${CURR.ra.map(r => `<div class="fa-domrow"><b title="${esc(raTxt(r))}">${r.u}</b><span class="fa-dname">${esc(L(UNI(r.u)))}</span>${barra(m.dom[r.id])}</div>`).join('')}
    <p class="help">${esc(pend === 1 ? t('1 pregunta pendiente de repaso.') : t('{0} preguntas pendientes de repaso.', pend))}</p>`;
}

/* ── 2 · conversaciones ── */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, escuchando = false, ocupado = false;
const consLang = () => (S.cons && S.cons.lang) || LANG;
const regV1 = id => [...S.consultas].reverse().find(x => x.caso === id && (x.visita || 1) === 1) || null;
const casoCons = () => vistaCaso(S.cons.caso, S.cons.visita || 1, S.cons.evol || 'bien');
const frasesEst = () => S.cons.turnos.filter(x => x.de === 'est').map(x => x.txt);
function pintaConsulta() {
  const uSel = S.cupoU || '';
  $('selUnidad').innerHTML = `<option value="">${esc(t('Todas las unidades'))} (${CASOS.length})</option>` + CURR.unidades.map(u => `<option value="${u.id}"${u.id === uSel ? ' selected' : ''}>${esc(u.id + ' · ' + L(u))} (${CASOS.filter(c => unidadDe(c) === u.id).length})</option>`).join('');
  $('selUnidad').onchange = () => { S.cupoU = $('selUnidad').value; guarda(); pintaConsulta(); };
  $('cupoCuenta').textContent = t('{0} de {1} conversaciones hechas', new Set(S.consultas.filter(x => (x.visita || 1) === 1).map(x => x.caso)).size, CASOS.length);
  $('casos').innerHTML = CASOS.filter(c => !uSel || unidadDe(c) === uSel).map(c => {
    const v1 = regV1(c.id), act = S.cons && S.cons.caso === c.id, hecho2 = S.consultas.some(x => x.caso === c.id && x.visita === 2), n = conductasDe(c).length;
    const b1 = `<button class="btn ${v1 || act ? 'btn-ghost' : 'btn-primary'} btn-sm" type="button" data-caso="${c.id}" data-vis="1">${esc(v1 ? t('Repetir') : t('Empezar'))}</button>`;
    const b2 = VISITA2[c.id] ? (v1 ? `<button class="btn ${hecho2 ? 'btn-ghost' : 'btn-primary'} btn-sm" type="button" data-caso="${c.id}" data-vis="2">${ico('calendar')} ${esc(hecho2 ? t('Repetir la segunda conversación') : t('Vuelve semanas después'))}</button>` : `<small class="muted">${ico('calendar')} ${esc(t('Volverá: se desbloquea al terminar la primera.'))}</small>`) : '';
    return `<div class="fa-caso${act ? ' sel' : ''}"><div class="fa-persona"><span class="fa-cara" aria-hidden="true" style="--c:${COLOR_U[+c.ra[0] - 1]}">${esc(L(c.nombre).replace(/^Dra?\.? /, '')[0])}</span><div><b>${esc(L(c.nombre))}</b><p>${esc(L(c.rol))}</p></div></div><div><span class="fa-chip">${esc(unidadDe(c))}</span> <span class="fa-chip prot">${esc(L(PROTOCOLOS[c.prot]))}</span>${v1 ? `<br><small class="muted">${esc(t('Última vez: {0} de {1} conductas.', v1.hechas.length, n))}</small>` : ''}</div><div class="fa-visitas">${b1}${b2}</div></div>`;
  }).join('');
  $$('[data-caso]').forEach(b => b.onclick = () => abreCaso(b.dataset.caso, +b.dataset.vis));
  $('consCard').hidden = !S.cons; $('consFb').hidden = !S.cons || !S.cons.fin;
  if (S.cons) { pintaBarra(); pintaContexto(); pintaChat(); pintaConfianza(); pintaFb(); updMic(); estadoCons(); }
}
const COLOR_U = ['#6B4FD8', '#C9441F', '#0E7C6B', '#1F6FB2', '#8A5A00', '#B0306A', '#2E4B6B'];
function estadoCons() {
  $('consEstado').textContent = S.cons.fin ? t('Conversación terminada. Abajo tienes el análisis.') : getKey() ? t('Con tu clave de IA: la persona responde con naturalidad a partir de su guion.') : t('Sin clave de IA: la persona responde con su guion y solo entiende frases relacionadas con el caso.');
}
function abreCaso(id, visita = 1) {
  const ir = () => { $('consCard').scrollIntoView({behavior: 'smooth', block: 'start'}); $('preg').focus({preventScroll: true}); };
  if (S.cons && S.cons.caso === id && (S.cons.visita || 1) === visita && !S.cons.fin) return ir();
  if (S.cons && S.cons.turnos.length && !S.cons.fin && !confirm(t('Hay una conversación sin terminar. ¿Empezar otra?'))) return;
  const ev = visita === 2 ? evolucion(id, regV1(id)) : null;
  S.cons = {caso: id, visita, evol: ev ? ev.tipo : null, evInfo: ev, limite: +$('selTiempo').value, t0: Date.now(), dur: 0, agotado: false, lang: LANG, turnos: [], fin: false, fb: null, auto: null};
  S.esEjemplo = false; guarda(); pintaConsulta(); ir();
}
let _reloj = null;
const mmssR = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.max(0, Math.floor(s % 60))).padStart(2, '0');
function pintaBarra() {
  clearInterval(_reloj);
  const c = S.cons, k = CASO(c.caso);
  const reloj = () => {
    if (c !== S.cons) { clearInterval(_reloj); return; }   // un reloj antiguo nunca actúa sobre otra conversación
    const pas = c.fin ? (c.dur || 0) : (Date.now() - c.t0) / 1000;
    if (c.limite && !c.fin && pas >= c.limite) { finConsulta(true); return; }
    const el = $('consReloj'); if (el) { el.textContent = c.limite ? t('Tiempo restante: {0}', mmssR(Math.max(0, c.limite - pas))) : t('Tiempo: {0}', mmssR(pas)); el.classList.toggle('fa-poco', !!c.limite && c.limite - pas < 60); }
  };
  $('consBar').innerHTML = `<h3 id="consTit">${esc(L(k.nombre))}</h3><span class="fa-chip prot">${esc(L(PROTOCOLOS[k.prot]))}</span>${(c.visita || 1) === 2 ? ` <span class="fa-chip">${esc(t('Segunda conversación'))}</span>` : ''} <span class="fa-chip${c.limite ? ' aviso' : ''}" id="consReloj" role="timer" aria-live="off"></span>`;
  reloj(); if (!c.fin) _reloj = setInterval(reloj, 1000);
}
/* situación, ficha de datos y protocolo como andamio (no en modo ECOE) */
function pintaContexto() {
  const c = casoCons(), lg = S.cons.lang, p = PROTOCOLOS[c.prot];
  $('consCtx').innerHTML = `<p class="fa-situ">${esc(c.entrada[lg] || c.entrada.es)}</p>
    ${c.ficha ? `<div class="fa-ficha"><b>${esc(t('Tus datos'))}</b><ul class="fa-ul">${(c.ficha[lg] || c.ficha.es).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    ${S.cons.limite || S.cons.fin ? '' : `<details class="fa-det"><summary>${esc(t('Ver el protocolo'))}</summary><div class="fa-fases">${p.fases.map(f => `<div><h4>${esc(L(f))}</h4><ul class="fa-ul">${f.c.map(id => `<li>${esc(L(COND[id]))}</li>`).join('')}</ul></div>`).join('')}</div></details>`}`;
}
function pintaChat() {
  const c = casoCons();
  $('chat').innerHTML = S.cons.turnos.map((x, i) => x.de === 'est'
    ? `<div class="fa-msg est"><span class="fa-who">${esc(t('Tú'))}</span>${esc(x.txt)}</div>`
    : `<div class="fa-msg pac"><span class="fa-who">${esc(c.nombre[S.cons.lang] || c.nombre.es)}</span>${esc(x.txt)} <button class="fa-play" type="button" data-play="${i}" aria-label="${esc(t('Escuchar'))}">${ico('volume')}</button>${x.filtrado ? `<small class="fa-filt">${esc(t('El código descartó la respuesta de la IA (se adelantaba, usaba un término vetado o inventaba una cifra) y usó la del guion.'))}</small>` : ''}</div>`).join('') || `<p class="empty">${esc(t('Empieza tú: ¿qué es lo primero que dirías?'))}</p>`;
  $$('[data-play]').forEach(b => b.onclick = () => habla(S.cons.turnos[+b.dataset.play].txt, c, true));
  $('chat').scrollTop = $('chat').scrollHeight;
}
function pintaConfianza() {
  const c = casoCons(), oculto = S.cons.limite && !S.cons.fin;
  $('consConf').hidden = !!oculto; if (oculto) return;
  const e = estadoConv(c, frasesEst(), S.cons.lang), u = e.pasos.at(-1), v = Math.round(e.conf), col = v < 35 ? '#B3261E' : v < 60 ? '#A86B00' : '#0E7C6B';
  $('consConf').innerHTML = `<div class="fa-confcab"><b>${esc(t('Confianza'))}</b><span class="fa-confn">${v}${u && u.dif ? ` <em class="${u.dif > 0 ? 'sube' : 'baja'}">${u.dif > 0 ? '▲ +' : '▼ −'}${Math.abs(Math.round(u.dif))}</em>` : ''}</span></div>
    <div class="fa-conf" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" aria-label="${esc(t('Confianza'))}"><i style="width:${v}%;--c:${col}"></i>${c.umbral !== null ? `<u style="left:${c.umbral}%"></u>` : ''}</div>
    <small class="muted">${esc(u && u.bs.length ? t('Se ha cerrado: {0}.', u.bs.map(b => L(BARR[b]).toLowerCase()).join(', ')) : c.umbral === null ? t('Mide cuánta disposición a escucharte tiene ahora.') : v >= c.umbral ? t('Por encima de la marca: te contaría lo que más le importa, si se lo preguntas.') : t('Por debajo de la marca: todavía no te contará lo que más le importa.'))}</small>`;
}
function habla(txt, c, forzar = false) {
  if ((!forzar && !$('chkVoz').checked) || !window.speechSynthesis) return;
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt), lg = consLang(), loc = LOCALE[lg];
    u.lang = loc; const vs = speechSynthesis.getVoices().filter(v => (v.lang || '').toLowerCase().startsWith(lg));
    const v = vs.find(v => v.lang === loc) || vs[0]; if (v) u.voice = v;
    u.pitch = c.nino ? 1.6 : c.voz === 'f' ? 1.15 : 0.85; u.rate = 1; speechSynthesis.speak(u);
  } catch {}
}
function updMic() {
  const b = $('btnMic'); b.setAttribute('aria-pressed', escuchando ? 'true' : 'false'); b.classList.toggle('fa-rec', escuchando);
  $('micTxt').textContent = escuchando ? t('Escuchando… (pulsa para parar)') : t('Hablar');
  b.disabled = !S.cons || S.cons.fin;
  $('btnEnviar').disabled = !S.cons || S.cons.fin || ocupado; $('btnFin').disabled = !S.cons || S.cons.fin || !S.cons.turnos.length;
}
$('btnMic').onclick = () => {
  if (!SR) return toast(t('Tu navegador no transcribe la voz (prueba Chrome o Edge). Puedes escribir la pregunta.'), 7000);
  if (escuchando) { try { rec.stop(); } catch {} return; }
  try { window.speechSynthesis && speechSynthesis.cancel(); } catch {}
  const base = $('preg').value.trim() ? $('preg').value.trim() + ' ' : ''; let fin = '';
  rec = new SR(); rec.lang = LOCALE[consLang()]; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
  rec.onresult = e => { let inter = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) fin += r[0].transcript; else inter += r[0].transcript; } $('preg').value = (base + fin + inter).trim(); };
  rec.onerror = e => { const sinPermiso = t('No hay permiso para usar el micrófono. Actívalo en el navegador o escribe la pregunta.'); const m = {'not-allowed': sinPermiso, 'service-not-allowed': sinPermiso, 'no-speech': t('No se ha oído nada. Vuelve a intentarlo.'), 'network': t('El reconocimiento de voz necesita conexión. Escribe la pregunta.'), 'audio-capture': t('No se encuentra ningún micrófono.')}[e.error]; if (m) $('consEstado').textContent = m; };
  rec.onend = () => { escuchando = false; updMic(); if (fin.trim() && $('chkAuto').checked) enviar(); };
  try { rec.start(); escuchando = true; updMic(); $('consEstado').textContent = t('Habla ahora: el texto aparece mientras hablas.'); } catch { escuchando = false; updMic(); }
};
$('btnEnviar').onclick = () => enviar();
$('preg').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } });

/* aviso previo al envío (una vez por sesión) */
let envioRes = null;
function pideEnvio(textoEnviado, masks) {
  if (ENVIO_OK) return Promise.resolve(true);
  $('envioInfo').innerHTML = `<p class="sub" style="margin-top:0">${esc(t('Se enviarán unos {0} caracteres a {1}. Se han enmascarado {2} dato(s) personales.', nf(textoEnviado.length), PROV[getProv()].n, masks))}</p><p class="help">${esc(t('Las personas son ficticias: no escribas datos de pacientes reales.'))} ${esc(t('Muestra del envío:'))}</p>`;
  $('envioTxt').textContent = textoEnviado.slice(0, 3000) + (textoEnviado.length > 3000 ? '\n…' : '');
  $('envioOk').checked = false; $('envioSi').disabled = true; $('mEnvio').classList.add('on');
  return new Promise(r => { envioRes = r; });
}
function cierraEnvio(v) { $('mEnvio').classList.remove('on'); if (envioRes) { const r = envioRes; envioRes = null; if (v) ENVIO_OK = true; r(v); } }
_cierres.mEnvio = () => cierraEnvio(false);
$('envioOk').onchange = () => { $('envioSi').disabled = !$('envioOk').checked; };
$('envioSi').onclick = () => cierraEnvio(true); $('envioNo').onclick = () => cierraEnvio(false);

function promptPersona(c, lg, abierto, conf) {
  const r = c.r[lg] || c.r.es, umb = c.umbral !== null, prot = PROTOCOLOS[c.prot];
  return `Eres ${c.nombre[lg] || c.nombre.es} (${c.rol[lg] || c.rol.es}), una persona SIMULADA que conversa con un estudiante de Medicina que practica técnicas de comunicación (${prot.es}).
Situación: ${c.entrada[lg] || c.entrada.es}
Tu guion: lo que contestas según lo que haga el estudiante. No inventes nada relevante fuera de esto:
${conductasDe(c).filter(id => id !== 'preocup' || !umb || abierto).map(id => `- Si «${COND[id].es}»: ${r[id]}`).join('\n')}
- Si te habla con prisa, te riñe, te quita importancia o esquiva: ${c.barrera[['es', 'en', 'pt'].indexOf(lg)]}
${umb && !abierto ? `Te guardas algo importante, pero AÚN NO confías lo bastante. Si te pregunta qué te preocupa, esquiva con algo así: ${c.cerrada[['es', 'en', 'pt'].indexOf(lg)]} No insinúes qué es.` : ''}
Tu confianza ahora mismo es ${Math.round(conf)} de 100: ${conf < 35 ? 'contestas seco y corto' : conf < 60 ? 'contestas con reserva' : 'hablas con soltura'}.
Reglas:
1. Responde con 1 a 3 frases, en primera persona y con lenguaje coloquial, en ${IA_LANG[lg]}.
2. Responde SOLO a lo que te digan; no adelantes otras partes del guion.
3. ${c.no.length ? `Nunca digas: ${c.no.join(', ')}. ` : ''}No des cifras que no estén en el guion.
4. Si te dicen algo que no está en el guion, contesta de forma breve y coherente.
5. No evalúes al estudiante ni le des pistas. No salgas del personaje.
Si en el guion hay acotaciones entre paréntesis, conserva ese estilo. Escribe solo lo que dice la persona, sin comillas.`;
}
async function enviar() {
  const txt = $('preg').value.trim(); if (!S.cons || S.cons.fin || ocupado) return; if (!txt) return toast(t('Escribe o di algo'));
  const cons = S.cons, c = casoCons(), lg = cons.lang, nombre = c.nombre[lg] || c.nombre.es;
  ocupado = true; updMic();
  try {
    let resp, filtrado = false; const fr = [...frasesEst(), txt];
    if (getKey()) {
      const hist = [...cons.turnos, {de: 'est', txt}].map(x => ({role: x.de === 'est' ? 'user' : 'assistant', content: x.de === 'est' ? scrub(x.txt).t : x.txt}));
      const masks = hist.filter(m => m.role === 'user').reduce((n, m) => n + (m.content.match(/\[(CORREO|ID|TELÉFONO)\]/g) || []).length, 0);
      if (!(await pideEnvio(hist.map(m => (m.role === 'user' ? '> ' : '') + m.content).join('\n'), masks))) return;
      $('preg').value = ''; cons.turnos.push({de: 'est', txt}); pintaChat(); pintaConfianza();
      $('consEstado').innerHTML = '<span class="spin"></span> ' + esc(t('{0} está pensando…', nombre));
      const e = estadoConv(c, fr, lg), abierto = c.umbral === null || e.abierto || e.conf >= c.umbral;
      try {
        const raw = (await llm([{role: 'system', content: promptPersona(c, lg, abierto, e.conf)}, ...hist], {max: 300})).trim().replace(/^["«“]+|["»”]+$/g, '').replace(new RegExp('^' + nombre.split(' ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*:\\s*', 'i'), '');
        if (revisaRespuestaIA(c, raw, lg, abierto).ok) resp = raw; else { resp = respuestaLocal(c, fr, lg); filtrado = true; }
      } catch (er) { resp = respuestaLocal(c, fr, lg); toast(er.message + ' · ' + t('Respuesta del guion.'), 7000); }
    } else { $('preg').value = ''; cons.turnos.push({de: 'est', txt}); resp = respuestaLocal(c, fr, lg); }
    cons.turnos.push({de: 'pac', txt: resp, filtrado}); S.esEjemplo = false; await guardaYa();
    if (cons !== S.cons) return;   // se abrió otra conversación mientras contestaba
    if (cons.fin) { const a = analizaConv(c, cons.turnos, lg), reg = S.consultas.find(x => x.ts === cons.reg); if (reg) Object.assign(reg, registroDe(cons, c, a, cons.reg)); }
    pintaChat(); pintaConfianza(); habla(resp, c); estadoCons();
  } finally { ocupado = false; if (S.cons) updMic(); }
}
function finConsulta(agotado = false) {
  if (!S.cons || S.cons.fin) return;
  if (!S.cons.turnos.length && !agotado) return;
  clearInterval(_reloj); try { rec && escuchando && rec.stop(); } catch {}
  S.cons.fin = true; S.cons.agotado = !!agotado; S.cons.dur = Math.round((Date.now() - S.cons.t0) / 1000);
  const c = casoCons(), a = analizaConv(c, S.cons.turnos, S.cons.lang), ts = Date.now();
  S.cons.reg = ts; S.consultas.push(registroDe(S.cons, c, a, ts));
  registra({tipo: 'conv', caso: S.cons.caso, visita: S.cons.visita || 1, hechas: a.hechas.length, de: a.total, conf: Math.round(a.conf)});
  try { window.speechSynthesis && speechSynthesis.cancel(); } catch {}
  if (agotado) toast(t('Se acabó el tiempo de la estación.'), 6000);
  pintaConsulta(); $('consFb').scrollIntoView({behavior: 'smooth'});
}
$('btnFin').onclick = () => finConsulta(false);
$('btnReinicia').onclick = () => { if (!S.cons) return; const c = S.cons; S.cons = {...c, t0: Date.now(), dur: 0, agotado: false, lang: LANG, turnos: [], fin: false, fb: null, auto: null, reg: null}; S.esEjemplo = false; guarda(); pintaConsulta(); $('preg').focus(); };

/* dictado por voz reutilizable para los cuadros de texto (cierre, tutor oral) */
let _dictado = null;
function dicta(boton, campo, lang) {
  if (!SR) return toast(t('Tu navegador no transcribe la voz (prueba Chrome o Edge). Puedes escribir la pregunta.'), 7000);
  if (_dictado) { try { _dictado.stop(); } catch {} return; }
  const base = campo.value.trim() ? campo.value.trim() + ' ' : ''; let fin = '';
  _dictado = new SR(); _dictado.lang = LOCALE[lang]; _dictado.interimResults = true; _dictado.continuous = true;
  _dictado.onresult = e => { let inter = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) fin += r[0].transcript + ' '; else inter += r[0].transcript; } campo.value = (base + fin + inter).trim(); };
  _dictado.onend = () => { _dictado = null; boton.classList.remove('fa-rec'); boton.setAttribute('aria-pressed', 'false'); campo.dispatchEvent(new Event('input')); };
  _dictado.onerror = () => {};
  try { _dictado.start(); boton.classList.add('fa-rec'); boton.setAttribute('aria-pressed', 'true'); } catch { _dictado = null; }
}
const micBtn = (id, lbl) => `<button class="btn btn-ghost btn-sm" id="${id}" type="button" aria-pressed="false">${ico('mic')} ${esc(lbl)}</button>`;

const EST_TXT = {si: '✓', parcial: '~', no: '○'};
function pintaFb() {
  if (!S.cons || !S.cons.fin) { $('consFb').innerHTML = ''; return; }
  const c = casoCons(), lg = S.cons.lang, a = analizaConv(c, S.cons.turnos, lg), p = PROTOCOLOS[c.prot], fb = S.cons.fb, todas = conductasDe(c);
  /* 1) primero, la autoevaluación: qué cree haber hecho */
  if (!S.cons.auto) {
    $('consFb').innerHTML = `<h3>${esc(t('Antes de ver el análisis: ¿qué crees que has hecho?'))}</h3><p>${esc(t('Marca las conductas que crees que han aparecido. Compararlo con lo que detecta el código te dice cuánto te conoces como comunicador.'))}</p>
      <div class="fa-fases">${p.fases.map(f => `<fieldset class="fa-auto"><legend>${esc(L(f))}</legend>${f.c.map(id => `<label class="fa-chk"><input type="checkbox" value="${id}" data-auto> <span>${esc(L(COND[id]))}</span></label>`).join('')}</fieldset>`).join('')}</div>
      <div class="actions"><button class="btn btn-primary" id="btnAuto" type="button">${ico('check')} ${esc(t('Comparar y ver el análisis'))}</button><button class="btn btn-ghost btn-sm" id="btnSinAuto" type="button">${esc(t('Ver el análisis sin autoevaluarme'))}</button></div>`;
    $('btnAuto').onclick = () => { const creo = $$('[data-auto]').filter(x => x.checked).map(x => x.value), z = calibra(creo, a.hechas, todas); S.cons.auto = {creo}; registra({tipo: 'auto', caso: S.cons.caso, coincide: z.coincide, de: z.total}); pintaFb(); };
    $('btnSinAuto').onclick = () => { S.cons.auto = {omitido: true}; guarda(); pintaFb(); };
    return;
  }
  const cp = competencias(c, a, S.cons), falta = criticosDe(c, a.hechas), ev = S.cons.visita === 2 ? S.cons.evInfo : null, z = S.cons.auto.creo ? calibra(S.cons.auto.creo, a.hechas, todas) : null;
  const nom = ids => ids.map(id => L(COND[id])).join('; ');
  $('consFb').innerHTML = `<h3>${esc(t('Análisis de la conversación'))} <span class="fa-chip ${a.hechas.length / a.total >= 0.7 ? 'ok' : 'aviso'}">${esc(t('{0} de {1} conductas', a.hechas.length, a.total))}</span></h3>
    ${ev ? `<div class="${ev.tipo === 'bien' ? 'okbox' : 'aviso'}" style="display:block"><b>${esc(ev.tipo === 'bien' ? t('Por qué ha ido bien') : t('Por qué ha ido así'))}</b><br>${esc(ev.tipo === 'bien' ? t('En la primera conversación te contó lo que le importaba y dejasteis claro cómo seguir.') : [ev.faltan.length ? t('En la primera conversación faltó: {0}.', nom(ev.faltan)) : '', ev.cerrado ? t('Le preguntaste qué le preocupaba, pero sin confianza suficiente para contártelo.') : ''].filter(Boolean).join(' '))}</div>` : ''}
    ${falta.length ? `<div class="fa-critico" role="alert"><b>${esc(t('Ha faltado lo imprescindible: {0}', nom(falta)))}</b> ${esc(L(c.critTxt))}</div>` : ''}
    ${c.umbral !== null ? `<div class="${a.abierto ? 'okbox' : 'fa-clave'}" style="display:block"><b>${esc(a.abierto ? t('Te contó lo que más le importaba') : t('No te contó lo que más le importaba'))}</b><br>${a.abierto ? esc(L(c.clave)) : `${esc(a.hechas.includes('preocup') ? t('Se lo preguntaste, pero en ese momento no había confianza suficiente.') : t('No llegaste a preguntárselo.'))} <details class="fa-det"><summary>${esc(t('Ver qué era'))}</summary><p>${esc(L(c.clave))}</p></details>`}</div>` : ''}
    <h4>${esc(t('Frase a frase'))}</h4><ol class="fa-pasos">${S.cons.turnos.filter(x => x.de === 'est').map((x, i) => { const q = a.pasos[i]; return `<li><p>${esc(x.txt)}</p><div>${q.cs.map(id => `<span class="fa-chip ok">${esc(L(COND[id]))}</span>`).join(' ')} ${q.bs.map(id => `<span class="fa-chip mal">${esc(L(BARR[id]))}</span>`).join(' ')}${!q.cs.length && !q.bs.length ? `<span class="fa-chip">${esc(t('sin conducta reconocida'))}</span>` : ''} <small class="muted">${esc(t('Confianza: {0}', Math.round(q.conf)))}</small></div></li>`; }).join('')}</ol>
    <h4>${esc(t('El protocolo: {0}', L(p)))}</h4><div class="fa-fases">${p.fases.map(f => `<div><h4>${esc(L(f))}</h4><ul class="fa-ul">${f.c.map(id => `<li class="${a.hechas.includes(id) ? 'si' : 'no'}">${a.hechas.includes(id) ? '✓' : '○'} ${esc(L(COND[id]))}${c.crit.includes(id) ? ` <span class="fa-chip aviso">${esc(t('imprescindible'))}</span>` : ''}</li>`).join('')}</ul></div>`).join('')}</div>
    ${z ? `<h4>${esc(t('Tu autoevaluación coincide en {0} de {1}', z.coincide, z.total))}</h4><p>${esc([z.creiaSi.length ? t('Creías haberlo hecho y el código no lo ha encontrado: {0}.', nom(z.creiaSi)) : '', z.creiaNo.length ? t('Lo hiciste sin darte cuenta: {0}.', nom(z.creiaNo)) : ''].filter(Boolean).join(' ') || t('Ves tu conversación igual que el código.'))}</p>` : ''}
    <h4>${esc(t('Competencias (lista de verificación tipo ECOE)'))}</h4>
    <div class="table-wrap"><table class="fa-comp"><tbody>${COMPETENCIAS.filter(x => cp[x.id].est).map(x => `<tr class="${cp[x.id].est}"><td aria-hidden="true">${EST_TXT[cp[x.id].est]}</td><th scope="row">${esc(L(x))}</th><td>${esc({si: t('conseguido'), parcial: t('en parte'), no: t('pendiente')}[cp[x.id].est])}</td><td class="muted">${esc(cp[x.id].det)}</td></tr>`).join('')}</tbody></table></div>
    <p class="help">${esc(t('Detección por palabras clave: orienta tu práctica, no es una nota. Una frase poco habitual puede no reconocerse.'))}</p>
    <h4>${esc(t('Lo que este caso quiere enseñar'))}</h4><ul class="fa-ul">${L(c.docente).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    ${VISITA2[S.cons.caso] && (S.cons.visita || 1) === 1 ? `<div class="actions"><button class="btn btn-primary" id="btnVis2" type="button">${ico('calendar')} ${esc(t('Ver cómo vuelve semanas después'))}</button></div>` : ''}
    <h4>${esc(t('Comentario de la IA (opcional)'))}</h4>
    ${fb ? pintaComentario(fb) : `<p class="help">${esc(t('Con tu clave, la IA comenta tu conversación citando tus propias palabras; el código comprueba cada cita. No pone notas.'))}</p><div class="actions"><button class="btn btn-ghost" id="btnComIA" type="button">${ico('sparkles')} ${esc(t('Pedir comentario'))}</button></div>`}`;
  if ($('btnComIA')) $('btnComIA').onclick = comentarioIA;
  if ($('btnVis2')) $('btnVis2').onclick = () => abreCaso(S.cons.caso, 2);
}
/* limpia una lista de la IA: sin notas y con la cita comprobada contra lo que dijo o escribió la persona */
function limpiaLista(arr, mio, cuenta) {
  return (Array.isArray(arr) ? arr : []).map(x => ({texto: String((x && x.texto) || '').trim(), cita: String((x && x.cita) || '').trim()})).filter(x => x.texto)
    .filter(x => { if (pareceNota(x.texto)) { cuenta.n++; return false; } return true; }).map(x => ({...x, ok: !x.cita || esFiel(mio, x.cita)})).slice(0, 5);
}
function pintaComentario(fb) {
  const li = x => `<li>${x.ok ? '✓' : '⚠'} ${esc(x.texto)}${x.cita ? `<br><small class="muted">${x.ok ? '«' + esc(x.cita) + '»' : esc(t('La cita no aparece en lo que dijiste: tómalo con cautela.'))}</small>` : ''}</li>`;
  return `<p><b>${esc(t('Lo que hiciste bien'))}</b></p><ul class="fa-ul">${fb.fortalezas.map(li).join('') || '<li>—</li>'}</ul><p><b>${esc(t('Qué mejorar'))}</b></p><ul class="fa-ul">${fb.mejoras.map(li).join('') || '<li>—</li>'}</ul>${fb.quitados ? `<div class="aviso">${esc(t('Se han quitado {0} frase(s) del comentario porque ponían una nota: la IA no califica.', fb.quitados))}</div>` : ''}`;
}
async function comentarioIA() {
  if (!pideClave()) return;
  const cons = S.cons, c = casoCons(), a = analizaConv(c, cons.turnos, cons.lang), suyas = frasesEst().join('\n');
  const dialogo = cons.turnos.map(x => (x.de === 'est' ? 'ESTUDIANTE: ' + scrub(x.txt).t : 'PERSONA: ' + x.txt)).join('\n');
  if (!(await pideEnvio(dialogo, 0))) return;
  $('btnComIA').disabled = true; $('btnComIA').innerHTML = '<span class="spin"></span> ' + esc(t('Analizando…'));
  try {
    const raw = await llmJSON([{role: 'system', content: 'Eres profesor de Técnicas de Comunicación en Medicina y das feedback formativo sobre conversaciones simuladas. Respondes SOLO con JSON válido.'}, {role: 'user', content:
`Comenta la conversación de un estudiante con una persona simulada (${c.nombre.es}; ${c.rol.es}). Protocolo: ${PROTOCOLOS[c.prot].es}. El código ya ha detectado conductas; no las recuentes, úsalas como dato.
Conductas detectadas: ${a.hechas.map(id => COND[id].es).join('; ') || 'ninguna'}
Conductas no detectadas: ${a.faltan.map(id => COND[id].es).join('; ') || 'ninguna'}
Frases que cerraron la conversación: ${a.barr.map(id => BARR[id].es).join('; ') || 'ninguna'}
Devuelve SOLO este JSON: {"fortalezas":[{"texto":"…","cita":"fragmento LITERAL de lo que dijo el ESTUDIANTE"}],"mejoras":[{"texto":"… con una frase alternativa que podría haber dicho","cita":"fragmento literal del estudiante, o vacío si es algo que no hizo"}]}
De 2 a 4 elementos en cada lista. Sé concreto y amable. No pongas nota, puntuación ni porcentaje. ${INSTR_IDIOMA()}

DIÁLOGO:
${dialogo}`}], {max: 1500}), cu = {n: 0};
    cons.fb = {fortalezas: limpiaLista(raw.fortalezas, suyas, cu), mejoras: limpiaLista(raw.mejoras, suyas, cu), quitados: cu.n}; await guardaYa(); pintaFb();
  } catch (e) { toast(e.message, 8000); pintaFb(); }
}

/* ── 3 · tutor oral: preguntas cortas; se explica en voz alta y el código comprueba las ideas clave ── */
const oralesHechos = () => [...new Set(Object.values(S.orales || {}).flat())].filter(id => ORAL[id]);
function nuevaOral() { S.orales = S.orales || {}; S.oral = {item: siguienteOral(S.oralRa || '', oralesHechos()), txt: '', res: null, fb: null, rep: '', fb2: null}; guarda(); }
function pintaTutor() {
  if (!S.oral || !ORAL[S.oral.item]) nuevaOral();
  const o = S.oral, q = ORAL[o.item], hechos = oralesHechos();
  $('tutorSel').innerHTML = `<div class="fa-row"><div class="field" style="flex:1 1 260px;margin:0"><label for="oralRa">${esc(t('Unidad docente'))}</label><select id="oralRa"><option value="">${esc(t('Todas las unidades'))}</option>${CURR.ra.map(r => `<option value="${r.id}"${r.id === (S.oralRa || '') ? ' selected' : ''}>${esc(r.u + ' · ' + L(UNI(r.u)))} (${ORALES.filter(x => x.ra === r.id).length})</option>`).join('')}</select></div><span class="fa-chip">${esc(t('{0} de {1} preguntas trabajadas', hechos.length, ORALES.length))}</span></div>`;
  $('oralRa').onchange = () => { S.oralRa = $('oralRa').value; nuevaOral(); pintaTutor(); };
  const li = z => `<li>${z.ok === false ? '⚠' : '✓'} ${esc(z.texto)}${z.cita ? `<br><small class="muted">${z.ok ? '«' + esc(z.cita) + '»' : esc(t('La cita no aparece en lo que dijiste: tómalo con cautela.'))}</small>` : ''}</li>`;
  const fbHtml = f => `<p><b>${esc(t('Lo que está bien'))}</b></p><ul class="fa-ul">${f.bien.map(li).join('') || '<li>—</li>'}</ul><p><b>${esc(t('Lo que falta o hay que precisar'))}</b></p><ul class="fa-ul">${f.falta.map(z => `<li>○ ${esc(z.texto)}</li>`).join('') || '<li>—</li>'}</ul>${f.quitados ? `<div class="aviso">${esc(t('Se han quitado {0} frase(s) del comentario porque ponían una nota: la IA no califica.', f.quitados))}</div>` : ''}`;
  const n = o.res ? o.res.filter(x => x.ok).length : 0;
  $('tutorCard').innerHTML = `<p class="fa-tags"><span class="fa-chip">${esc('U' + (+q.ra) + ' · ' + L(UNI('U' + (+q.ra))))}</span> <span class="fa-chip">${esc(t('Pregunta {0} de {1}', ORALES.indexOf(q) + 1, ORALES.length))}</span>${hechos.includes(q.id) ? ` <span class="fa-chip ok">${esc(t('ya trabajada'))}</span>` : ''}</p>
    <h3 class="fa-q" id="oralQ" tabindex="-1">${esc(L(q.q))}</h3>
    <p class="help">${esc(t('Responde en voz alta (o escribe) en dos o tres frases, como en un examen oral. Después, el código comprueba qué ideas clave has dicho.'))}</p>
    <div class="field"><label for="oralTxt">${esc(t('Tu respuesta'))}</label><textarea id="oralTxt" rows="4" ${o.res ? 'readonly' : ''}>${esc(o.txt)}</textarea></div>
    ${o.res ? '' : `<div class="actions">${micBtn('oralMic', t('Responder en voz alta'))}<button class="btn btn-primary" id="oralCheck" type="button">${ico('check')} ${esc(t('Comprobar'))}</button><button class="btn btn-ghost" id="oralIA" type="button">${ico('sparkles')} ${esc(t('Comprobar y pedir feedback a la IA'))}</button></div>`}
    ${o.res ? `<h4>${esc(t('Ideas clave: {0} de {1}', n, o.res.length))}</h4><ul class="fa-ul">${o.res.map(x => `<li class="${x.ok ? 'si' : 'no'}">${x.ok ? '✓' : '○'} ${esc(L(q.ideas.find(i => i.id === x.id)))}</li>`).join('')}</ul>
      <p class="help">${esc(t('Detección por palabras clave: orientativa. Una idea dicha con otras palabras puede no reconocerse.'))}</p>
      <div class="okbox" style="display:block"><b>${esc(t('Respuesta de referencia'))}:</b> ${esc(L(q.a))}</div>` : ''}
    ${o.fb ? `<h4>${esc(t('Comentario del tutor (IA)'))}</h4>${fbHtml(o.fb)}` : ''}
    ${o.fb && o.fb.repregunta ? `<div class="card fa-sub"><p><b>${esc(t('Pregunta de seguimiento del tribunal'))}</b></p><p>${esc(o.fb.repregunta)}</p>${o.fb2 ? `<p class="muted">${esc(o.rep)}</p>${fbHtml(o.fb2)}` : `<div class="field"><label for="oralRep">${esc(t('Tu respuesta'))}</label><textarea id="oralRep" rows="3">${esc(o.rep)}</textarea></div><div class="actions">${micBtn('repMic', t('Responder en voz alta'))}<button class="btn btn-primary" id="oralRepIA" type="button">${esc(t('Enviar respuesta'))}</button></div>`}</div>` : ''}
    ${o.res ? `<div class="actions">${o.fb ? '' : `<button class="btn btn-ghost" id="oralIA2" type="button">${ico('sparkles')} ${esc(t('Feedback de la IA'))}</button>`}<button class="btn btn-ghost" id="oralOtra" type="button">${esc(t('Intentarlo de nuevo'))}</button><button class="btn btn-primary" id="oralSig" type="button">${ico('right')} ${esc(t('Siguiente pregunta'))}</button></div>` : ''}`;
  const tx = $('oralTxt'); tx.oninput = () => { o.txt = tx.value; guarda(); };
  if ($('oralMic')) $('oralMic').onclick = () => dicta($('oralMic'), tx, LANG);
  if ($('oralCheck')) $('oralCheck').onclick = () => compruebaOral() && pintaTutor();
  if ($('oralIA')) $('oralIA').onclick = () => { if (compruebaOral()) tutorIA(false); };
  if ($('oralIA2')) $('oralIA2').onclick = () => tutorIA(false);
  if ($('oralRep')) { $('oralRep').oninput = () => { o.rep = $('oralRep').value; guarda(); }; $('repMic').onclick = () => dicta($('repMic'), $('oralRep'), LANG); $('oralRepIA').onclick = () => tutorIA(true); }
  if ($('oralOtra')) $('oralOtra').onclick = () => { S.oral = {item: o.item, txt: '', res: null, fb: null, rep: '', fb2: null}; guarda(); pintaTutor(); $('oralTxt').focus(); };
  if ($('oralSig')) $('oralSig').onclick = () => { nuevaOral(); pintaTutor(); $('oralQ').focus(); };
}
/* el código comprueba las ideas clave y registra el evento (es lo que evalúa el panel del profesorado) */
function compruebaOral() {
  const o = S.oral, q = ORAL[o.item];
  if (!o.txt.trim()) { toast(t('Explica primero tu razonamiento: es lo que fija el aprendizaje.')); return false; }
  o.res = evaluaOral(o.item, o.txt, LANG);
  const n = o.res.filter(x => x.ok).length;
  registra({tipo: 'oral', item: o.item, ra: q.ra, ideas: n, de: o.res.length, ia: false});
  const ra = q.ra; S.orales[ra] = [...new Set([...(S.orales[ra] || []), o.item])];
  guarda(); return true;
}
async function tutorIA(seguimiento) {
  const o = S.oral, q = ORAL[o.item], mio = seguimiento ? o.rep : o.txt;
  if (!mio.trim()) return toast(t('Explica primero tu razonamiento: es lo que fija el aprendizaje.'));
  if (!pideClave()) { pintaTutor(); return; }
  const sc = scrub(mio);
  if (!(await pideEnvio(sc.t, sc.n || 0))) { pintaTutor(); return; }
  pintaTutor();
  const btn = seguimiento ? $('oralRepIA') : ($('oralIA2') || $('oralIA')); if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span> ' + esc(t('Analizando…')); }
  try {
    const raw = await llmJSON([{role: 'system', content: 'Eres profesor de Técnicas de Comunicación en Medicina y haces de tribunal de examen oral formativo. Respondes SOLO con JSON válido.'}, {role: 'user', content:
`Un estudiante de 4.º de Medicina responde en voz alta a una pregunta corta de examen oral.
Unidad: ${L(UNI(RA(q.ra).u))}. Objetivo de la guía: ${OBJ(q.obj).lit}
Pregunta: ${q.q.es}
Respuesta de referencia: ${q.a.es}
Ideas clave: ${q.ideas.map(i => i.es).join('; ')}
${seguimiento ? `Pregunta de seguimiento que le hiciste: ${o.fb.repregunta}\n` : ''}
Devuelve SOLO este JSON: {"bien":[{"texto":"…","cita":"fragmento LITERAL de lo que dijo el estudiante"}],"falta":[{"texto":"idea que falta o error que corregir"}]${seguimiento ? '' : ',"repregunta":"una pregunta breve de seguimiento, como haría un tribunal, que le obligue a razonar el punto más débil"'}}
De 1 a 4 elementos en cada lista. Corrige con claridad cualquier error conceptual. Sé concreto y amable. No pongas nota, puntuación ni porcentaje. ${INSTR_IDIOMA()}

RESPUESTA DEL ESTUDIANTE:
${sc.t}`}], {max: 1400});
    let quitados = 0;
    const lim = arr => (Array.isArray(arr) ? arr : []).map(z => ({texto: String(z.texto || '').trim(), cita: String(z.cita || '').trim()})).filter(z => z.texto).filter(z => { if (pareceNota(z.texto)) { quitados++; return false; } return true; }).slice(0, 5);
    const bien = lim(raw.bien).map(z => ({...z, ok: !z.cita || esFiel(mio, z.cita)})), falta = lim(raw.falta);
    const rep = String(raw.repregunta || '').trim();
    const f = {bien, falta, quitados, repregunta: !seguimiento && rep && !pareceNota(rep) ? rep : ''};
    if (seguimiento) o.fb2 = f; else o.fb = f;
    await guardaYa(); pintaTutor();
  } catch (e) { toast(e.message, 8000); pintaTutor(); }
}

/* ── 4 · taller ── */
function pintaTaller() { pintaTexto(); pintaRiesgo(); pintaReto(); }
function pintaTexto() {
  const id = TEXTO[S.textoSel] ? S.textoSel : 'paciente', x = TEXTO[id], txt = S.textos[id] || '';
  $('txTabs').innerHTML = TEXTOS.map(z => `<button class="fa-tab" type="button" role="tab" aria-selected="${z.id === id}" data-tx="${z.id}">${esc(L(z))}</button>`).join('');
  $$('[data-tx]').forEach(b => b.onclick = () => { S.textoSel = b.dataset.tx; guarda(); pintaTexto(); $$('[data-tx]').find(z => z.dataset.tx === S.textoSel).focus(); });
  $('txTarea').textContent = L(x.tarea);
  if ($('txTexto').value !== txt) $('txTexto').value = txt;
  $('txMalo').textContent = L(x.malo); pintaChecks();
}
function pintaChecks() {
  const id = TEXTO[S.textoSel] ? S.textoSel : 'paciente', txt = S.textos[id] || '', r = revisaTexto(id, txt, LANG), ok = r.filter(z => z.ok).length, visto = S.textoVisto[id];
  const lg = id === 'paciente' ? legibilidad(txt, LANG) : null, jg = id === 'paciente' ? jergaEn(txt, LANG) : [];
  $('txOut').innerHTML = !visto ? `<p class="empty">${esc(t('Escribe tu versión y pulsa «Comprobar». A partir de ahí, la lista se actualiza mientras corriges.'))}</p>`
    : `<h4>${esc(t('{0} de {1} comprobaciones', ok, r.length))}</h4><ul class="fa-ul fa-lista">${r.map(z => `<li class="${z.ok ? 'si' : 'no'}">${z.ok ? '✓' : '○'} ${esc(L(TEXTO[id].checks.find(k => k.id === z.id)))}</li>`).join('')}</ul>
      ${lg ? `<div class="fa-legi"><b>${esc(t('Legibilidad: {0} ({1})', dec(lg.v, 0), t(BANDA[lg.banda])))}</b><div class="fa-conf"><i style="width:${Math.max(2, Math.min(100, lg.v))}%;--c:${lg.ok ? '#0E7C6B' : '#A86B00'}"></i><u style="left:${LEGIB[LANG].meta}%"></u></div><small class="muted">${esc(t('Frases de {0} palabras de media. Para pacientes se recomienda {1} o más.', dec(lg.asl), LEGIB[LANG].meta))}</small></div>` : id === 'paciente' ? `<p class="help">${esc(t('Hacen falta al menos 20 palabras para calcular la legibilidad.'))}</p>` : ''}
      ${jg.length ? `<p><b>${esc(t('Palabras que puedes cambiar'))}</b></p><ul class="fa-ul">${jg.map(z => `<li>${esc(z.w)} → <b>${esc(z.alt)}</b></li>`).join('')}</ul>` : ''}
      <p class="help">${esc(t('Son reglas de forma: comprueban si algo aparece, no si es cierto ni si está bien dicho.'))}</p>`;
}
$('txTexto').addEventListener('input', () => { S.textos[S.textoSel] = $('txTexto').value; guarda(); if (S.textoVisto[S.textoSel]) pintaChecks(); });
$('btnTx').onclick = () => {
  const txt = S.textos[S.textoSel] || ''; if (palabrasDe(txt).length < 5) return toast(t('Escribe primero tu versión.'));
  const r = revisaTexto(S.textoSel, txt, LANG); S.textoVisto[S.textoSel] = true; registra({tipo: 'texto', sub: S.textoSel, ok: r.filter(z => z.ok).length, de: r.length}); pintaChecks();
};
$('btnTxMalo').onclick = () => { if ((S.textos[S.textoSel] || '').trim() && !confirm(t('Se sustituirá lo que has escrito. ¿Continuar?'))) return; S.textos[S.textoSel] = L(TEXTO[S.textoSel].malo); guarda(); pintaTexto(); $('txTexto').focus(); };
/* comunicación del riesgo: 100 personas dibujadas */
function rejilla(n, evit, etq) {
  let g = ''; const N = Math.round(n), M = Math.round(n + evit);
  for (let i = 0; i < 100; i++) g += `<circle cx="${10 + (i % 10) * 20}" cy="${10 + Math.floor(i / 10) * 20}" r="7.5" class="${i < N ? 'ev' : i < M ? 'sal' : ''}"/>`;
  return `<figure><svg viewBox="0 0 200 200" role="img" aria-label="${esc(etq)}" class="fa-cien">${g}</svg><figcaption>${esc(etq)}</figcaption></figure>`;
}
function pintaRiesgo() {
  if (document.activeElement !== $('rA')) $('rA').value = S.riesgo.a; if (document.activeElement !== $('rB')) $('rB').value = S.riesgo.b;
  const r = riesgo(Number(String($('rA').value).replace(',', '.')), String($('rB').value).trim() === '' ? NaN : Number(String($('rB').value).replace(',', '.')));
  if (!r) { $('rOut').innerHTML = `<p class="aviso">${esc(t('Escribe dos números entre 0 y 100. El primero, mayor que 0.'))}</p>`; return; }
  const m = r.dif > 0;
  $('rOut').innerHTML = `<div class="fa-riesgo">${rejilla(r.a, 0, t('Sin tratamiento: le ocurre a {0} de cada 100', dec(r.a)))}${rejilla(r.b, Math.max(0, r.dif), t('Con tratamiento: le ocurre a {0} de cada 100', dec(r.b)))}</div>
    ${m ? `<div class="fa-fases"><div class="okbox" style="display:block"><b>${esc(t('Se entiende'))}</b><br>${esc(t('«De cada 100 personas como usted, sin tratamiento le ocurre a {0}; con tratamiento, a {1}. Se libran {2}; a las demás no les cambia nada.»', dec(r.a), dec(r.b), dec(r.dif)))}</div>
      <div class="aviso" style="display:block"><b>${esc(t('Es verdad, pero exagera'))}</b><br>${esc(t('«Reduce el riesgo un {0} %.» No dice de cuánto partía.', dec(r.rel, 0)))}</div></div>
      <p>${esc(t('Hay que tratar a {0} personas para evitar un caso (NNT).', dec(r.nnt, 0)))}</p>` : `<p class="aviso">${esc(r.dif < 0 ? t('Con estos datos, el tratamiento aumenta el riesgo.') : t('Con estos datos, el tratamiento no cambia nada.'))}</p>`}`;
}
['rA', 'rB'].forEach(id => $(id).addEventListener('input', () => { const v = Number(String($(id).value).replace(',', '.')); if (isFinite(v) && $(id).value !== '') { S.riesgo[id === 'rA' ? 'a' : 'b'] = v; guarda(); } pintaRiesgo(); }));
function pintaReto(fb) {
  if (!S.retoSem) S.retoSem = uid('r');
  const r = retoRiesgo(S.retoSem);
  $('retoTxt').textContent = r.tipo === 'abs' ? t('Un folleto dice: «reduce el riesgo un {0} %». Sin tratamiento, el problema le ocurre a {1} de cada 100 personas. Si tratas a {2}, ¿a cuántas se lo evitas?', r.rel, r.base, nf(r.tot)) : t('Un folleto dice: «reduce el riesgo un {0} %». Sin tratamiento, el problema le ocurre a {1} de cada 100 personas. ¿A cuántas hay que tratar para evitar un caso?', r.rel, r.base);
  $('retoFb').innerHTML = fb || (S.retoVer ? `<p class="help">${esc(t('Solución: {0}.', dec(r.sol, 1)))}</p>` : '');
}
$('btnReto').onclick = () => {
  const r = retoRiesgo(S.retoSem), x = compruebaRiesgo(r, $('retoResp').value); if (x.vacio) return toast(t('Escribe un número'));
  registra({tipo: 'reto', sub: r.tipo, ok: x.ok, ...(x.error ? {error: x.error} : {})});
  const pista = {relativo: t('Has usado el porcentaje del folleto como si partiera de 100 casos. Primero calcula cuántas personas lo tendrían sin tratamiento.'), quedan: t('Esas son las que lo tendrán a pesar del tratamiento; se preguntan las que se libran.'), denominador: t('Eso sería de cada 100; aquí se tratan 1.000.'), inverso: t('Eso son los casos evitados de cada 100; el NNT es 100 dividido por ese número.')}[x.error];
  pintaReto(x.ok ? `<div class="okbox">${esc(t('Correcto. Solución: {0}.', dec(r.sol, 1)))}</div>` : `<div class="aviso">${esc(pista || t('No es correcto. Revisa el planteamiento y vuelve a intentarlo.'))}</div><div class="actions"><button class="btn btn-ghost btn-sm" id="btnSol" type="button">${esc(t('Ver la solución'))}</button></div>`);
  if ($('btnSol')) $('btnSol').onclick = () => { S.retoVer = true; guarda(); pintaReto(); };
};
$('btnRetoNuevo').onclick = () => { S.retoSem = uid('r'); S.retoVer = false; $('retoResp').value = ''; guarda(); pintaReto(); $('retoResp').focus(); };
$('retoResp').addEventListener('keydown', e => { if (e.key === 'Enter') $('btnReto').click(); });

/* ── 5 · defensa del trabajo individual ── */
const nuevaDef = () => ({tema: 'd1', propio: '', guion: {}, dicho: '', seg: 0, limite: 480, res: null, sem: uid('t'), resp: {}, trib: false, rub: {}, fb: null});
let ENS = null;   // ensayo en marcha: {t0, rec, reloj}
function pintaDefensa() {
  if (!S.def) S.def = nuevaDef();
  const d = S.def, tm = TEMAS_DEF.find(x => x.id === d.tema);
  $('dTema').innerHTML = TEMAS_DEF.map(x => `<option value="${x.id}"${x.id === d.tema ? ' selected' : ''}>${esc(x.u + ' · ' + L(x).t)}</option>`).join('') + `<option value="propio"${d.tema === 'propio' ? ' selected' : ''}>${esc(t('El tema que me han asignado'))}</option>`;
  $('dTema').onchange = () => { d.tema = $('dTema').value; guarda(); pintaDefensa(); };
  $('dCaso').innerHTML = tm ? `<p class="fa-situ">${esc(L(tm).c)}</p>` : `<div class="field"><label for="dPropio">${esc(t('Tu tema (caso asignado)'))}</label><input type="text" id="dPropio" value="${esc(d.propio)}"></div>`;
  if ($('dPropio')) $('dPropio').oninput = () => { d.propio = $('dPropio').value; guarda(); };
  $('dGuion').innerHTML = SECC_DEF.map(s => `<div class="field"><label for="g_${s.id}">${esc(L(s))}</label><textarea id="g_${s.id}" rows="2" data-guion="${s.id}">${esc(d.guion[s.id] || '')}</textarea></div>`).join('');
  $$('[data-guion]').forEach(x => x.oninput = () => { d.guion[x.dataset.guion] = x.value; guarda(); });
  $('dLimite').value = String(d.limite); $('dLimite').onchange = () => { d.limite = +$('dLimite').value; guarda(); pintaEnsayo(); };
  if ($('dDicho').value !== d.dicho) $('dDicho').value = d.dicho; $('dDicho').oninput = () => { d.dicho = $('dDicho').value; guarda(); };
  pintaEnsayo(); pintaTribunal(); pintaRubrica(); pintaDefIA();
}
const segEns = () => ENS ? (Date.now() - ENS.t0) / 1000 : S.def.seg;
function pintaEnsayo() {
  const d = S.def, s = segEns();
  $('dReloj').textContent = mmssR(s) + ' / ' + mmssR(d.limite); $('dReloj').classList.toggle('fa-poco', s > d.limite);
  $('dGo').innerHTML = ENS ? `${ico('check')} ${esc(t('Terminar el ensayo'))}` : `${ico('mic')} ${esc(d.res ? t('Ensayar otra vez') : t('Empezar el ensayo'))}`; $('dGo').classList.toggle('fa-rec', !!ENS);
  const r = d.res;
  $('dRes').innerHTML = !r || ENS ? '' : `<div class="fa-kpis"><div><b>${esc(mmssR(r.seg))}</b><span>${esc(t('duración'))}</span></div><div><b>${r.palabras}</b><span>${esc(t('palabras'))}</span></div><div><b>${r.ppm ? nf(r.ppm) : '—'}</b><span>${esc(t('palabras por minuto'))}</span></div><div><b>${r.dichas}/${SECC_DEF.length}</b><span>${esc(t('partes del guion'))}</span></div></div>
    <ul class="fa-ul fa-lista">${r.secc.map(x => `<li class="${x.ok ? 'si' : 'no'}">${x.ok ? '✓' : '○'} ${esc(L(SECC_DEF.find(z => z.id === x.id)))}${x.vacia ? ` <small class="muted">${esc(t('(sin guion)'))}</small>` : ''}</li>`).join('')}</ul>
    ${r.seg > d.limite ? `<p class="aviso">${esc(t('Te has pasado {0}. La guía pide que la exposición sea concreta y no se divague.', mmssR(r.seg - d.limite)))}</p>` : ''}
    ${r.ppm > 170 ? `<p class="aviso">${esc(t('Vas deprisa: más de 170 palabras por minuto cuesta seguirlas.'))}</p>` : ''}
    ${r.mul.length ? `<p>${esc(t('Muletillas: {0}.', r.mul.slice(0, 4).map(x => `«${x.m}» × ${x.n}`).join(', ')))}</p>` : ''}
    <p class="help">${esc(t('El código compara las palabras de tu guion con las que has dicho: orienta sobre lo que te has dejado, no sobre la calidad. Muchos dictados omiten las muletillas.'))}</p>`;
}
function empiezaEnsayo() {
  const d = S.def; d.dicho = ''; $('dDicho').value = ''; d.res = null;
  ENS = {t0: Date.now(), rec: null, reloj: setInterval(() => { if (step !== 5) return acabaEnsayo(); pintaEnsayo(); }, 1000)};
  if (SR) {
    const yo = ENS, lanza = () => {   // el reconocimiento se corta solo en las pausas: se relanza mientras dure el ensayo
      if (ENS !== yo) return; const base = d.dicho.trim() ? d.dicho.trim() + ' ' : ''; let fin = '';
      const r = yo.rec = new SR(); r.lang = LOCALE[LANG]; r.interimResults = true; r.continuous = true;
      r.onresult = e => { if (ENS !== yo) return; let inter = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const z = e.results[i]; if (z.isFinal) fin += z[0].transcript + ' '; else inter += z[0].transcript; } d.dicho = (base + fin + inter).trim(); $('dDicho').value = d.dicho; };
      r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture', 'network'].includes(e.error)) { yo.sinVoz = true; toast(t('No se puede dictar: expón igualmente y escribe después lo que has dicho.'), 7000); } };
      r.onend = () => { if (ENS === yo && !yo.sinVoz) setTimeout(lanza, 250); };
      try { r.start(); } catch {}
    }; lanza();
  } else toast(t('Tu navegador no transcribe la voz: expón igualmente y escribe después lo que has dicho.'), 7000);
  pintaEnsayo();
}
function acabaEnsayo() {
  if (!ENS) return; const d = S.def; d.seg = Math.round(segEns()); clearInterval(ENS.reloj); const r = ENS.rec; ENS = null; try { r && r.stop(); } catch {}
  guardaYa(); if (palabrasDe(d.dicho).length) analizaEns(); else { pintaEnsayo(); toast(t('Escribe lo que has dicho y pulsa «Analizar».'), 6000); }
}
function analizaEns() {
  const d = S.def; d.dicho = $('dDicho').value; if (palabrasDe(d.dicho).length < 5) return toast(t('Escribe lo que has dicho y pulsa «Analizar».'));
  d.res = analizaDefensa(d.guion, d.dicho, d.seg, LANG); registra({tipo: 'defensa', tema: d.tema, dichas: d.res.dichas, de: SECC_DEF.length, seg: d.seg, palabras: d.res.palabras}); pintaEnsayo();
}
$('dGo').onclick = () => ENS ? acabaEnsayo() : empiezaEnsayo();
$('dAnaliza').onclick = () => ENS ? acabaEnsayo() : analizaEns();
$('dAzar').onclick = () => { const o = TEMAS_DEF.filter(x => x.id !== S.def.tema); S.def.tema = o[Math.floor(Math.random() * o.length)].id; guarda(); pintaDefensa(); };
function pintaTribunal() {
  const d = S.def;
  $('dTrib').innerHTML = eligeTribunal(d.sem).map((id, k) => { const p = TRIB[id], v = d.resp[id] || '', n = palabrasDe(v).length;
    return `<div class="field"><label for="q_${id}">${k + 1}. ${esc(L(p))} <span class="fa-chip">${esc(L(CURR.criterios.find(z => z.id === p.c)))}</span></label><textarea id="q_${id}" rows="2" data-trib="${id}">${esc(v)}</textarea><div class="fa-row">${micBtn('m_' + id, t('Responder en voz alta'))}<small class="muted" id="n_${id}">${esc(notaTrib(n))}</small></div></div>`; }).join('') + `<button class="btn btn-ghost btn-sm" id="dOtras" type="button">${ico('refresh')} ${esc(t('Otras preguntas'))}</button>`;
  $$('[data-trib]').forEach(x => { const id = x.dataset.trib; x.oninput = () => { d.resp[id] = x.value; $('n_' + id).textContent = notaTrib(palabrasDe(x.value).length); guarda(); }; $('m_' + id).onclick = () => dicta($('m_' + id), x, LANG); });
  $('dOtras').onclick = () => { d.sem = uid('t'); d.resp = {}; guarda(); pintaTribunal(); };
}
const notaTrib = n => !n ? t('Contesta en menos de 80 palabras.') : n > 80 ? t('{0} palabras: demasiado larga. Contesta solo a lo que se pregunta.', n) : t('{0} palabras: bien de extensión.', n);
function pintaRubrica() {
  const d = S.def, niv = [t('por mejorar'), t('aceptable'), t('bien'), t('muy bien')];
  $('dRub').innerHTML = CURR.criterios.map(c => `<div class="fa-rubr"><label for="r_${c.id}">${esc(L(c))}</label><select id="r_${c.id}" data-rub="${c.id}"><option value="">—</option>${niv.map((x, i) => `<option value="${i + 1}"${d.rub[c.id] === i + 1 ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></div>`).join('');
  const flojos = CURR.criterios.filter(c => d.rub[c.id] === 1 || d.rub[c.id] === 2);
  $('dRubOut').innerHTML = Object.keys(d.rub).length ? `<p class="${flojos.length ? 'help' : 'okbox'}">${esc(flojos.length ? t('Para el próximo ensayo, elige uno solo: {0}.', flojos.map(c => L(c).toLowerCase()).join('; ')) : t('No ves nada flojo: pide a un compañero que la rellene él.'))}</p>` : '';
  $$('[data-rub]').forEach(x => x.onchange = () => { if (x.value) d.rub[x.dataset.rub] = +x.value; else delete d.rub[x.dataset.rub]; guarda(); const id = x.id; pintaRubrica(); $(id).focus(); });
}
function pintaDefIA() {
  const f = S.def.fb;
  $('dIA').innerHTML = f ? `${pintaComentario(f)}${f.preguntas.length ? `<p><b>${esc(t('Tres preguntas más para tu tribunal'))}</b></p><ol class="fa-ul">${f.preguntas.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}<div class="actions"><button class="btn btn-ghost btn-sm" id="btnDefIA" type="button">${ico('refresh')} ${esc(t('Pedir otro comentario'))}</button></div>`
    : `<p class="help">${esc(t('Con tu clave, la IA lee tu guion y tus respuestas, los comenta citando tus palabras y te hace tres preguntas a medida. No escribe tu trabajo ni pone nota.'))}</p><div class="actions"><button class="btn btn-ghost" id="btnDefIA" type="button">${ico('sparkles')} ${esc(t('Pedir comentario'))}</button></div>`;
  $('btnDefIA').onclick = defensaIA;
}
async function defensaIA() {
  const d = S.def, tm = TEMAS_DEF.find(x => x.id === d.tema), tema = tm ? `${tm.es.t}. ${tm.es.c}` : scrub(d.propio).t;
  const partes = [...SECC_DEF.map(s => [s.es, d.guion[s.id]]), ...eligeTribunal(d.sem).map(id => ['Pregunta del tribunal: ' + TRIB[id].es, d.resp[id]])].filter(([, v]) => (v || '').trim());
  if (partes.reduce((n, [, v]) => n + palabrasDe(v).length, 0) < 15) return toast(t('Escribe primero el guion.'));
  if (!pideClave()) return;
  const mio = partes.map(([, v]) => v).join('\n'), sc = scrub(partes.map(([k, v]) => `[${k}]\n${v}`).join('\n\n'));
  if (!(await pideEnvio(sc.t, sc.n || 0))) return;
  $('btnDefIA').disabled = true; $('btnDefIA').innerHTML = '<span class="spin"></span> ' + esc(t('Analizando…'));
  try {
    const raw = await llmJSON([{role: 'system', content: 'Eres miembro de un tribunal académico formativo de Técnicas de Comunicación en Medicina. Respondes SOLO con JSON válido.'}, {role: 'user', content:
`Un estudiante de 4.º de Medicina prepara la defensa pública de su análisis de caso. Tema: ${tema}
Criterios de la guía docente: ${CURR.criterios.map(c => c.es).join('; ')}.
Devuelve SOLO este JSON: {"fortalezas":[{"texto":"…","cita":"fragmento LITERAL del estudiante"}],"mejoras":[{"texto":"qué punto es débil y qué debería pensar, SIN redactarlo por él","cita":"fragmento literal, o vacío"}],"preguntas":["…","…","…"]}
De 2 a 4 elementos en cada lista y 3 preguntas exigentes pero justas sobre SU propuesta. No reescribas su trabajo. No pongas nota, puntuación ni porcentaje. ${INSTR_IDIOMA()}

GUION Y RESPUESTAS DEL ESTUDIANTE:
${sc.t}`}], {max: 1500}), cu = {n: 0};
    d.fb = {fortalezas: limpiaLista(raw.fortalezas, mio, cu), mejoras: limpiaLista(raw.mejoras, mio, cu), preguntas: (Array.isArray(raw.preguntas) ? raw.preguntas : []).map(x => String(x).trim()).filter(x => x && !pareceNota(x)).slice(0, 3), quitados: cu.n};
    registra({tipo: 'defIA', tema: d.tema}); pintaDefIA();
  } catch (e) { toast(e.message, 8000); pintaDefIA(); }
}

/* ── 6 · progreso ── */
function pintaProgreso() {
  const m = modelo(S.eventos), nE = tp => S.eventos.filter(e => e.tipo === tp).length, resp = S.eventos.filter(e => e.tipo === 'resp'), ok = resp.filter(e => e.ok).length;
  $('progDom').innerHTML = `<div class="fa-kpis"><div><b>${S.consultas.length}</b><span>${esc(t('conversaciones'))}</span></div><div><b>${S.consultas.filter(c => c.abierto).length}</b><span>${esc(t('te contaron lo importante'))}</span></div><div><b>${resp.length}</b><span>${esc(t('respuestas'))}</span></div><div><b>${resp.length ? esc(pct(ok / resp.length)) : '—'}</b><span>${esc(t('aciertos'))}</span></div><div><b>${nE('oral')}</b><span>${esc(t('explicaciones orales'))}</span></div><div><b>${nE('texto')}</b><span>${esc(t('textos comprobados'))}</span></div><div><b>${nE('defensa')}</b><span>${esc(t('ensayos de defensa'))}</span></div></div>
    <div class="table-wrap"><table><thead><tr><th>${esc(t('Unidad'))}</th><th>${esc(t('Conversaciones'))}</th><th>${esc(t('Respuestas'))}</th><th>${esc(t('Dominio'))}</th></tr></thead><tbody>${CURR.ra.map(r => { const cs = CASOS.filter(c => c.u === r.id); return `<tr><td><b>${r.u}</b> · ${esc(raTxt(r))}</td><td>${cs.filter(c => regV1(c.id)).length}/${cs.length}</td><td>${m.nRa[r.id]}</td><td class="fa-domcell">${barra(m.dom[r.id])}</td></tr>`; }).join('')}</tbody></table></div>`;
  const ob = porObjetivo(S.eventos), hechos = new Set(S.consultas.map(c => c.caso));
  $('progObj').innerHTML = `<h3>${esc(t('Los 22 objetivos de la guía'))}</h3><details class="fa-det"><summary>${esc(t('Ver qué has practicado de cada uno'))}</summary><div class="table-wrap"><table><thead><tr><th>${esc(t('Objetivo'))}</th><th>${esc(t('Aciertos'))}</th><th>${esc(t('Conversaciones'))}</th></tr></thead><tbody>${CURR.objetivos.map(o => { const cs = CASOS.filter(c => c.obj.includes(o.id)); return `<tr><td><b>${o.id}</b> ${esc(objTxt(o))}</td><td>${ob[o.id].total ? ob[o.id].ok + '/' + ob[o.id].n : '—'}</td><td>${cs.map(c => `<span class="fa-chip${hechos.has(c.id) ? ' ok' : ''}">${esc(L(c.nombre))}</span>`).join(' ') || '—'}</td></tr>`; }).join('')}</tbody></table></div></details>`;
  $('fCon').value = S.notas.continua ?? ''; $('fDef').value = S.notas.defensa ?? '';
  calcFinal(false); pintaMiEval(); pintaEntrega();
}
function calcFinal(guardar = true) {
  const v = {continua: $('fCon').value, defensa: $('fDef').value}; if (guardar) { S.notas = v; guardaYa(); }
  if (Object.values(v).some(x => x === '')) { $('fOut').innerHTML = `<p class="help">${esc(t('Escribe las dos notas (de 0 a 10).'))}</p>`; return; }
  const r = notaFinal(v.continua, v.defensa);
  $('fOut').innerHTML = r === null ? `<p class="aviso">${esc(t('Cada nota debe estar entre 0 y 10.'))}</p>` : `<div class="fa-kpis big"><div><b>${esc(dec(r, 2))}</b><span>${esc(t('nota final'))}</span></div></div>`;
}
['fCon', 'fDef'].forEach(id => $(id).addEventListener('input', () => calcFinal()));
const fecha = ts => new Date(ts).toLocaleString(locale());
function informeMd() {
  const m = modelo(S.eventos), resp = S.eventos.filter(e => e.tipo === 'resp'), ok = resp.filter(e => e.ok).length, tx = S.eventos.filter(e => e.tipo === 'texto'), df = S.eventos.filter(e => e.tipo === 'defensa');
  return `## ${t('Resumen')}\n- ${t('Respuestas')}: ${resp.length}${resp.length ? ` (${t('aciertos')}: ${pct(ok / resp.length)})` : ''}\n- ${t('conversaciones')}: ${S.consultas.length}\n- ${t('Seudónimo')}: ${S.seud}\n\n## ${t('Conversaciones')}\n${S.consultas.length ? S.consultas.map(c => { const k = CASO(c.caso); return `- ${fecha(c.ts)} · ${L(k.nombre)} · ${L(PROTOCOLOS[k.prot])}${c.visita === 2 ? ' · ' + t('Segunda conversación') : ''}: ${t('{0} de {1} conductas', c.hechas.length, conductasDe(k).length)}; ${t('Confianza: {0}', Math.round(c.conf))}. ${t('Faltó')}: ${conductasDe(k).filter(id => !c.hechas.includes(id)).map(id => L(COND[id])).join(', ') || '—'}`; }).join('\n') : '- —'}\n\n## ${t('Dominio por unidad')}\n| ${t('Unidad')} | ${t('Respuestas')} | ${t('Dominio')} |\n|---|---|---|\n${CURR.ra.map(r => `| ${r.u} · ${raTxt(r)} | ${m.nRa[r.id]} | ${m.dom[r.id] === null ? t('sin datos') : pct(m.dom[r.id]) + ' · ' + t(nivel(m.dom[r.id]))} |`).join('\n')}\n\n## ${t('Tutor oral')}\n- ${t('explicaciones orales')}: ${S.eventos.filter(e => e.tipo === 'oral').length}\n\n## ${t('Taller')}\n${tx.map(e => `- ${fecha(e.ts)} · ${L(TEXTO[e.sub])}: ${t('{0} de {1} comprobaciones', e.ok, e.de)}`).join('\n') || '- —'}\n\n## ${t('Defensa')}\n${df.map(e => `- ${fecha(e.ts)}: ${mmssR(e.seg)}, ${t('partes del guion')} ${e.dichas}/${e.de}`).join('\n') || '- —'}`;
}
$('btnWord').onclick = async () => { try { dl('comunicia_progreso.docx', await wordDeMarkdown(informeMd(), {titulo: APP_NAME + ' · ' + t('Informe de progreso'), subtitulo: new Date().toLocaleDateString(locale()), pie: t('El dominio es una estimación del modelo a partir de tus respuestas, no una nota.')})); } catch (e) { toast(e.message, 7000); } };
$('btnCsv').onclick = () => { const r = S.eventos.filter(e => e.tipo === 'resp'); if (!r.length) return toast(t('Aún no hay respuestas')); dl('comunicia_respuestas.csv', csvDe([t('fecha'), t('pregunta'), t('Unidad'), t('Objetivo'), 'Bloom', t('acierto')], r.map(e => [new Date(e.ts).toISOString(), e.item, 'U' + (+ITEM[e.item].ra), ITEM[e.item].obj, ITEM[e.item].b, e.ok ? t('sí') : t('no')])), 'text/csv;charset=utf-8'); };
$('btnJson').onclick = () => dl('comunicia_' + S.seud + '.json', JSON.stringify(datosEntrega('', ''), null, 1), 'application/json');
/* ── entrega al profesorado: JSON con nombre y huella; nunca lleva el texto escrito o dicho ── */
function datosEntrega(nombre, grupo) {
  const d = {formato: 'comunicia/1', app: APP_NAME, version: '1.0.0', asignatura: CURR.codigo, estudiante: nombre ? {nombre, grupo: grupo || ''} : null, seudonimo: S.seud, generado: new Date().toISOString(),
    diccionario: {resp: 'item = id de pregunta; ra = unidad (01 = U1); obj = objetivo de la guía; b = nivel de Bloom (1-4); ok = acierto', conv: 'hechas/de = conductas del protocolo detectadas y totales; conf = confianza final (0-100)', auto: 'coincide/de = conductas en que la autoevaluación coincide con el código', oral: 'ideas = ideas clave detectadas; de = ideas clave de la pregunta', texto: 'sub = tipo de texto del taller; ok/de = comprobaciones superadas y totales', defensa: 'dichas/de = partes del guion mencionadas en el ensayo; seg = duración; palabras = palabras dichas', reto: 'sub = tipo de reto de riesgo; ok = acierto; error = error típico reconocido', defIA: 'pidió comentario de la IA sobre su defensa', consultas: 'caso; visita = 1 o 2; evol = evolución en la segunda (bien/mal); hechas = ids de conductas; barr = ids de frases que cierran; abierto = la persona contó lo que más le importaba; frases/preguntas/abiertas = recuentos; dur/limite = segundos; agotado = se acabó el tiempo', estudiante: 'nombre y grupo (solo en la entrega; null en el JSON anónimo)', huella: 'SHA-256 del contenido: detecta cambios hechos a mano'},
    eventos: S.eventos.map(e => e.tipo === 'resp' ? {tipo: 'resp', item: e.item, ra: ITEM[e.item].ra, obj: ITEM[e.item].obj, b: ITEM[e.item].b, ok: !!e.ok, ts: new Date(e.ts).toISOString()} : {...e, ts: new Date(e.ts).toISOString()}),
    consultas: S.consultas.map(c => ({...c, ts: new Date(c.ts).toISOString()}))};
  d.huella = huellaDe(d); return d;
}
function pintaEntrega() {
  $('entrega').innerHTML = `<h3>${esc(t('Entregar mi progreso al profesorado'))}</h3>
    <p>${esc(t('Descarga un archivo con tu nombre y todo tu trabajo en la app y súbelo donde indique el profesorado. No incluye nada de lo que escribiste ni dijiste.'))}</p>
    <div class="fa-opciones"><div class="field"><label for="entNombre">${esc(t('Nombre y apellidos'))}</label><input id="entNombre" type="text" autocomplete="name" value="${esc(S.nombre || '')}"></div><div class="field"><label for="entGrupo">${esc(t('Grupo de prácticas (opcional)'))}</label><input id="entGrupo" type="text" value="${esc(S.grupo || '')}"></div></div>
    <div class="actions" style="margin-top:0"><button class="btn btn-primary" id="btnEntrega" type="button">${ico('download')} ${esc(t('Descargar mi entrega (JSON)'))}</button></div>
    <p class="help">${esc(t('El archivo lleva una huella que permite al profesorado detectar si se ha modificado a mano. Tu nombre solo se guarda en este navegador y en el archivo que descargas.'))}</p>`;
  $('btnEntrega').onclick = () => {
    const nombre = $('entNombre').value.trim().replace(/\s+/g, ' '), grupo = $('entGrupo').value.trim();
    if (nombre.length < 3) { toast(t('Escribe tu nombre y apellidos.')); return $('entNombre').focus(); }
    S.nombre = nombre; S.grupo = grupo; guarda();
    dl('comunicia_entrega_' + norm(nombre).replace(/\s+/g, '_').slice(0, 40) + '.json', JSON.stringify(datosEntrega(nombre, grupo), null, 1), 'application/json');
  };
}
const PCOMP = [['conversaciones', 'Conversaciones'], ['conocimiento', 'Conocimiento (ruta)'], ['trabajo', 'Taller y defensa'], ['oral', 'Tutor oral']];
/* tu evaluación orientativa (la misma que calcula el panel del profesorado) */
function pintaMiEval() {
  const e = evaluacion({eventos: S.eventos, consultas: S.consultas.map(c => ({...c, ts: new Date(c.ts).toISOString()}))});
  $('miEval').innerHTML = `<h3>${esc(t('Tu progreso tal como lo verá el profesorado'))}</h3><div class="fa-kpis">${PCOMP.map(([id, nom]) => `<div><b>${esc(dec(e.notas[id], 1))}</b><span>${esc(t(nom))} · ${PESOS_DEF[id]} %</span></div>`).join('')}<div><b>${esc(dec(e.indice, 1))}</b><span>${esc(t('índice de progreso'))}</span></div></div>
    <p class="help">${esc(t('{0} de {1} conversaciones · {2} de {3} preguntas orales. Índice orientativo sobre 10 con los pesos por defecto; el profesorado puede cambiarlos y es quien pone la nota.', e.nPac, CASOS.length, e.nOral, ORALES.length))}</p>`;
}

/* ══ Panel del profesorado: clave, lote de JSON y evaluación recalculada ══ */
const CLAVE_HASH = '5d4667d644180975b975f99b17dc36413221f6365e93eeef08c73651c0bb3157';
let PROF = {ok: false, lote: [], pesos: {...PESOS_DEF}, sel: null, avisos: []};
try { PROF.ok = sessionStorage.getItem('comunicia_prof') === CLAVE_HASH; } catch {}
function pintaProf() {
  if (!PROF.ok) {
    $('profPanel').hidden = true;
    $('profGate').innerHTML = `<h3>${esc(t('Acceso del profesorado'))}</h3><form id="profForm" class="fa-row" autocomplete="off"><div class="field" style="flex:1 1 260px;margin:0"><label for="profClave">${esc(t('Clave del profesorado'))}</label><input id="profClave" type="password" autocomplete="off"></div><button class="btn btn-primary" type="submit">${ico('check')} ${esc(t('Entrar'))}</button></form>
      <p class="help">${esc(t('La clave solo abre este panel en este navegador. Los archivos que subas se leen aquí y no salen de tu ordenador.'))}</p>`;
    $('profForm').onsubmit = ev => { ev.preventDefault(); if (sha256s(SAL + $('profClave').value.trim()) === CLAVE_HASH) { PROF.ok = true; try { sessionStorage.setItem('comunicia_prof', CLAVE_HASH); } catch {} pintaProf(); } else { toast(t('Clave incorrecta.')); $('profClave').select(); } };
    return;
  }
  $('profGate').innerHTML = `<div class="fa-row"><p style="margin:0;flex:1">${esc(t('Sube los archivos JSON que han entregado tus estudiantes. El panel recalcula todo desde sus respuestas y conversaciones.'))}</p><button class="btn btn-ghost btn-sm" id="profSalir" type="button">${esc(t('Cerrar sesión'))}</button></div>`;
  $('profSalir').onclick = () => { PROF = {ok: false, lote: [], pesos: {...PESOS_DEF}, sel: null, avisos: []}; try { sessionStorage.removeItem('comunicia_prof'); } catch {} pintaProf(); };
  $('profPanel').hidden = false;
  $('profCarga').innerHTML = `<h3>${esc(t('Lote de entregas'))}</h3>
    <label class="fa-drop" id="profDrop" for="profFiles">${ico('upload')} <span>${esc(t('Arrastra aquí los archivos JSON o pulsa para elegirlos (puedes elegir varios a la vez).'))}</span><input id="profFiles" type="file" accept=".json,application/json" multiple hidden></label>
    ${PROF.avisos.length ? `<div class="aviso" style="display:block">${PROF.avisos.map(esc).join('<br>')}</div>` : ''}
    <h4>${esc(t('Pesos del índice de progreso (%)'))}</h4><div class="fa-opciones">${PCOMP.map(([k, nom]) => `<div class="field"><label for="peso_${k}">${esc(t(nom))}</label><input id="peso_${k}" type="number" min="0" max="100" step="5" value="${PROF.pesos[k]}"></div>`).join('')}</div>
    <p class="help">${esc(t('El índice es orientativo y lo calcula el código; la nota la decide el profesorado. Si los pesos no suman 100, se reparten en proporción.'))}</p>
    <div class="actions">${PROF.lote.length ? `<button class="btn btn-primary" id="profCsv" type="button">${ico('download')} CSV</button><button class="btn btn-word" id="profWord" type="button">${ico('doc')} Word</button><button class="btn btn-ghost" id="profVaciar" type="button">${ico('trash')} ${esc(t('Vaciar el lote'))}</button>` : ''}</div>`;
  const fi = $('profFiles'); fi.onchange = () => leeLote([...fi.files]);
  const dz = $('profDrop');
  dz.ondragover = e => { e.preventDefault(); dz.classList.add('on'); }; dz.ondragleave = () => dz.classList.remove('on');
  dz.ondrop = e => { e.preventDefault(); dz.classList.remove('on'); leeLote([...e.dataTransfer.files]); };
  PCOMP.forEach(([k]) => $('peso_' + k).onchange = () => { PROF.pesos[k] = Math.max(0, +$('peso_' + k).value || 0); recalcula(); pintaProf(); });
  if ($('profCsv')) { $('profCsv').onclick = csvLote; $('profWord').onclick = wordLote; $('profVaciar').onclick = () => { PROF.lote = []; PROF.sel = null; PROF.avisos = []; pintaProf(); }; }
  pintaTablaProf(); pintaGrupoProf(); pintaDetalleProf();
}
function recalcula() { PROF.lote.forEach(x => x.ev = evaluacion(x.d, PROF.pesos)); }
async function leeLote(files) {
  const avisos = [];
  for (const f of files) {
    let d;
    try { d = JSON.parse(await f.text()); } catch { avisos.push(t('{0}: no es un JSON válido.', f.name)); continue; }
    if (!d || !/^comunicia\/1$/.test(d.formato || '') || !Array.isArray(d.eventos)) { avisos.push(t('{0}: no es una entrega de ComunicIA.', f.name)); continue; }
    if (d.asignatura && d.asignatura !== CURR.codigo) { avisos.push(t('{0}: es de otra asignatura.', f.name)); continue; }
    const nombre = d.estudiante && d.estudiante.nombre ? String(d.estudiante.nombre).slice(0, 120) : '';
    const x = {archivo: f.name, d, nombre: nombre || (t('Sin nombre') + ' · ' + (d.seudonimo || f.name)), sinNombre: !nombre, grupo: d.estudiante && d.estudiante.grupo ? String(d.estudiante.grupo).slice(0, 40) : '',
      generado: Date.parse(d.generado) || 0, integra: huellaOk(d), ev: evaluacion(d, PROF.pesos), dup: 1};
    const clave = norm(x.nombre), prev = PROF.lote.findIndex(y => norm(y.nombre) === clave);
    if (prev >= 0) { const y = PROF.lote[prev]; x.dup = y.dup + 1; if (x.generado >= y.generado) PROF.lote[prev] = x; else y.dup = x.dup; avisos.push(t('{0}: había otra entrega de la misma persona; se usa la más reciente.', f.name)); }
    else PROF.lote.push(x);
  }
  PROF.lote.sort((a, b) => a.nombre.localeCompare(b.nombre, locale()));
  PROF.avisos = avisos; pintaProf();
}
const nota1 = v => dec(v, 1);
function pintaTablaProf() {
  if (!PROF.lote.length) { $('profTabla').innerHTML = `<h3>${esc(t('Estudiantes'))}</h3><p class="empty">${esc(t('Aún no has subido ninguna entrega.'))}</p>`; return; }
  $('profTabla').innerHTML = `<h3>${esc(t('Estudiantes'))} <span class="fa-chip">${PROF.lote.length}</span></h3><div class="table-wrap"><table class="fa-prof"><thead><tr><th>${esc(t('Estudiante'))}</th><th>${esc(t('Grupo'))}</th>${PCOMP.map(([, n]) => `<th>${esc(t(n))}</th>`).join('')}<th>${esc(t('Índice'))}</th><th>${esc(t('Integridad'))}</th><th></th></tr></thead><tbody>${PROF.lote.map((x, i) => `<tr${PROF.sel === i ? ' class="sel"' : ''}><td><b>${esc(x.nombre)}</b><br><small class="muted">${esc(x.ev.ultima ? fecha(x.ev.ultima) : '—')}</small></td><td>${esc(x.grupo || '—')}</td>${PCOMP.map(([k]) => `<td>${esc(nota1(x.ev.notas[k]))}</td>`).join('')}<td><b>${esc(nota1(x.ev.indice))}</b></td><td>${x.integra === true ? `<span class="fa-chip ok">${esc(t('intacto'))}</span>` : x.integra === false ? `<span class="fa-chip mal">${esc(t('modificado'))}</span>` : `<span class="fa-chip">${esc(t('sin huella'))}</span>`}</td><td><button class="btn btn-ghost btn-sm" type="button" data-ver="${i}">${esc(t('Ver'))}</button></td></tr>`).join('')}</tbody></table></div>`;
  $$('[data-ver]').forEach(b => b.onclick = () => { PROF.sel = +b.dataset.ver; pintaTablaProf(); pintaDetalleProf(); $('profDetalle').scrollIntoView({behavior: 'smooth'}); });
}
function pintaGrupoProf() {
  const L_ = PROF.lote;
  if (!L_.length) { $('profGrupo').innerHTML = ''; $('profGrupo').hidden = true; return; }
  $('profGrupo').hidden = false;
  const domRa = CURR.ra.map(r => ({r, v: media(L_.map(x => x.ev.dom[r.id] ?? 0))})).sort((a, b) => a.v - b.v);
  const uni = CURR.unidades.map(u => ({u, v: media(L_.map(x => x.ev.porUnidad[u.id].total ? x.ev.porUnidad[u.id].hechos / x.ev.porUnidad[u.id].total : 0))})).sort((a, b) => a.v - b.v);
  const comp = COMPETENCIAS.map(c => ({c, v: L_.filter(x => c.id in x.ev.porComp).map(x => x.ev.porComp[c.id])})).filter(z => z.v.length).map(z => ({c: z.c, v: media(z.v)})).sort((a, b) => a.v - b.v);
  $('profGrupo').innerHTML = `<h3>${esc(t('Resumen del grupo'))}</h3><div class="fa-kpis"><div><b>${L_.length}</b><span>${esc(t('estudiantes'))}</span></div><div><b>${esc(nota1(media(L_.map(x => x.ev.indice))))}</b><span>${esc(t('índice medio'))}</span></div><div><b>${esc(dec(media(L_.map(x => x.ev.nPac)), 1))}</b><span>${esc(t('conversaciones por estudiante'))}</span></div><div><b>${esc(dec(media(L_.map(x => x.ev.nOral)), 1))}</b><span>${esc(t('preguntas orales por estudiante'))}</span></div><div><b>${L_.filter(x => x.integra === false).length}</b><span>${esc(t('archivos modificados'))}</span></div></div>
    <div class="fa-fases"><div><h4>${esc(t('Unidades con menos dominio'))}</h4><ul class="fa-ul">${domRa.slice(0, 3).map(z => `<li>${z.r.u} · ${esc(L(UNI(z.r.u)))}: ${esc(pct(z.v))}</li>`).join('')}</ul></div>
    <div><h4>${esc(t('Unidades con menos conversaciones'))}</h4><ul class="fa-ul">${uni.slice(0, 3).map(z => `<li>${esc(z.u.id + ' · ' + L(z.u))}: ${esc(pct(z.v))}</li>`).join('')}</ul></div>
    <div><h4>${esc(t('Competencias más flojas'))}</h4><ul class="fa-ul">${comp.slice(0, 3).map(z => `<li>${esc(L(z.c))}: ${esc(pct(z.v))}</li>`).join('') || '<li>—</li>'}</ul></div></div>`;
}
function pintaDetalleProf() {
  const x = PROF.lote[PROF.sel];
  if (!x) { $('profDetalle').hidden = true; return; }
  $('profDetalle').hidden = false;
  const e = x.ev;
  $('profDetalle').innerHTML = `<h3>${esc(x.nombre)}${x.grupo ? ` <span class="fa-chip">${esc(x.grupo)}</span>` : ''}</h3>
    <p class="help">${esc(t('Archivo: {0} · generado el {1}', x.archivo, x.generado ? fecha(x.generado) : '—'))}${x.dup > 1 ? ' · ' + esc(t('{0} entregas recibidas; se muestra la más reciente.', x.dup)) : ''}${x.integra === false ? ` <b class="mal">${esc(t('La huella no coincide: el archivo se ha modificado después de descargarlo.'))}</b>` : ''}</p>
    <div class="fa-kpis">${PCOMP.map(([k, n]) => `<div><b>${esc(nota1(e.notas[k]))}</b><span>${esc(t(n))} · ${PROF.pesos[k]} %</span></div>`).join('')}<div><b>${esc(nota1(e.indice))}</b><span>${esc(t('índice de progreso'))}</span></div></div>
    <h4>${esc(t('Conocimiento: dominio por unidad'))}</h4><p class="help">${esc(t('{0} respuestas · {1} de aciertos.', e.nResp, e.pctOk === null ? '—' : pct(e.pctOk)))}</p>
    <div class="table-wrap"><table><tbody>${CURR.ra.map(r => `<tr><td><b>${r.u}</b></td><td>${esc(L(UNI(r.u)))}</td><td>${e.nRa[r.id]}</td><td class="fa-domcell">${barra(e.dom[r.id])}</td></tr>`).join('')}</tbody></table></div>
    <h4>${esc(t('Conversaciones por unidad'))}</h4><p class="help">${esc(t('{0} de {1} conversaciones · calidad media {2} · {3} segundas conversaciones ({4} con buena evolución) · {5} sin lo imprescindible.', e.nPac, CASOS.length, pct(e.calidad), e.nV2, e.nV2bien, e.nCriticos))}</p>
    <div class="table-wrap"><table><tbody>${CURR.unidades.map(u => { const p = e.porUnidad[u.id]; const cs = CASOS.filter(c => unidadDe(c) === u.id); return `<tr><td><b>${u.id}</b></td><td>${esc(L(u))}</td><td>${p.hechos}/${p.total}</td><td>${cs.map(c => `<span class="fa-chip${e.mejor[c.id] ? ' ok' : ''}" title="${e.mejor[c.id] ? esc(pct(e.mejor[c.id].q)) : ''}">${esc(L(c.nombre))}</span>`).join(' ')}</td></tr>`; }).join('')}</tbody></table></div>
    <h4>${esc(t('Competencias (media de sus mejores conversaciones)'))}</h4><div class="table-wrap"><table><tbody>${COMPETENCIAS.filter(c => c.id in e.porComp).map(c => `<tr><th scope="row">${esc(L(c))}</th><td class="fa-domcell">${barra(e.porComp[c.id])}</td></tr>`).join('') || `<tr><td>${esc(t('Sin conversaciones.'))}</td></tr>`}</tbody></table></div>
    <h4>${esc(t('Tutor oral'))}</h4><p class="help">${esc(t('{0} de {1} preguntas · ideas clave dichas (media) {2}.', e.nOral, ORALES.length, pct(e.ideas)))}</p>
    <div class="table-wrap"><table><tbody>${CURR.unidades.map(u => `<tr><td><b>${u.id}</b></td><td>${esc(L(u))}</td><td>${e.oralUnidad[u.id].hechos}/${e.oralUnidad[u.id].total}</td></tr>`).join('')}</tbody></table></div>
    <h4>${esc(t('Taller y defensa'))}</h4><ul class="fa-ul">${TEXTOS.map(z => `<li>${esc(L(z))}: ${z.id in e.textos ? esc(pct(e.textos[z.id])) : '—'}</li>`).join('')}<li>${esc(t('ensayos de defensa'))}: ${e.nDef}${e.nDef ? ' · ' + esc(pct(e.defensa)) : ''}</li></ul>`;
}
function filasLote() {
  const cab = [t('Estudiante'), t('Grupo'), t('Archivo'), t('Generado'), t('Integridad'), ...PCOMP.map(([, n]) => t(n)), t('Índice'), t('respuestas'), t('aciertos'), ...CURR.ra.map(r => r.u), t('conversaciones'), t('calidad de la conversación'), t('sin lo imprescindible'), t('segundas conversaciones'), t('preguntas orales'), t('ideas clave'), t('ensayos de defensa')];
  const filas = PROF.lote.map(x => { const e = x.ev; return [x.nombre, x.grupo, x.archivo, x.generado ? new Date(x.generado).toISOString() : '', x.integra === true ? t('intacto') : x.integra === false ? t('modificado') : t('sin huella'), ...PCOMP.map(([k]) => +e.notas[k].toFixed(2)), +e.indice.toFixed(2), e.nResp, e.pctOk === null ? '' : +e.pctOk.toFixed(3), ...CURR.ra.map(r => e.dom[r.id] === null ? '' : +e.dom[r.id].toFixed(3)), e.nPac, +e.calidad.toFixed(3), e.nCriticos, e.nV2, e.nOral, +e.ideas.toFixed(3), e.nDef]; });
  return {cab, filas};
}
function csvLote() { const {cab, filas} = filasLote(); dl('comunicia_evaluacion_' + new Date().toISOString().slice(0, 10) + '.csv', csvDe(cab, filas), 'text/csv;charset=utf-8'); }
async function wordLote() {
  const md = `## ${t('Resumen del grupo')}\n- ${t('estudiantes')}: ${PROF.lote.length}\n- ${t('índice medio')}: ${nota1(media(PROF.lote.map(x => x.ev.indice)))}\n- ${t('Pesos del índice de progreso (%)')}: ${PCOMP.map(([k, n]) => t(n) + ' ' + PROF.pesos[k]).join(' · ')}\n\n## ${t('Estudiantes')}\n| ${t('Estudiante')} | ${PCOMP.map(([, n]) => t(n)).join(' | ')} | ${t('Índice')} | ${t('Integridad')} |\n|---|${PCOMP.map(() => '---').join('|')}|---|---|\n${PROF.lote.map(x => `| ${x.nombre} | ${PCOMP.map(([k]) => nota1(x.ev.notas[k])).join(' | ')} | ${nota1(x.ev.indice)} | ${x.integra === true ? t('intacto') : x.integra === false ? t('modificado') : t('sin huella')} |`).join('\n')}\n`;
  try { dl('comunicia_evaluacion.docx', await wordDeMarkdown(md, {titulo: APP_NAME + ' · ' + t('Evaluación del grupo'), subtitulo: new Date().toLocaleDateString(locale()), pie: t('Índice orientativo calculado por el código a partir de las entregas; la nota la decide el profesorado.')})); } catch (e) { toast(e.message, 7000); }
}


$('btnBorrar').onclick = () => { if (!confirm(t('Se borrará todo tu progreso de este navegador. ¿Continuar?'))) return; S = {...VACIO(), seud: S.seud}; guardaYa(); pintaProgreso(); toast(t('Progreso borrado')); };

/* ── 7 · guía docente ── */
function pintaGuia() {
  const h = CURR.horas;
  $('guiaFicha').innerHTML = `<h3>${esc(t('Ficha (texto de la guía)'))}</h3><div class="table-wrap"><table><tbody>
    <tr><th>${esc(t('Asignatura'))}</th><td>${esc(CURR.codigo + ' · ' + CURR.nombre)}</td></tr><tr><th>${esc(t('Titulación'))}</th><td>${esc(CURR.titulacion)} · ${esc(CURR.centro)}</td></tr>
    <tr><th>${esc(t('Curso y semestre'))}</th><td>${CURR.curso} · ${CURR.semestre}</td></tr><tr><th>ECTS</th><td>${esc(dec(CURR.ects))} (${esc(t('teoría'))} ${CURR.ectsTeoria} · ${esc(t('práctica'))} ${esc(dec(CURR.ectsPractica))})</td></tr>
    <tr><th>${esc(t('Profesorado de la guía'))}</th><td>${esc(CURR.profesorado.join(', '))} (${esc(t('responsable'))}: ${esc(CURR.responsable)})</td></tr>
    <tr><th>${esc(t('Carácter e idioma'))}</th><td>${esc(CURR.tipo)} · ${esc(CURR.idioma)}</td></tr><tr><th>${esc(t('Horas del cronograma'))}</th><td>${esc(t('{0} dirigidas · {1} compartidas · {2} autónomas · {3} en total', dec(h.dirigidas), dec(h.compartidas), dec(h.autonomas), dec(h.total)))}</td></tr>
    <tr><th>${esc(t('Evaluación'))}</th><td>${CURR.evaluacion.map(e => `${esc(L(e))}: ${e.peso} %`).join('<br>')}</td></tr><tr><th>${esc(t('Guía validada'))}</th><td>${esc(new Date(CURR.validada).toLocaleDateString(locale()))} · ${esc(CURR.cursoAcademico)}</td></tr></tbody></table></div>`;
  $('guiaRA').innerHTML = `<h3>${esc(t('Unidades y práctica en la app'))}</h3><div class="table-wrap"><table><thead><tr><th>${esc(t('Unidad'))}</th><th>${esc(t('Temas (texto literal de la guía)'))}</th><th>${esc(t('En la app'))}</th></tr></thead><tbody>${CURR.ra.map(r => { const u = UNI(r.u), n = BANCO.filter(q => q.ra === r.id).length, li = (tt, a) => a.length ? `<b>${esc(tt)}</b><ul class="fa-ul">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    return `<tr><td><b>${r.u}</b> ${esc(L(u))}</td><td><details><summary>${esc(t('{0} temas', u.teoria.length + u.practica.length))}</summary>${li(t('teoría'), u.teoria)}${li(t('práctica'), u.practica)}</details></td><td>${esc(t('{0} preguntas, {1} orales', n, ORALES.filter(o => o.ra === r.id).length))}<br>${esc(CASOS.filter(c => c.u === r.id).map(c => L(c.nombre)).join(', '))}</td></tr>`; }).join('')}</tbody></table></div>`;
  $('guiaObj').innerHTML = `<h3>${esc(t('Objetivos (texto literal) y dónde se practican'))}</h3><div class="table-wrap"><table><thead><tr><th>${esc(t('Objetivo'))}</th><th>${esc(t('Unidades según la guía'))}</th><th>${esc(t('En la app'))}</th></tr></thead><tbody>${CURR.objetivos.map(o => `<tr><td><b>${o.id}</b> «${esc(o.lit)}»${LANG !== 'es' ? `<br><small class="muted">${esc(o[LANG])}</small>` : ''}</td><td>${esc(o.u || t('no consta'))}</td><td>${esc([BANCO.some(q => q.obj === o.id) ? t('ruta') : '', ORALES.some(q => q.obj === o.id) ? t('tutor oral') : '', TEXTOS.some(q => q.obj === o.id) ? t('taller') : '', ...CASOS.filter(c => c.obj.includes(o.id)).map(c => L(c.nombre))].filter(Boolean).join(', '))}</td></tr>`).join('')}</tbody></table></div>`;
}
$('btnProf').onclick = () => go(8);
$('btnGift').onclick = () => dl('comunicia_banco_' + LANG + '.gift.txt', bancoGIFT(LANG), 'text/plain;charset=utf-8');

/* ── arranque ── */
(async () => {
  const p = await cargaEstado(); if (p) S = {...S, ...p};
  if (!S.seud) { S.seud = 'E-' + Math.random().toString(36).slice(2, 8).toUpperCase(); guarda(); }
  S.orales = S.orales || {}; S.consultas = (S.consultas || []).filter(c => CASO(c.caso)); if (S.cons && !CASO(S.cons.caso)) S.cons = null; if (S.oral && !ORAL[S.oral.item]) S.oral = null;
  iniciaUI(); if (S.esEjemplo) S.cons = consultaDemo(LANG);
  if (/[?&]profesorado\b/.test(location.search) || location.hash === '#profesorado') go(8);
  try { window.speechSynthesis && speechSynthesis.getVoices(); } catch {}
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardaYa(); });
  go(0);
})();

