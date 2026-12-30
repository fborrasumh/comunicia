# ComunicIA

Sistema de aprendizaje de **Técnicas de Comunicación** (asignatura 1972, 4.º del Grado en Medicina, Universidad Miguel Hernández de Elche), construido a partir de su guía docente del curso 2026-2027. Aplicación web de un solo fichero, sin servidor.

**Usar la app:** https://fborrasumh.github.io/comunicia/

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25812347.svg)](https://doi.org/10.5281/zenodo.25812347)

**Idiomas:** español (por defecto), inglés y portugués; selector en la barra superior (o `?lang=en` / `?lang=pt` en la URL).

## Qué hace

- **13 conversaciones simuladas**, por voz o por escrito, cada una con su protocolo: entrevista clínica, barrera de idioma, malas noticias (SPIKES), Open Disclosure, consentimiento informado, paciente como segundo control, informar a un niño, SBAR por teléfono, segunda víctima, portavoz en una crisis, turno de preguntas en un congreso, entrevista motivacional y apoyo a una compañera agotada.
- **Confianza.** Un nivel de 0 a 100 que sube con las conductas de vínculo y baja con las frases que cierran la conversación. Si es bajo, la persona no cuenta lo que más le importa.
- **Lo imprescindible.** En 11 casos hay algo que no puede faltar (por ejemplo, disculparse): si no aparece, la calidad no pasa del 40 %.
- **Autoevaluación** antes de ver el análisis, **análisis frase a frase**, modo ECOE con cronómetro y **segunda conversación** en dos casos.
- **Ruta adaptativa** con 35 preguntas y repaso espaciado, y **tutor oral** con 14 preguntas.
- **Taller:** correo a un paciente (con legibilidad), SBAR escrito, nota de prensa y resumen científico, con lista de comprobación automática; comunicación del riesgo con frecuencias naturales.
- **Ensayo de la defensa** del trabajo individual (50 % de la nota): guion, exposición cronometrada, tribunal y autoevaluación con los criterios de la guía.
- **Entrega y panel del profesorado:** JSON con huella, índice orientativo con pesos editables, CSV y Word. Exportación del banco a Moodle (GIFT).

## Qué hace el código y qué hace la IA

El código detecta las conductas, calcula la confianza, elige la ruta, corrige, hace los cálculos y verifica las citas. La IA es opcional, con la clave de cada persona (OpenAI, Google Gemini o Anthropic Claude): interpreta al personaje y comenta. No recibe lo que el personaje se guarda hasta que hay confianza. **La IA nunca pone notas.**

## Privacidad

Todo se guarda en el navegador (IndexedDB). Antes del primer envío a un proveedor de IA se muestra lo que sale, con correos, DNI/NIE y teléfonos enmascarados. El dictado usa el servicio del navegador (en Chrome y Edge, el audio puede procesarse en servidores de Google o Microsoft). La entrega lleva el nombre que escribe el estudiante, nunca su texto. Los personajes son ficticios: no deben escribirse datos de pacientes reales.

## Límites

- Las preguntas, los casos, los protocolos y sus palabras clave están **pendientes de revisión por el profesorado**.
- La detección es por palabras clave: puede no reconocer una frase poco habitual o contar una palabra suelta. No valora el tono, la mirada ni los silencios.
- El nivel de confianza es un modelo didáctico propio, no una medida validada.
- Las comprobaciones del taller son de forma. La legibilidad en inglés y portugués usa un recuento de sílabas aproximado.
- La clave del profesorado evita entradas accidentales, pero no es seguridad real; la huella detecta un JSON editado, pero no es una firma.
- No se ha medido si mejora el aprendizaje. Para publicar resultados hacen falta comité de ética, consentimiento informado y, a ser posible, un diseño preregistrado con grupo de comparación.

## Fuentes

- Baile y cols. (2000), SPIKES: https://doi.org/10.1634/theoncologist.5-4-302
- Müller y cols. (2018), SBAR: https://doi.org/10.1136/bmjopen-2018-022202
- Wu (2000), segunda víctima: https://doi.org/10.1136/bmj.320.7237.726
- Mira y cols. (2017), respuesta a eventos adversos: https://doi.org/10.1093/intqhc/mzx056
- Barrio-Cantalejo y cols. (2008), escala INFLESZ: https://doi.org/10.4321/S1137-66272008000300004
- Dunlosky y cols. (2013), técnicas de aprendizaje: https://doi.org/10.1177/1529100612453266

## Pruebas

`node tests/test_logica.js` (lógica pura) y `python3 tests/smoke_test.py` (Chromium con IA simulada; con `AXE=…/axe.min.js`, también accesibilidad WCAG 2.2 AA automática). No se ha probado con claves reales, con micrófono real ni con usuarios.

## Adaptarla a otra universidad

Cambia `src/curriculum.js`, `src/conductas.js`, `src/casos.js`, `src/banco.js`, `src/orales.js` y `src/taller.js`, y ejecuta `python3 build.py`.

## Autoría

- Fernando Borrás Rocher (Universidad Miguel Hernández de Elche) · ORCID [0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)
- José Joaquín Mira Solves (Universidad Miguel Hernández de Elche) · ORCID [0000-0001-6497-083X](https://orcid.org/0000-0001-6497-083X)
- María Dolores Van-der Hofstadt Clavero (Universidad Miguel Hernández de Elche) · ORCID [0009-0005-5530-249X](https://orcid.org/0009-0005-5530-249X)

Construida a partir de la Guía Docente de la asignatura 1972 Técnicas de Comunicación (curso 2026-2027). Roles (CRediT): Fernando Borrás Rocher, conceptualización y software; profesorado de la asignatura, recursos (guía docente) y validación del contenido (pendiente). El motor deriva de [FamilIA](https://github.com/fborrasumh/familia) y [PediatrIA](https://github.com/fborrasumh/pediatria), y toma de [NefrIA](https://github.com/fborrasumh/nefria) la idea del error crítico no compensable.

## Cómo citar

Borrás Rocher, F.; Mira Solves, J. J.; Van-der Hofstadt Clavero, M. D. (2026). *ComunicIA* (v1.0.0) [Software]. DOI: [10.5281/zenodo.25812347](https://doi.org/10.5281/zenodo.25812347)

## Licencia

MIT. Véase [LICENSE](LICENSE).
