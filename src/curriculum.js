/* ══ Currículo como datos. Generado de la Guía Docente de la asignatura 1972 (validada el 26/06/2026, curso 2026-2027).
   Otra universidad adopta la app cambiando ESTE fichero (y banco.js, casos.js, orales.js y taller.js), no el código.
   · «lit» = texto LITERAL de la guía (en español; no se traduce).
   · El dominio se estima por UNIDAD (01-07 = U1-U7). Cada pregunta lleva además el OBJETIVO de la guía que practica (01-22). ══ */
const _o = (id, u, lit, en, pt) => ({id, u, lit, en, pt});
const CURR = {
  codigo: '1972', nombre: 'TÉCNICAS DE COMUNICACIÓN', titulacion: 'Grado en Medicina. Plan 2024', centro: 'Facultad de Medicina',
  curso: 4, semestre: 1, tipo: 'Optativa', idioma: 'Castellano', ects: 4.5, ectsTeoria: 3, ectsPractica: 1.5,
  departamento: 'Psicología de la Salud', area: 'PSICOLOGÍA SOCIAL', validada: '2026-06-26', cursoAcademico: '2026-2027', universidad: 'Universidad Miguel Hernández de Elche',
  horas: {dirigidas: 45, compartidas: 15, autonomas: 52.5, total: 112.5},   /* suma de las 15 semanas del cronograma */
  responsable: 'José Joaquín Mira Solves',
  profesorado: ['José Joaquín Mira Solves', 'María Dolores Van-der Hofstadt Clavero'],
  evaluacion: [
    {id: 'continua', peso: 50, es: 'Evaluación continua durante las clases', en: 'Continuous assessment during classes', pt: 'Avaliação contínua durante as aulas'},
    {id: 'defensa', peso: 50, es: 'Defensa pública del trabajo individual (análisis de caso)', en: 'Public defence of the individual assignment (case analysis)', pt: 'Defesa pública do trabalho individual (análise de caso)'}
  ],
  ra: [1, 2, 3, 4, 5, 6, 7].map(n => ({id: '0' + n, u: 'U' + n})),
  objetivos: [
    _o('01', '', 'Desarrollar habilidades de comunicación para la interacción con pacientes y con otros profesionales sanitarios, tal y como se solicita en la prueba ECOE.', 'Develop communication skills to interact with patients and other health professionals, as required in the OSCE.', 'Desenvolver competências de comunicação para a interação com doentes e outros profissionais de saúde, tal como se pede na prova ECOE.'),
    _o('02', 'U1', 'Obtener información que permita la evaluación de un paciente durante una entrevista clínica', 'Obtain information that allows a patient to be assessed during a clinical interview', 'Obter informação que permita avaliar um doente durante uma entrevista clínica'),
    _o('03', 'U2', 'Comunicar al paciente (o sus familiares) resultados de una evaluación diagnóstica', 'Communicate the results of a diagnostic assessment to the patient (or relatives)', 'Comunicar ao doente (ou familiares) os resultados de uma avaliação diagnóstica'),
    _o('04', 'U2', 'Negociar alternativas terapéuticas con el paciente', 'Negotiate treatment alternatives with the patient', 'Negociar alternativas terapêuticas com o doente'),
    _o('05', 'U2', 'Aplicar de forma correcta y respetuosa con los derechos del paciente un consentimiento informado', 'Obtain informed consent correctly and with respect for the patient’s rights', 'Aplicar um consentimento informado de forma correta e respeitadora dos direitos do doente'),
    _o('06', 'U2', 'Informar con claridad a un paciente (o sus familiares) de la información clínica relevante', 'Inform a patient (or relatives) clearly of the relevant clinical information', 'Informar com clareza um doente (ou familiares) da informação clínica relevante'),
    _o('07', 'U2', 'Comunicar resultados de una evaluación diagnóstica y alternativas terapéuticas al paciente pediátrico', 'Communicate diagnostic results and treatment alternatives to the paediatric patient', 'Comunicar resultados de uma avaliação diagnóstica e alternativas terapêuticas ao doente pediátrico'),
    _o('08', 'U2', 'Promover la participación e implicación del paciente en su autocuidado', 'Promote the patient’s participation and involvement in self-care', 'Promover a participação e o envolvimento do doente no seu autocuidado'),
    _o('09', 'U2', 'Identificar el papel del paciente en la seguridad de los pacientes', 'Identify the patient’s role in patient safety', 'Identificar o papel do doente na segurança dos doentes'),
    _o('10', 'U2', 'Comunicar con claridad y de forma apropiada ajustada a cada contexto malas noticias a un paciente (o sus familiares)', 'Communicate bad news to a patient (or relatives) clearly and appropriately for each context', 'Comunicar más notícias a um doente (ou familiares) com clareza e de forma adequada a cada contexto'),
    _o('11', 'U2', 'Comunicar con seguridad con pacientes mediante correo electrónico o recursos de redes sociales', 'Communicate safely with patients by e-mail or social media', 'Comunicar com segurança com doentes por correio eletrónico ou redes sociais'),
    _o('12', 'U2', 'Poder informar a un paciente que ha sido víctima de un evento adverso (Open Disclosure)', 'Be able to inform a patient who has suffered an adverse event (Open Disclosure)', 'Poder informar um doente que foi vítima de um evento adverso (Open Disclosure)'),
    _o('13', 'U3', 'Intercambiar información clínica con otros profesionales', 'Exchange clinical information with other professionals', 'Trocar informação clínica com outros profissionais'),
    _o('14', 'U3', 'Dar instrucciones e indicaciones terapéuticas a otros profesionales sanitarios y parasanitarios (enfoque SBAR)', 'Give treatment instructions to other health and allied professionals (SBAR approach)', 'Dar instruções e indicações terapêuticas a outros profissionais de saúde (abordagem SBAR)'),
    _o('15', 'U3', 'Trabajar en equipo y ejercer liderazgo clínico', 'Work in a team and exercise clinical leadership', 'Trabalhar em equipa e exercer liderança clínica'),
    _o('16', 'U3', 'Presentar con claridad casos clínicos o resultados de evaluaciones y tratamientos, por ejemplo, durante una sesión clínica', 'Present clinical cases or results of assessments and treatments clearly, for example in a clinical session', 'Apresentar com clareza casos clínicos ou resultados de avaliações e tratamentos, por exemplo, numa sessão clínica'),
    _o('17', 'U4', 'Identificar las barreras para la comunicación interna en el hospital', 'Identify barriers to internal communication in the hospital', 'Identificar as barreiras à comunicação interna no hospital'),
    _o('18', 'U4', 'Planificar la comunicación de crisis', 'Plan crisis communication', 'Planear a comunicação de crise'),
    _o('19', 'U5', 'Estructurar la información científica y técnica para escribir un artículo científico o presentar una comunicación científica', 'Structure scientific and technical information to write a paper or give a scientific communication', 'Estruturar a informação científica e técnica para escrever um artigo ou apresentar uma comunicação científica'),
    _o('20', '', 'Asegurar la calidad de comunicación entre profesionales en las transferencias de pacientes', 'Ensure the quality of communication between professionals in patient handovers', 'Assegurar a qualidade da comunicação entre profissionais nas transferências de doentes'),
    _o('21', '', 'Abordar el impacto que los eventos adversos tienen en pacientes y profesionales', 'Address the impact of adverse events on patients and professionals', 'Abordar o impacto que os eventos adversos têm em doentes e profissionais'),
    _o('22', '', 'Promover seguridad psicológica', 'Promote psychological safety', 'Promover a segurança psicológica')
  ],
  unidades: [
    {id: 'U1', es: 'La entrevista clínica', en: 'The clinical interview', pt: 'A entrevista clínica', teoria: ['Destrezas necesarias', 'Gestión del tiempo'], practica: ['Entrevista clínica, elementos y dinámica', 'Entrevista clínica a un paciente que no conoce nuestro idioma']},
    {id: 'U2', es: 'Información clínica al paciente', en: 'Clinical information for the patient', pt: 'Informação clínica ao doente', teoria: ['Derechos a la información de los pacientes en la interacción con los profesionales sanitarios', 'Negociación de alternativas terapéuticas con el paciente', 'Consentimiento Informado', 'Información para un atención más segura. Papel del paciente como segundo control', 'Health Literacy. Paciente activo. Paciente Experto', 'Uso del correo electrónico y redes sociales para comunicar con pacientes', 'Comunicar malas noticias', 'Enfoque Open Disclosure'], practica: ['Comunicación con un paciente pluripatológico polimedicado', 'Consentimiento Informado', 'Implicando al paciente en la seguridad como segundo control', 'Entrevista Motivacional', 'Open Disclosure', 'Uso de redes sociales para una gestión eficaz de la consulta']},
    {id: 'U3', es: 'Comunicación entre profesionales', en: 'Communication between professionals', pt: 'Comunicação entre profissionais', teoria: ['Enfoque SBAR', 'Trabajo en equipo y liderazgo clínico', 'La información en una sesión clínica'], practica: ['SBAR en contexto de instrucciones terapéuticas', 'SBAR e instrucciones terapéuticas escritas', 'Conducir sesión organizativa del equipo de trabajo', 'Presentar sesión clínica', 'Apoyo a la segunda víctima']},
    {id: 'U4', es: 'Comunicación interna, externa y de crisis', en: 'Internal, external and crisis communication', pt: 'Comunicação interna, externa e de crise', teoria: ['La comunicación interna en los equipos y centros sanitarios', 'La comunicación externa', 'Comunicación con los medios escritos, radio o televisión', 'Comunicación de crisis'], practica: ['Identificamos contenidos de un plan de comunicación interna para un hospital', 'Elaborar nota de prensa', 'Organización equipo comunicación de crisis']},
    {id: 'U5', es: 'Foros científicos y técnicos', en: 'Scientific and technical forums', pt: 'Fóruns científicos e técnicos', teoria: ['La comunicación de ponencias y comunicaciones', 'Comunicación: Sesiones clínicas'], practica: ['Comunicación científica', 'Redactar resumen para un artículo o una comunicación científica']},
    {id: 'U6', es: 'Cumplimiento terapéutico', en: 'Treatment adherence', pt: 'Adesão terapêutica', teoria: ['Entrevista motivacional y otras estrategias para incrementar cumplimiento terapéutico'], practica: []},
    {id: 'U7', es: 'Resiliencia', en: 'Resilience', pt: 'Resiliência', teoria: ['Mejora resiliencia'], practica: []}
  ],
  /* criterios de corrección de la defensa: texto LITERAL de la guía (pág. 9), troceado */
  criterios: [
    {id: 'idoneidad', lit: 'la idonedidad de la solución al problema presentado', es: 'Idoneidad de la solución', en: 'Suitability of the solution', pt: 'Adequação da solução'},
    {id: 'viabilidad', lit: 'la coherencia y viabilidad práctica de la propuesta', es: 'Coherencia y viabilidad práctica', en: 'Coherence and practical feasibility', pt: 'Coerência e viabilidade prática'},
    {id: 'orden', lit: 'La corrección y orden de la exposición', es: 'Corrección y orden', en: 'Correctness and order', pt: 'Correção e ordem'},
    {id: 'original', lit: 'la originalidad', es: 'Originalidad', en: 'Originality', pt: 'Originalidade'},
    {id: 'teoria', lit: 'demostrar que se conocen los postulados teóricos que enmarcan y delimitan el problema y sus soluciones', es: 'Marco teórico', en: 'Theoretical framework', pt: 'Enquadramento teórico'},
    {id: 'claridad', lit: 'La claridad de la exposición', es: 'Claridad', en: 'Clarity', pt: 'Clareza'},
    {id: 'concreta', lit: 'Que la exposición sea concreta y no se divage', es: 'Concreción, sin divagar', en: 'To the point, no digressions', pt: 'Concisão, sem divagar'},
    {id: 'directa', lit: 'Que la respuesta sea directa y clara. Que solo se conteste a lo que se pregunta', es: 'Respuesta directa: solo lo que se pregunta', en: 'Direct answers: only what is asked', pt: 'Resposta direta: só o que se pergunta'}
  ]
};
