// Registro de partidas terminadas: una fila por partida, exportable a CSV.
// Sirve para comparar a los jugadores reales con el bot (Fase 4). No sale del navegador.

import { z } from 'zod'
import { resultado, type Estado } from './simulacion.ts'

const fila = z.object({
  fecha: z.string(),
  semilla: z.number(),
  dificultad: z.string(),
  cursos: z.number(),
  final: z.string(),
  rendimiento: z.number(),
  promedio: z.number(),
  aprobados: z.number(),
  semanas_jugadas: z.number(),
  semanas_rutina: z.number(),
  crisis: z.string(),
  forzar: z.number(),
  reposo: z.number(),
  retiro: z.number(),
  colapsos: z.number(),
  curso_retirado: z.string(),
  eventos: z.string(),
})

export type FilaRegistro = z.infer<typeof fila>

const dos = (n: number) => Math.round(n * 100) / 100

export function filaDePartida(e: Estado, fecha: string): FilaRegistro {
  const r = resultado(e)
  const crisis = e.historial.filter((s) => s.crisis !== null)
  const cuenta = (opcion: string) => crisis.filter((s) => s.crisis === opcion).length
  return {
    fecha,
    semilla: e.semilla,
    dificultad: e.dificultad ?? 'sin eventos',
    cursos: e.asignaturas.length,
    final: r.final,
    rendimiento: dos(r.ovr),
    promedio: dos(r.promedioGeneral),
    aprobados: r.asignaturas.filter((a) => a.aprobada).length,
    semanas_jugadas: e.historial.length,
    semanas_rutina: e.historial.filter((s) => {
      const activas = s.decisiones?.filter((_, i) => {
        const a = e.asignaturas[i]!
        return a.retirada === null || s.semana < a.retirada
      })
      return activas !== undefined && activas.length > 1 && new Set(activas).size === 1
    }).length,
    // Semana y opción de cada crisis, en orden: 4:forzar|9:reposo
    crisis: crisis.map((s) => `${s.semana}:${s.crisis}`).join('|'),
    forzar: cuenta('forzar'),
    reposo: cuenta('reposo'),
    retiro: cuenta('retiro'),
    colapsos: e.historial.filter((s) => s.perdida === 'colapso').length,
    curso_retirado: e.asignaturas.find((a) => a.retirada !== null)?.nombre ?? '',
    // Evento y opción elegida de cada semana: feriado:0|laptop:1
    eventos: e.historial
      .flatMap((s) => (s.evento ? [`${s.evento.id}:${s.evento.elegida}`] : []))
      .join('|'),
  }
}

const celda = (valor: string | number) => {
  const texto = String(valor)
  return /[",\n\r]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto
}

export function aCsv(filas: readonly FilaRegistro[]): string {
  const columnas = Object.keys(fila.shape) as (keyof FilaRegistro)[]
  return [columnas.join(','), ...filas.map((f) => columnas.map((c) => celda(f[c])).join(','))].join(
    '\r\n',
  )
}

/** Filas guardadas; un registro dañado se trata como vacío. */
export function leerFilas(texto: string | null): FilaRegistro[] {
  if (texto === null) return []
  try {
    return z.array(fila).parse(JSON.parse(texto))
  } catch {
    return []
  }
}
