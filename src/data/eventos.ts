// Catálogo de eventos (REGLAS.md, sección 7). Cada evento es un dilema con dos opciones.
// Los efectos son los del nivel Normal; el núcleo aplica el peso de la dificultad.

export type TipoEvento = 'bueno' | 'malo'

export interface EfectoEvento {
  /** Cambio inmediato de estrés. */
  estres?: number
  /** Horas de estudio que gana o pierde el curso afectado. */
  horas?: number
  /** Trabajos que gana o pierde el curso afectado. */
  trabajos?: number
  /** Multiplicador de las horas de estudio de todos los cursos, solo esta semana. */
  multHoras?: number
}

export interface OpcionEvento {
  texto: string
  efecto: EfectoEvento
}

export interface DatosEvento {
  id: string
  tipo: TipoEvento
  titulo: string
  /** `{curso}` se sustituye por el nombre del curso afectado. */
  situacion: string
  opciones: [OpcionEvento, OpcionEvento]
}

export const EVENTOS: DatosEvento[] = [
  // Buenos: las dos opciones benefician
  {
    id: 'feriado',
    tipo: 'bueno',
    titulo: 'Feriado largo',
    situacion: 'Se junta un feriado con el fin de semana y tienes tres días libres.',
    opciones: [
      { texto: 'Desconectar del todo', efecto: { estres: -10 } },
      { texto: 'Adelantar {curso}', efecto: { horas: 6 } },
    ],
  },
  {
    id: 'grupo_estudio',
    tipo: 'bueno',
    titulo: 'Grupo de estudio',
    situacion: 'Unos compañeros se juntan a repasar {curso} y te invitan.',
    opciones: [
      { texto: 'Ir a la sesión completa', efecto: { horas: 8, estres: 2 } },
      { texto: 'Pedir solo los apuntes', efecto: { horas: 4 } },
    ],
  },
  {
    id: 'trabajo_perdonado',
    tipo: 'bueno',
    titulo: 'El profesor perdona un trabajo',
    situacion: 'En {curso} dan por entregado un trabajo a todo el salón.',
    opciones: [
      { texto: 'Aceptarlo y seguir', efecto: { trabajos: 1 } },
      { texto: 'Hacerlo igual, como repaso', efecto: { horas: 5 } },
    ],
  },
  {
    id: 'clase_suspendida',
    tipo: 'bueno',
    titulo: 'Clase suspendida',
    situacion: 'Un profesor avisa a última hora de que no viene. Tienes la mañana libre.',
    opciones: [
      { texto: 'Volver a casa a dormir', efecto: { estres: -7 } },
      { texto: 'Aprovechar en la biblioteca', efecto: { multHoras: 1.2 } },
    ],
  },
  {
    id: 'tutoria',
    tipo: 'bueno',
    titulo: 'Tutoría gratuita',
    situacion: 'La facultad abre tutorías con alumnos de últimos ciclos.',
    opciones: [
      { texto: 'Una sesión de {curso}', efecto: { horas: 6 } },
      { texto: 'Resolver dudas de todos los cursos', efecto: { multHoras: 1.15 } },
    ],
  },
  {
    id: 'visita_familia',
    tipo: 'bueno',
    titulo: 'Fin de semana en familia',
    situacion: 'Tu familia te propone pasar el fin de semana con ellos.',
    opciones: [
      { texto: 'Ir los dos días', efecto: { estres: -12, multHoras: 0.85 } },
      { texto: 'Pasar solo a almorzar', efecto: { estres: -4 } },
    ],
  },
  {
    id: 'apuntes',
    tipo: 'bueno',
    titulo: 'Apuntes heredados',
    situacion: 'Un alumno mayor te pasa su cuaderno completo de {curso}.',
    opciones: [
      { texto: 'Estudiarlos a fondo', efecto: { horas: 7 } },
      { texto: 'Guardarlos y quedarte tranquilo', efecto: { estres: -5 } },
    ],
  },
  {
    id: 'banco_examenes',
    tipo: 'bueno',
    titulo: 'Banco de exámenes',
    situacion: 'El centro de estudiantes publica exámenes pasados de {curso}.',
    opciones: [
      { texto: 'Resolverlos todos', efecto: { horas: 6 } },
      { texto: 'Mirar solo los tipos de pregunta', efecto: { horas: 3, estres: -3 } },
    ],
  },
  {
    id: 'partido',
    tipo: 'bueno',
    titulo: 'Partido con amigos',
    situacion: 'Se arma un partido el sábado y falta uno.',
    opciones: [
      { texto: 'Jugar toda la tarde', efecto: { estres: -9 } },
      { texto: 'Jugar un rato y volver a {curso}', efecto: { estres: -4, horas: 3 } },
    ],
  },
  {
    id: 'equipo_adelanta',
    tipo: 'bueno',
    titulo: 'Tu grupo se adelantó',
    situacion:
      'Tus compañeros de {curso} terminaron el trabajo en equipo sin que tuvieras que pedirlo.',
    opciones: [
      { texto: 'Entregarlo ya', efecto: { trabajos: 1 } },
      { texto: 'Agradecer y tomarte la tarde', efecto: { estres: -6 } },
    ],
  },
  {
    id: 'horas_consulta',
    tipo: 'bueno',
    titulo: 'Horas de consulta',
    situacion: 'El profesor de {curso} abre horas de consulta esta semana.',
    opciones: [
      { texto: 'Llevar todas tus dudas', efecto: { horas: 6 } },
      { texto: 'Preguntar lo justo y salir', efecto: { horas: 3, estres: -2 } },
    ],
  },
  {
    id: 'practica_aplazada',
    tipo: 'bueno',
    titulo: 'Práctica aplazada',
    situacion: 'Postergan una práctica de {curso} para la próxima semana.',
    opciones: [
      { texto: 'Respirar y bajar el ritmo', efecto: { estres: -8 } },
      { texto: 'Aprovechar para adelantar', efecto: { horas: 5 } },
    ],
  },
  {
    id: 'sala_estudio',
    tipo: 'bueno',
    titulo: 'Sala de estudio nueva',
    situacion: 'Abren una sala silenciosa cerca de tu facultad.',
    opciones: [
      { texto: 'Instalarte allí toda la semana', efecto: { multHoras: 1.2 } },
      { texto: 'Ir solo a leer sin apuro', efecto: { estres: -5 } },
    ],
  },
  {
    id: 'companero_explica',
    tipo: 'bueno',
    titulo: 'Un compañero te explica',
    situacion: 'Alguien de tu salón domina {curso} y se ofrece a explicarte.',
    opciones: [
      { texto: 'Pasar la tarde resolviendo ejercicios', efecto: { horas: 6 } },
      { texto: 'Repasar lo básico con un café', efecto: { horas: 3, estres: -3 } },
    ],
  },
  {
    id: 'cumpleanos',
    tipo: 'bueno',
    titulo: 'Cumpleaños de un amigo',
    situacion: 'Te invitan a celebrar el sábado con tu grupo de siempre.',
    opciones: [
      { texto: 'Quedarte hasta el final', efecto: { estres: -10 } },
      { texto: 'Ir un rato y volver a {curso}', efecto: { estres: -4, horas: 2 } },
    ],
  },
  {
    id: 'curso_en_linea',
    tipo: 'bueno',
    titulo: 'Curso en línea gratuito',
    situacion: 'Encuentras un curso corto y muy claro sobre {curso}.',
    opciones: [
      { texto: 'Hacerlo completo', efecto: { horas: 7 } },
      { texto: 'Tomar solo sus técnicas de estudio', efecto: { multHoras: 1.1 } },
    ],
  },
  {
    id: 'parte_lista',
    tipo: 'bueno',
    titulo: 'Tu parte ya estaba lista',
    situacion: 'Lo que avanzaste en {curso} basta para el trabajo de esta semana.',
    opciones: [
      { texto: 'Entregarlo de una vez', efecto: { trabajos: 1 } },
      { texto: 'Darte la tarde libre', efecto: { estres: -6 } },
    ],
  },
  {
    id: 'domingo_libre',
    tipo: 'bueno',
    titulo: 'Un domingo sin pendientes',
    situacion: 'Por una vez, el domingo amanece sin nada urgente.',
    opciones: [
      { texto: 'No abrir ni un cuaderno', efecto: { estres: -9 } },
      { texto: 'Ordenar tu semana con calma', efecto: { multHoras: 1.15 } },
    ],
  },
  {
    id: 'egresado',
    tipo: 'bueno',
    titulo: 'Consejo de un egresado',
    situacion: 'Un egresado de tu carrera te cuenta cómo organizaba sus semanas.',
    opciones: [
      { texto: 'Copiar su método de estudio', efecto: { multHoras: 1.2 } },
      { texto: 'Quedarte con que todo pasa', efecto: { estres: -6 } },
    ],
  },
  {
    id: 'vale_comedor',
    tipo: 'bueno',
    titulo: 'Vales de comedor',
    situacion: 'Bienestar universitario te da vales de almuerzo por esta semana.',
    opciones: [
      { texto: 'Comer sin preocuparte de nada', efecto: { estres: -7 } },
      { texto: 'Usar el tiempo de cocinar para {curso}', efecto: { horas: 4 } },
    ],
  },

  // Malos: las dos opciones cuestan
  {
    id: 'mala_salud',
    tipo: 'malo',
    titulo: 'Semana de mala salud',
    situacion: 'Amaneces resfriado y con fiebre.',
    opciones: [
      { texto: 'Guardar reposo', efecto: { multHoras: 0.7 } },
      { texto: 'Aguantar como si nada', efecto: { estres: 10 } },
    ],
  },
  {
    id: 'trabajo_sorpresa',
    tipo: 'malo',
    titulo: 'Trabajo sorpresa',
    situacion: 'En {curso} piden un informe adicional para pasado mañana.',
    opciones: [
      { texto: 'Hacerlo de madrugada', efecto: { estres: 6 } },
      { texto: 'No presentarlo', efecto: { trabajos: -1 } },
    ],
  },
  {
    id: 'transporte',
    tipo: 'malo',
    titulo: 'Problemas de transporte',
    situacion: 'Hay paro de transportistas toda la semana.',
    opciones: [
      { texto: 'Madrugar y caminar', efecto: { estres: 5 } },
      { texto: 'Faltar a las clases de {curso}', efecto: { horas: -5 } },
    ],
  },
  {
    id: 'laptop',
    tipo: 'malo',
    titulo: 'Se malogró la laptop',
    situacion: 'Tu laptop no enciende justo cuando más la necesitas.',
    opciones: [
      { texto: 'Correr a repararla hoy', efecto: { estres: 7 } },
      { texto: 'Usar la sala de cómputo', efecto: { multHoras: 0.8 } },
    ],
  },
  {
    id: 'problema_familiar',
    tipo: 'malo',
    titulo: 'Asunto familiar',
    situacion: 'En casa necesitan que ayudes varios días.',
    opciones: [
      { texto: 'Acompañar a tu familia', efecto: { multHoras: 0.75 } },
      { texto: 'Seguir con todo y cargar con la culpa', efecto: { estres: 9 } },
    ],
  },
  {
    id: 'clase_reprogramada',
    tipo: 'malo',
    titulo: 'Clase reprogramada',
    situacion: 'Mueven una clase de {curso} a un horario que te cruza con todo.',
    opciones: [
      { texto: 'Reorganizar tu semana', efecto: { estres: 4 } },
      { texto: 'Perderte esa clase', efecto: { horas: -4 } },
    ],
  },
  {
    id: 'discusion_grupo',
    tipo: 'malo',
    titulo: 'Discusión en el grupo',
    situacion: 'Tu equipo de {curso} se pelea por quién hace qué.',
    opciones: [
      { texto: 'Mediar hasta resolverlo', efecto: { estres: 6 } },
      { texto: 'Desentenderte del grupo', efecto: { horas: -4 } },
    ],
  },
  {
    id: 'trabajo_rechazado',
    tipo: 'malo',
    titulo: 'Trabajo rechazado',
    situacion: 'En {curso} te devuelven un trabajo por no seguir el formato.',
    opciones: [
      { texto: 'Rehacerlo esta noche', efecto: { estres: 7 } },
      { texto: 'Dejarlo como no entregado', efecto: { trabajos: -1 } },
    ],
  },
  {
    id: 'insomnio',
    tipo: 'malo',
    titulo: 'Noches sin dormir',
    situacion: 'Llevas varias noches dando vueltas en la cama.',
    opciones: [
      { texto: 'Tirar de café', efecto: { estres: 8 } },
      { texto: 'Recuperar sueño por las tardes', efecto: { multHoras: 0.8 } },
    ],
  },
  {
    id: 'corte_luz',
    tipo: 'malo',
    titulo: 'Corte de luz',
    situacion: 'Tu zona se queda sin electricidad toda una tarde.',
    opciones: [
      { texto: 'Irte a estudiar a otro sitio', efecto: { estres: 5 } },
      { texto: 'Dar la tarde por perdida en {curso}', efecto: { horas: -5 } },
    ],
  },
  {
    id: 'mudanza',
    tipo: 'malo',
    titulo: 'Mudanza imprevista',
    situacion: 'Tienes que dejar tu cuarto antes de lo previsto.',
    opciones: [
      { texto: 'Mudarte con calma', efecto: { multHoras: 0.8 } },
      { texto: 'Hacerlo todo en una noche', efecto: { estres: 8 } },
    ],
  },
  {
    id: 'entregas_cruzadas',
    tipo: 'malo',
    titulo: 'Entregas cruzadas',
    situacion: 'Una entrega de {curso} cae el mismo día que otra.',
    opciones: [
      { texto: 'Trabajar hasta tarde en las dos', efecto: { estres: 7 } },
      { texto: 'Dejar pasar la de {curso}', efecto: { trabajos: -1 } },
    ],
  },
  {
    id: 'cambio_profesor',
    tipo: 'malo',
    titulo: 'Cambio de profesor',
    situacion: 'En {curso} entra un profesor nuevo que empieza desde otro enfoque.',
    opciones: [
      { texto: 'Ponerte al día con su material', efecto: { estres: 5 } },
      { texto: 'Seguir con tus apuntes de antes', efecto: { horas: -5 } },
    ],
  },
  {
    id: 'turno_extra',
    tipo: 'malo',
    titulo: 'Turno extra',
    situacion: 'En tu trabajo de medio tiempo te piden cubrir varios turnos.',
    opciones: [
      { texto: 'Aceptar y estudiar menos', efecto: { multHoras: 0.75 } },
      { texto: 'Hacer los turnos sin soltar nada', efecto: { estres: 9 } },
    ],
  },
  {
    id: 'archivo_perdido',
    tipo: 'malo',
    titulo: 'Archivo perdido',
    situacion: 'Se corrompe el archivo de tu trabajo de {curso} y no tienes copia.',
    opciones: [
      { texto: 'Rehacerlo desde cero', efecto: { estres: 7 } },
      { texto: 'Asumir que no lo entregas', efecto: { trabajos: -1 } },
    ],
  },
  {
    id: 'obras',
    tipo: 'malo',
    titulo: 'Obras frente a casa',
    situacion: 'Empiezan a romper la pista frente a tu ventana.',
    opciones: [
      { texto: 'Buscar otro sitio para estudiar', efecto: { multHoras: 0.8 } },
      { texto: 'Estudiar con el ruido', efecto: { estres: 6 } },
    ],
  },
  {
    id: 'tramite',
    tipo: 'malo',
    titulo: 'Trámite urgente',
    situacion: 'La oficina de matrícula te pide un documento con plazo inmediato.',
    opciones: [
      { texto: 'Hacer cola toda la mañana', efecto: { estres: 4 } },
      { texto: 'Faltar a una clase de {curso}', efecto: { horas: -4 } },
    ],
  },
  {
    id: 'companero_falla',
    tipo: 'malo',
    titulo: 'Tu compañero no cumplió',
    situacion: 'Quien iba a hacer su parte en {curso} desaparece.',
    opciones: [
      { texto: 'Cubrir su parte', efecto: { estres: 6 } },
      { texto: 'Presentar lo que hay', efecto: { horas: -4 } },
    ],
  },
  {
    id: 'plataforma_caida',
    tipo: 'malo',
    titulo: 'Se cayó la plataforma',
    situacion: 'El aula virtual no funciona y el material de {curso} no aparece.',
    opciones: [
      { texto: 'Conseguirlo entre compañeros', efecto: { estres: 5 } },
      { texto: 'Esperar a que vuelva', efecto: { horas: -4 } },
    ],
  },
  {
    id: 'amigo_mal',
    tipo: 'malo',
    titulo: 'Un amigo te necesita',
    situacion: 'Alguien cercano pasa por un mal momento y te busca.',
    opciones: [
      { texto: 'Dedicarle varias tardes', efecto: { multHoras: 0.85 } },
      { texto: 'Atenderlo sin dejar de estudiar', efecto: { estres: 6 } },
    ],
  },
]

export function eventoPorId(id: string): DatosEvento {
  const evento = EVENTOS.find((e) => e.id === id)
  if (!evento) throw new Error(`No existe el evento ${id}`)
  return evento
}
