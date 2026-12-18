// Guardado de partida: convierte un Estado en texto y lo recupera validándolo.
// Funciones puras: dónde se guarda el texto lo decide src/store.

import { z } from 'zod'
import { BALANCE } from '../data/balance.ts'
import { EVENTOS } from '../data/eventos.ts'
import type { Estado } from './simulacion.ts'

/** Sube cuando cambia la forma del Estado; un guardado de otra versión se descarta. */
export const VERSION_GUARDADO = 2

const decision = z.enum(['intensivo', 'balanceada', 'salud'])
const evento = z.object({
  id: z.string().refine((id) => EVENTOS.some((e) => e.id === id), 'evento desconocido'),
  curso: z.number().int().min(0),
  elegida: z.number().int().min(0).max(1).nullable(),
})
const asignatura = z.object({
  nombre: z.string(),
  horObjetivo: z.number().positive(),
  horTramo: z.number().min(0),
  ent: z.number().int().min(0),
  notas: z.array(z.number().min(0).max(20)).max(BALANCE.semanasParcial.length),
  retirada: z.number().int().min(1).nullable(),
})
const asignaturas = z.array(asignatura).min(BALANCE.asignaturasMin).max(BALANCE.asignaturasMax)

const esquema = z.object({
  semilla: z.number().int(),
  rng: z.number().int(),
  semana: z.number().int().min(1).max(BALANCE.semanasTotales),
  estres: z.number().min(BALANCE.estresMin).max(BALANCE.estresMax),
  fase: z.enum(['decision', 'evento', 'crisis', 'fin']),
  crisisArmada: z.boolean(),
  salida: z.enum(['abandono', 'sabatico']).nullable(),
  dificultad: z.enum(['relajado', 'normal', 'exigente']).nullable(),
  evento: evento.nullable(),
  modificadores: z.object({ multHoras: z.number().positive() }),
  asignaturas,
  decisionesEnCurso: z.array(decision).nullable(),
  asignaturasPrevias: asignaturas.nullable(),
  historial: z.array(
    z.object({
      semana: z.number().int().min(1),
      decisiones: z.array(decision).nullable(),
      perdida: z.enum(['colapso', 'reposo']).nullable(),
      crisis: z.enum(['forzar', 'reposo', 'retiro', 'sabatico', 'abandono']).nullable(),
      retiro: z.number().int().min(0).nullable(),
      estres: z.number(),
      notas: z.array(z.number()).nullable(),
      detalle: z
        .array(
          z.object({
            hor: z.number(),
            bloqueo: z.boolean(),
            rendido: z.boolean(),
            // Las partidas guardadas antes de añadir el desglose no traen el azar.
            ruido: z.number().default(0),
          }),
        )
        .nullable(),
      evento: evento.nullable(),
    }),
  ),
})

const guardado = z.object({ version: z.literal(VERSION_GUARDADO), estado: esquema })

export function serializar(estado: Estado): string {
  return JSON.stringify({ version: VERSION_GUARDADO, estado })
}

/** Estado guardado, o null si el texto está corrupto, es de otra versión o no es coherente. */
export function deserializar(texto: string): Estado | null {
  let datos: unknown
  try {
    datos = JSON.parse(texto)
  } catch {
    return null
  }
  const leido = guardado.safeParse(datos)
  if (!leido.success) return null
  const estado = leido.data.estado satisfies Estado
  // Coherencia entre campos que el esquema no ve por separado.
  const cursos = estado.asignaturas.length
  if (estado.evento && estado.evento.curso >= cursos) return null
  if (estado.decisionesEnCurso && estado.decisionesEnCurso.length !== cursos) return null
  if (estado.asignaturasPrevias && estado.asignaturasPrevias.length !== cursos) return null
  if (estado.asignaturas.filter((a) => a.retirada !== null).length > BALANCE.retiro.maxPorPartida)
    return null
  if ((estado.fase === 'evento') !== (estado.evento?.elegida === null)) return null
  return estado
}
