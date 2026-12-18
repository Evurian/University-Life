import type { FinalId, OpcionCrisis } from '../core/simulacion.ts'
import { BALANCE, type DecisionId, type DificultadId, type ZonaId } from '../data/balance.ts'
import type { TipoEvento } from '../data/eventos.ts'

// Nombres que ve el jugador. En el código y en REGLAS.md los cursos son "asignaturas",
// los trabajos son "entregas" y tener los trabajos necesarios es la "regularidad".

export const ZONAS: Record<ZonaId, string> = {
  verde: 'Verde',
  amarilla: 'Amarilla',
  roja: 'Roja',
}

export const DECISIONES_CORTAS: Record<DecisionId, string> = {
  intensivo: 'Estudiar a fondo',
  balanceada: 'Trabajo semanal',
  salud: 'Descansar',
}

export const DIFICULTADES: Record<DificultadId, string> = {
  relajado: 'Más eventos buenos que malos, y los malos pesan menos.',
  normal: 'Tantos eventos buenos como malos.',
  exigente: 'Más eventos, casi todos malos, y pesan más.',
}

/** Para qué sirve cada acción, en una línea. */
export const INTENCION: Record<DecisionId, string> = {
  intensivo: 'Muchas horas de estudio para subir la nota, a costa de bastante estrés.',
  balanceada: 'Entregas 1 trabajo de ese curso y estudias un poco, con algo de estrés.',
  salud: 'No estudias ni entregas, pero el estrés baja.',
}

export const FINALES: Record<FinalId, { titulo: string; texto: string }> = {
  beca: {
    titulo: 'Beca',
    texto: 'Aprobaste todos tus cursos con un rendimiento sobresaliente.',
  },
  aprobado: {
    titulo: 'Aprobado',
    texto: 'Aprobaste todos los cursos del cuatrimestre.',
  },
  aprobado_parcial: {
    titulo: 'Aprobado parcial',
    texto: 'Aprobaste algunos cursos; el resto tendrás que volver a llevarlos.',
  },
  desaprobado: {
    titulo: 'Desaprobado',
    texto: 'No aprobaste ningún curso este cuatrimestre.',
  },
  sabatico: {
    titulo: 'Semestre sabático',
    texto:
      'Pausaste la carrera para recuperarte. Este cuatrimestre queda congelado: no apruebas ni desapruebas nada y lo retomarás más adelante.',
  },
  abandono: {
    titulo: 'Abandono',
    texto: 'Dejaste la carrera en medio de una crisis.',
  },
}

const { probColapso, alivioReposo, umbralDisparo } = BALANCE.crisis
const { alivioEstres: alivioRetiro, ultimaSemana: ultimaSemanaRetiro } = BALANCE.retiro

export const CRISIS: Record<OpcionCrisis, { titulo: string; texto: string }> = {
  forzar: {
    titulo: 'Forzar la semana',
    texto: `La semana sigue como la planeaste. Mientras el estrés esté en ${umbralDisparo} o más, cada semana hay un ${probColapso * 100} % de colapsar y perderla entera.`,
  },
  reposo: {
    titulo: 'Reposo forzado',
    texto: `El estrés baja ${alivioReposo} puntos, pero esta semana se anula: pierdes las horas y los trabajos que acabas de planear.`,
  },
  retiro: {
    titulo: 'Retirar un curso',
    texto: `Dejas un curso para siempre: el estrés baja ${alivioRetiro} puntos y la semana sigue como la planeaste en los demás. El curso ya no cuenta para la nota y pierdes la opción a la beca. Una sola vez, hasta la semana ${ultimaSemanaRetiro}.`,
  },
  sabatico: {
    titulo: 'Semestre sabático',
    texto:
      'Pausas la carrera para recuperarte. La partida termina ahora, pero el cuatrimestre queda congelado: no apruebas ni desapruebas nada. No se puede deshacer.',
  },
  abandono: {
    titulo: 'Abandonar la carrera',
    texto: 'La partida termina ahora. No se puede deshacer.',
  },
}

/** Tipo de evento con nombre y marca propios, para no depender solo del color. */
export const TIPO_EVENTO: Record<TipoEvento, { nombre: string; marca: string }> = {
  bueno: { nombre: 'Evento favorable', marca: '◆' },
  malo: { nombre: 'Evento adverso', marca: '▲' },
}

/** Cómo rinden las horas de estudio con un multiplicador semanal, en el mismo texto en todas partes. */
export const rendimientoHoras = (mult: number) =>
  `las horas de estudio rinden ${conSigno(Math.round((mult - 1) * 100))} %`

/** Exigencia de un curso según las horas que pide, comparadas con las de referencia. */
export const exigencia = (horObjetivo: number) =>
  horObjetivo > BALANCE.nota.horObjetivo
    ? 'Exigente'
    : horObjetivo < BALANCE.nota.horObjetivo
      ? 'Ligero'
      : 'Medio'

/** Texto de un evento con el nombre del curso afectado. */
export const textoEvento = (texto: string, curso: string) => texto.replaceAll('{curso}', curso)

export const n1 = (valor: number) => valor.toFixed(1)
/** Un decimal y signo explícito, para sumandos de una nota: «+3.2», «−0.4». */
export const conSigno1 = (valor: number) => `${valor < 0 ? '−' : '+'}${Math.abs(valor).toFixed(1)}`
export const conSigno = (valor: number) => (valor > 0 ? `+${valor}` : `${valor}`.replace('-', '−'))

export const GUARDADO = {
  titulo: 'Tienes una partida a medias',
  reemplazo: 'La partida se guarda sola en cada paso. Empezar una nueva reemplaza la guardada.',
  descartado:
    'No se pudo recuperar la partida guardada (estaba dañada o es de una versión anterior del juego). Empieza una nueva.',
}
