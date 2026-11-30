import { create } from 'zustand'
import {
  aplicarDecisiones,
  crearPartida,
  resolverCrisis,
  resolverEvento,
  type Estado,
  type OpcionCrisis,
  type RegistroSemana,
} from '../core/simulacion.ts'
import { BALANCE, type DecisionId, type DificultadId } from '../data/balance.ts'
import { borrarGuardado, escribirGuardado, leerGuardado } from './guardado.ts'
import { anotarPartida } from './registro.ts'

export const NOMBRES_ASIGNATURAS = BALANCE.asignaturas.map((a) => a.nombre)

interface Juego {
  estado: Estado | null
  /** Semanas cerradas por la última acción, para mostrar qué pasó. */
  resumen: RegistroSemana[]
  /** Partida guardada que se puede continuar desde el inicio. */
  guardada: Estado | null
  /** true si había un guardado que no se pudo recuperar (corrupto o de otra versión). */
  guardadoDescartado: boolean
  /** `dificultad` null juega sin eventos. */
  nueva(cantidad: number, dificultad: DificultadId | null, semilla?: number): void
  elegirEvento(opcion: number): void
  decidir(decisiones: DecisionId[]): void
  /** `curso` es el que se retira, solo con la opción de retiro. */
  resolver(opcion: OpcionCrisis, curso?: number): void
  /** Vuelve al inicio sin perder la partida: se puede continuar después. */
  pausar(): void
  continuar(): void
  /** Termina la partida y borra el guardado. */
  salir(): void
}

const semillaAlAzar = () => Math.floor(Math.random() * 2 ** 31)

/** Estado del store al abrir el juego: si hay partida guardada, se retoma donde quedó. */
export function estadoAlAbrir(): Pick<
  Juego,
  'estado' | 'resumen' | 'guardada' | 'guardadoDescartado'
> {
  const { estado, descartado } = leerGuardado()
  return { estado, resumen: [], guardada: estado, guardadoDescartado: descartado }
}

export const useJuego = create<Juego>((set, get) => {
  /** Cada estado nuevo se guarda en cuanto existe: recargar nunca pierde una decisión. */
  const fijar = (estado: Estado, extra: Partial<Juego> = {}) => {
    escribirGuardado(estado)
    // La partida se anota una sola vez: en el paso que la termina.
    if (estado.fase === 'fin' && get().estado?.fase !== 'fin') anotarPartida(estado)
    set({ estado, guardada: estado, guardadoDescartado: false, ...extra })
  }
  const avanzar = (paso: (e: Estado) => Estado) => {
    const previo = get().estado
    if (!previo) return
    const estado = paso(previo)
    if (estado !== previo) {
      fijar(estado, { resumen: estado.historial.slice(previo.historial.length) })
    }
  }
  return {
    ...estadoAlAbrir(),
    nueva: (cantidad, dificultad, semilla = semillaAlAzar()) =>
      fijar(crearPartida(semilla, BALANCE.asignaturas.slice(0, cantidad), dificultad), {
        resumen: [],
      }),
    // Resolver el evento no cierra ninguna semana: el resumen de la anterior sigue a la vista.
    elegirEvento: (opcion) => {
      const previo = get().estado
      if (!previo) return
      const estado = resolverEvento(previo, opcion)
      if (estado !== previo) fijar(estado)
    },
    decidir: (decisiones) => avanzar((e) => aplicarDecisiones(e, decisiones)),
    resolver: (opcion, curso) => avanzar((e) => resolverCrisis(e, opcion, curso)),
    pausar: () => set({ estado: null, resumen: [] }),
    continuar: () => {
      const guardada = get().guardada
      if (guardada) set({ estado: guardada, resumen: [] })
    },
    salir: () => {
      borrarGuardado()
      set({ estado: null, resumen: [], guardada: null, guardadoDescartado: false })
    },
  }
})
