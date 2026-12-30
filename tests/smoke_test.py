"""Prueba de humo en Chromium con IA simulada.  AXE=/ruta/axe.min.js python3 tests/smoke_test.py [carpeta_capturas]"""
import asyncio, json, os, pathlib, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from forja_test import Harness
R = pathlib.Path(__file__).parent.parent; CAP = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()); CAP.mkdir(exist_ok=True)
AXE = os.environ.get('AXE'); TMP = pathlib.Path(tempfile.mkdtemp()); N = [0, 0]
def ok(c, m):
    N[0] += 1
    if not c: N[1] += 1; print('✕', m)
MODO = {'v': 'buena'}
async def reply(prov, system, user, info):
    if 'persona SIMULADA' in system:
        return ('t', {'buena': 'Pues aquí estoy. Dígame.', 'veto': 'Creo que es una neoplasia.', 'cifra': 'Me lo dijeron hace 47 días.', 'destapa': 'Mi hija se casa en marzo y no sé cómo decírselo.'}[MODO['v']])
    if 'tribunal académico' in system:
        return ('j', {'fortalezas': [{'texto': 'El problema es concreto', 'cita': 'los traspasos nocturnos pierden avisos'}, {'texto': 'Cita rara', 'cita': 'esto no lo escribí jamás'}], 'mejoras': [{'texto': 'Te pongo un 8/10'}, {'texto': 'Concreta quién lo hace', 'cita': ''}], 'preguntas': ['¿Y los fines de semana?', '¿Quién lo revisa?', '¿Qué pasa si falla?']})
    if 'examen oral' in system:
        return ('j', {'bien': [{'texto': 'Nombras el lugar', 'cita': 'preparar el lugar'}, {'texto': 'Otra', 'cita': 'esto no lo dije nunca jamás'}], 'falta': [{'texto': 'Falta la emoción'}, {'texto': 'Te pongo un 8/10'}], 'repregunta': '¿Qué harías si llora?'})
    return ('j', {'fortalezas': [{'texto': 'Te presentas', 'cita': 'Buenos días, soy estudiante'}, {'texto': 'Empatía', 'cita': 'frase inventada que no existe'}], 'mejoras': [{'texto': 'Tu nota es 6'}, {'texto': 'Pregunta qué sabe', 'cita': ''}]})
VIG = "(()=>{const o=t;window.__f=new Set();t=(k,...a)=>{if(LANG!=='es'&&D()[k]===undefined)window.__f.add(k);return o(k,...a)}})()"
async def main():
    async with Harness(R/'index.html', reply) as h:
        p = h.page; ev = p.evaluate
        async def di(x, n=None):
            k = await ev('S.cons.turnos.length'); await p.fill('#preg', x); await p.click('#btnEnviar'); await h.esp(f'S.cons.turnos.length==={k+2}&&!ocupado')
        await p.emulate_media(reduced_motion='reduce'); await ev(VIG)
        ok(await h.faltan_traducciones() == [], 'traducciones del HTML: ' + str(await h.faltan_traducciones())); ok(await h.csp_bloquea(), 'CSP')
        await h.shot(CAP/'0_inicio.png')
        # ejemplo sin clave
        await p.click('#btnEjemplo'); await h.esp('step===2'); tx = await p.inner_text('#consFb')
        ok('No te contó' in tx and 'Quitar importancia' in tx and 'autoevaluación coincide' in tx, 'ejemplo: confianza, barrera y autoevaluación'); ok(len(h.seen) == 0, 'el ejemplo no usa la IA'); await h.shot(CAP/'2_ejemplo.png')
        # ruta
        await p.reload(); await ev(VIG); await ev("S={...VACIO(),seud:'E-X'};guardaYa();go(1)")
        for k in range(8):
            await p.locator('#rutaCard [data-op]').nth(k % 4).click(); ok(await p.locator('#btnSigP').count() == 1, 'feedback'); await p.click('#btnSigP')
        ok(await ev("new Set(S.eventos.slice(0,7).map(e=>ITEM[e.item].ra)).size") == 7, 'diagnóstico por unidad'); await p.locator('#rutaCard [data-op]').nth(0).click(); await h.shot(CAP/'1_ruta.png')
        # conversación sin clave: la confianza abre lo importante, y segunda conversación buena
        await ev('go(2)'); ok(await p.is_hidden('#consCard'), 'sin conversación no hay chat'); await h.shot(CAP/'2_elegir.png')
        await p.locator('[data-caso="manuel"][data-vis="1"]').click()
        await di('¿Qué le preocupa?'); ok('no me gustan las pastillas' in await p.inner_text('#chat'), 'de golpe no lo cuenta')
        for q in ['Buenas tardes, soy Ana, estudiante de Medicina.', '¿Le parece bien si hablamos de la tensión?', 'Le agradezco que haya venido.', '¿Hay algo que le preocupe de la pastilla?', '¿Qué le parece si probamos otra?']: await di(q)
        ok('en la cama no funciono' in await p.inner_text('#chat'), 'con confianza lo cuenta'); await h.shot(CAP/'2_chat.png')
        await p.click('#btnFin'); ok(await p.locator('#btnAuto').count() == 1, 'primero la autoevaluación'); await p.check('[data-auto][value="escala"]'); await p.check('[data-auto][value="saludo"]'); await h.shot(CAP/'2_auto.png'); await p.click('#btnAuto')
        tx = await p.inner_text('#consFb'); ok('Creías haberlo hecho' in tx and 'Te contó lo que más' in tx, 'calibración'); await p.click('#btnVis2'); ok(await ev("S.cons.visita===2&&S.cons.evol==='bien'") and 'sonriendo' in await p.inner_text('#consCtx'), 'segunda buena')
        # crítico: SBAR sin petición; y con ella
        await p.locator('[data-caso="vidal"]').click(); ok('412' in await p.inner_text('#consCtx'), 'ficha'); await di('Soy la residente de cirugía, Pilar Soler, cama 412, tensión 82/45'); await p.click('#btnFin'); await p.click('#btnSinAuto')
        ok('Ha faltado lo imprescindible' in await p.inner_text('#consFb') and await ev('calidadConsulta(S.consultas.at(-1)).q<=0.4'), 'crítico y tope 40 %')
        await p.locator('[data-caso="vidal"]').click(); await di('Necesito que venga a verla ahora'); ok('Bajo ahora mismo' in await p.inner_text('#chat'), 'petición atendida')
        # ECOE: se oculta la confianza y el tiempo termina la conversación
        await p.click('#btnFin'); await p.select_option('#selTiempo', '240'); await p.locator('[data-caso="irene"]').click(); ok(await p.is_hidden('#consConf') and 'Ver el protocolo' not in await p.inner_text('#consCtx'), 'ECOE sin ayudas'); await di('¿Cómo estás?'); await ev('S.cons.t0-=300000'); await h.esp('S.cons.fin&&S.cons.agotado'); await p.select_option('#selTiempo', '0')
        # IA simulada
        await ev("localStorage.setItem(PROV.openai.k,'sk-prueba-000000000000')"); await p.locator('[data-caso="carmen"]').first.click()
        await p.fill('#preg', 'Buenos días, soy estudiante de Medicina. Mi correo es ana@umh.es'); await p.click('#btnEnviar'); await p.wait_for_selector('#mEnvio.on'); ok(len(h.seen) == 0, 'nada sale antes de aceptar'); await p.check('#envioOk'); await p.click('#envioSi')
        await h.esp("S.cons.turnos.length===2&&!ocupado"); ok('ana@umh.es' not in json.dumps(h.seen), 'correo enmascarado'); ok(await ev("!S.cons.turnos[1].filtrado"), 'respuesta aceptada')
        ok('se casa en marzo' not in h.seen[-1]['system'].lower() and 'AÚN NO' in h.seen[-1]['system'], 'la IA no recibe el secreto si no hay confianza')
        for m in ['veto', 'cifra', 'destapa']: MODO['v'] = m; await di('¿Qué le preocupa?'); ok(await ev("S.cons.turnos.at(-1).filtrado===true"), 'filtrada: ' + m)
        MODO['v'] = 'buena'
        for q in ['¿Nos sentamos? ¿Ha venido acompañada?', 'Entiendo que es difícil esperar']: await di(q)
        await di('¿Qué le preocupa?'); ok('Se casa en marzo' in h.seen[-1]['system'], 'con confianza la IA sí lo sabe')
        await p.click('#btnFin'); await p.click('#btnSinAuto'); ok('no llegaste a decir que es un cáncer' in (await p.inner_text('#consFb')).lower(), 'crítico de Carmen')
        await p.click('#btnComIA'); await h.esp("!!S.cons.fb"); tx = await p.inner_text('#consFb'); ok('Tu nota es 6' not in tx and 'no aparece en lo que dijiste' in tx, 'comentario: sin nota y cita inventada marcada'); await h.shot(CAP/'2_analisis.png')
        # tutor oral
        await ev("go(3);S.oral={item:'o03',txt:'',res:null,fb:null,rep:'',fb2:null};pintaTutor()"); await p.fill('#oralTxt', 'Primero preparar el lugar y preguntar qué sabe'); await p.click('#oralIA'); await h.esp("!!S.oral.fb")
        tx = await p.inner_text('#tutorCard'); ok('2 de 4' in tx and '8/10' not in tx and 'no aparece en lo que dijiste' in tx, 'tutor: ideas, nota y cita'); await h.shot(CAP/'3_tutor.png')
        # taller
        await ev('go(4)')
        for k in ['paciente', 'sbar', 'prensa', 'resumen']:
            await p.click(f'[data-tx="{k}"]'); await p.click('#btnTxMalo'); await p.click('#btnTx'); ok(await p.locator('#txOut li.no').count() >= 3, 'original con fallos ' + k)
        await p.click('[data-tx="paciente"]'); ok('Legibilidad' in await p.inner_text('#txOut') and 'enfermedad' in await p.inner_text('#txOut'), 'legibilidad y jerga'); await h.shot(CAP/'4_taller.png')
        ok(await p.locator('.fa-cien .ev').count() == 7 and '100 personas para evitar' in await p.inner_text('#rOut'), 'rejilla 4 y 3, NNT 100'); await p.fill('#rB', '9'); ok('aumenta el riesgo' in await p.inner_text('#rOut'), 'riesgo al alza'); await p.fill('#rB', ''); ok('entre 0 y 100' in await p.inner_text('#rOut'), 'vacío'); await p.fill('#rB', '3')
        await ev("(()=>{for(let i=0;;i++){const r=retoRiesgo('z'+i);if(r.tipo==='abs'){S.retoSem='z'+i;break}}pintaReto()})()"); r = await ev('retoRiesgo(S.retoSem)'); await p.fill('#retoResp', str(r['rel']*r['tot']/100)); await p.click('#btnReto'); ok('porcentaje del folleto' in await p.inner_text('#retoFb'), 'error relativo'); await p.fill('#retoResp', str(r['sol'])); await p.click('#btnReto'); ok('Correcto' in await p.inner_text('#retoFb'), 'reto correcto')
        # defensa
        await ev('go(5)'); await p.select_option('#dTema', 'd7'); await p.fill('#g_problema', 'En mi planta los traspasos nocturnos pierden avisos importantes y nadie se entera'); await p.fill('#g_marco', 'El protocolo SBAR estructura la información')
        await p.click('#dGo'); ok(await ev('!!ENS'), 'ensayo en marcha'); await ev('ENS.t0-=60000'); await p.fill('#dDicho', 'Bueno, los traspasos nocturnos pierden avisos importantes en la planta, eh, y nadie se entera hasta la mañana, eh, por eso propongo algo distinto y barato'); await p.click('#dGo')
        tx = await p.inner_text('#dRes'); ok('1/5' in tx and 'Muletillas' in tx, 'ensayo: ' + tx[:200]); await p.locator('[data-trib]').first.fill('palabra ' * 90); ok('demasiado larga' in await p.inner_text('#dTrib'), 'respuesta larga'); await p.select_option('#r_orden', '1'); ok('corrección y orden' in await p.inner_text('#dRubOut'), 'rúbrica')
        await p.click('#btnDefIA'); await h.esp('!!S.def.fb'); tx = await p.inner_text('#dIA'); ok('8/10' not in tx and 'no aparece' in tx and 'fines de semana' in tx, 'IA defensa'); await h.shot(CAP/'5_defensa.png')
        # progreso, entrega y panel
        await ev('go(6)'); await p.fill('#fCon', '7'); await p.fill('#fDef', '8'); ok('7,5' in await p.inner_text('#fOut'), 'nota 7,5'); await h.shot(CAP/'6_prog.png')
        await p.fill('#entNombre', 'Ana Pérez'); await h.descarga('#btnEntrega', TMP/'a.json'); d = json.loads((TMP/'a.json').read_text()); s = json.dumps(d, ensure_ascii=False)
        ok(d['formato'] == 'comunicia/1' and 'traspasos' not in s and 'acompañada' not in s and 'palabra palabra' not in s, 'entrega sin texto libre'); d['consultas'] = d['consultas'][:1]; d['estudiante']['nombre'] = 'Otro'; (TMP/'b.json').write_text(json.dumps(d)); (TMP/'c.json').write_text('{"formato":"familia/3"}')
        await h.descarga('#btnWord', TMP/'p.docx'); import docx; ok('U1' in '\n'.join(c.text for t in docx.Document(TMP/'p.docx').tables for r in t.rows for c in r.cells), 'Word'); await h.descarga('#btnCsv', TMP/'r.csv'); ok((TMP/'r.csv').read_text(encoding='utf-8').startswith('\ufeff'), 'CSV')
        await ev('go(8)'); await p.fill('#profClave', 'mala'); await p.press('#profClave', 'Enter'); ok(await ev('!PROF.ok'), 'clave mala')
        if os.environ.get('CLAVE_PROF'): await p.fill('#profClave', os.environ['CLAVE_PROF']); await p.press('#profClave', 'Enter')
        else: await ev('PROF.ok=true;pintaProf()')
        ok(await ev('PROF.ok'), 'clave buena')
        await p.set_input_files('#profFiles', [TMP/'a.json', TMP/'b.json', TMP/'c.json']); await h.esp('PROF.lote.length===2'); ok('no es una entrega' in await p.inner_text('#profCarga'), 'rechaza otro formato'); ok(await ev("PROF.lote.find(x=>x.nombre==='Ana Pérez').integra===true&&PROF.lote.find(x=>x.nombre==='Otro').integra===false"), 'integridad'); await p.locator('[data-ver]').first.click(); ok('sin lo imprescindible' in await p.inner_text('#profDetalle'), 'detalle'); await h.shot(CAP/'8_prof.png'); await h.descarga('#profCsv', TMP/'l.csv'); await h.descarga('#profWord', TMP/'l.docx')
        await ev('go(7)'); await h.descarga('#btnGift', TMP/'g.txt'); ok('::q0101::' in (TMP/'g.txt').read_text(encoding='utf-8'), 'GIFT'); ok('no consta' in await p.inner_text('#guiaObj'), 'objetivo sin unidad'); await h.shot(CAP/'7_guia.png')
        # persistencia, idiomas y accesibilidad en todas las pantallas
        n = await ev('S.eventos.length'); await ev('guardaYa()'); await p.reload(); await p.wait_for_timeout(400); ok(await ev('S.eventos.length') == n, 'persistencia'); await ev(VIG)
        if AXE: await ev(pathlib.Path(AXE).read_text() + ';0')
        for l in ['es', 'en', 'pt']:
            await h.idioma(l)
            for s in range(9):
                await ev(f'go({s})'); await p.wait_for_timeout(60); tx = await p.inner_text(f'section[data-step="{s}"]')
                ok('undefined' not in tx and 'NaN' not in tx and '{0}' not in tx, f'texto roto {l} {s}')
                if AXE:
                    v = await ev("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+' × '+v.nodes.length+' '+v.nodes.slice(0,2).map(n=>n.html.slice(0,130)).join(' | ')))"); ok(v == [], f'axe {l} pantalla {s}: {v}')
            for i in range(30): await ev(f"S.retoSem='q{i}';pintaReto()")
            await ev("S.textoSel='paciente';S.textoVisto={paciente:1};S.textos.paciente=L(TEXTO.paciente.malo);pintaTexto();S.riesgo={a:4,b:9};pintaTaller();S.riesgo={a:4,b:4};pintaRiesgo();S.riesgo={a:4,b:3}")
            await ev("S.eventos=[];S.consultas=[];S.actual=null;aplicaEjemplo();for(let i=0;i<9;i++)go(i);go(2);S.cons.auto=null;pintaFb()"); await ev("CASOS.forEach(c=>{S.cons={caso:c.id,visita:1,limite:0,t0:Date.now(),dur:3,lang:LANG,turnos:[{de:'est',txt:'xx'},{de:'pac',txt:'y'}],fin:true,fb:null,auto:{creo:['saludo']}};pintaConsulta()});['bien','mal'].forEach(e=>{S.cons={...S.cons,caso:'carmen',visita:2,evol:e,evInfo:{tipo:e,faltan:['seguir'],cerrado:true}};pintaConsulta()});S.cons=null;pintaConsulta()")
        ok(await ev('[...window.__f]') == [], 'claves sin traducir: ' + str(await ev('[...window.__f]')))
        await h.idioma('es')
        for prov in ['openai', 'gemini', 'anthropic']: ok(len(await h.modelos(prov)) > 1, 'modelos ' + prov)
        # sin red
        await p.keyboard.press('Escape'); await ev("Object.values(PROV).forEach(x=>localStorage.removeItem(x.k))"); await h.ctx.set_offline(True); await ev("S.actual=null;go(1)"); await p.locator('#rutaCard [data-op]').nth(1).click(); ok(await p.locator('#btnSigP').count() == 1, 'práctica sin red'); await ev('go(2)'); await p.locator('[data-caso="nico"]').click(); await di('Hola Nico, ¿qué dibujas?'); ok('portero' in await p.inner_text('#chat'), 'conversación sin red'); await h.ctx.set_offline(False)
        for s in range(9): ok(not await h.desborde_movil(f"aplicaEjemplo();go({s})"), f'desborde móvil {s}')
        ctx = await h.browser.new_context(viewport={'width': 390, 'height': 800}); await ctx.route('**/*', h._route); pg = await ctx.new_page(); cdp = await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); await pg.goto((R/'index.html').as_uri()); t = await pg.evaluate("performance.timing.domContentLoadedEventEnd-performance.timing.navigationStart"); print('primera pantalla con CPU ×4:', t, 'ms'); ok(t < 3000, 'gama baja')
        for s in [0, 2, 4, 5]: await pg.evaluate(f"aplicaEjemplo();go({s})"); await pg.wait_for_timeout(400); await pg.screenshot(path=CAP/f'm{s}.png', full_page=True)
        ok(h.errors == [], 'errores de página: ' + str(h.errors[:5]))
    print(f'{N[0]-N[1]}/{N[0]} comprobaciones correctas'); sys.exit(1 if N[1] else 0)
asyncio.run(main())
