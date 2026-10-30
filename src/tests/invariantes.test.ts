import { describe, expect, it } from 'vitest'
import {
  aplicarDecisiones,
  crearPartida,
  cursosActivos,
  puedeRetirar,
  resolverCrisis,
  resolverEvento,
  resultado,
  type Estado,
  type OpcionCrisis,
} from '../core/simulacion.ts'
import { siguiente } from '../core/rng.ts'
import { BALANCE, type DecisionId, type DificultadId } from '../data/balance.ts'

const DECISIONES = Object.keys(BALANCE.decisiones) as DecisionId[]
const OPCIONES: OpcionCrisis[] = ['forzar', 'forzar', 'reposo', 'reposo', 'retiro', 'abandono']
const DIFICULTADES: (DificultadId | null)[] = [null, 'relajado', 'normal', 'exigente']

/** Una decisión por curso, una opción de crisis (con el curso, si es un retiro) o una opción de evento. */
type Accion = DecisionId[] | OpcionCrisis | [OpcionCrisis, number] | number

const aplicar = (e: Estado, accion: Accion): Estado =>
  typeof accion === 'number'
    ? resolverEvento(e, accion)
    : typeof accion === 'string'
      ? resolverCrisis(e, accion)
      : typeof accion[1] === 'number'
        ? resolverCrisis(e, accion[0] as OpcionCrisis, accion[1])
        : aplicarDecisiones(e, accion as DecisionId[])

function congelar<T>(valor: T): T {
  if (typeof valor === 'object' && valor !== null && !Object.isFrozen(valor)) {
    Object.freeze(valor)
    Object.values(valor).forEach(congelar)
  }
  return valor
}

/** El retiro solo se elige cuando se puede, y sobre un curso que se siga cursando. */
function opcionCrisis(e: Estado, opcion: OpcionCrisis, azar: (n: number) => number): Accion {
  if (opcion !== 'retiro') return opcion
  if (!puedeRetirar(e)) return 'forzar'
  const activos = cursosActivos(e)
  return ['retiro', activos[azar(activos.length)]!]
}

/** Juega una partida al azar. Cada estado se congela: si el núcleo mutara su entrada, lanzaría. */
function partidaAlAzar(semilla: number): {
  estados: Estado[]
  acciones: Accion[]
} {
  let rng = semilla * 7919
  const azar = (n: number) => {
    let valor: number
    ;[valor, rng] = siguiente(rng)
    return Math.floor(valor * n)
  }
  const cursos = BALANCE.asignaturas.slice(0, 3 + azar(2))
  let e = congelar(crearPartida(semilla, cursos, DIFICULTADES[azar(DIFICULTADES.length)]!))
  const estados = [e]
  const acciones: Accion[] = []
  while (e.fase !== 'fin') {
    const accion: Accion =
      e.fase === 'evento'
        ? azar(2)
        : e.fase === 'crisis'
          ? opcionCrisis(e, OPCIONES[azar(OPCIONES.length)]!, azar)
          : e.asignaturas.map(() => DECISIONES[azar(DECISIONES.length)]!)
    e = congelar(aplicar(e, accion))
    acciones.push(accion)
    estados.push(e)
  }
  return { estados, acciones }
}

describe('invariantes en partidas al azar', () => {
  const partidas = Array.from({ length: 1500 }, (_, i) => partidaAlAzar(i + 1))

  it('cada estado respeta los rangos de las reglas', () => {
    for (const { estados } of partidas) {
      for (const e of estados) {
        expect(e.estres).toBeGreaterThanOrEqual(BALANCE.estresMin)
        expect(e.estres).toBeLessThanOrEqual(BALANCE.estresMax)
        expect(e.semana).toBeGreaterThanOrEqual(1)
        expect(e.semana).toBeLessThanOrEqual(BALANCE.semanasTotales)
        for (const a of e.asignaturas) {
          expect(a.horTramo).toBeGreaterThanOrEqual(0)
          expect(a.ent).toBeLessThanOrEqual(BALANCE.entregasPosibles)
          for (const nota of a.notas) {
            expect(nota).toBeGreaterThanOrEqual(BALANCE.nota.min)
            expect(nota).toBeLessThanOrEqual(BALANCE.nota.max)
          }
        }
      }
    }
  })

  it('el historial registra cada semana una sola vez y en orden', () => {
    for (const { estados } of partidas) {
      const fin = estados.at(-1)!
      expect(fin.historial.map((r) => r.semana)).toEqual(fin.historial.map((_, i) => i + 1))
      if (fin.salida) continue
      expect(fin.semana).toBe(BALANCE.semanasTotales)
      expect(fin.historial).toHaveLength(BALANCE.semanasConDecision)
      // Un curso retirado conserva solo los parciales rendidos antes de la semana del retiro.
      for (const a of fin.asignaturas) {
        const rendidos = BALANCE.semanasParcial.filter((s) => a.retirada === null || s < a.retirada)
        expect(a.notas).toHaveLength(rendidos.length)
      }
    }
  })

  it('la crisis solo se abre con estrés ≥ 80 y nunca dos semanas seguidas sin rearme', () => {
    for (const { estados } of partidas) {
      let armada = true
      for (const e of estados) {
        if (e.fase === 'crisis') {
          expect(e.estres).toBeGreaterThanOrEqual(BALANCE.crisis.umbralDisparo)
          expect(armada).toBe(true)
        }
        armada = e.crisisArmada
      }
    }
  })

  it('el resultado final es coherente', () => {
    for (const { estados } of partidas) {
      const fin = estados.at(-1)!
      const r = resultado(fin)
      expect(r.ovr).toBeGreaterThanOrEqual(BALANCE.ovr.min)
      expect(r.ovr).toBeLessThanOrEqual(BALANCE.ovr.max)
      expect(r.final === fin.salida).toBe(fin.salida !== null)
      if (r.final === 'beca') {
        expect(BALANCE.beca.ovrMinPorCursos[fin.asignaturas.length]).toBeDefined()
        expect(r.asignaturas.every((a) => a.aprobada)).toBe(true)
      }
      for (const a of r.asignaturas) {
        if (a.aprobada) expect(a.promedio).toBeGreaterThanOrEqual(10.5 - 1e-9)
      }
    }
  })

  it('el estado sobrevive a guardarse como JSON y la partida se reproduce igual', () => {
    for (const { estados, acciones } of partidas.slice(0, 200)) {
      // Se retoma desde una copia serializada a mitad de partida.
      const mitad = Math.floor(acciones.length / 2)
      let e: Estado = JSON.parse(JSON.stringify(estados[mitad]))
      expect(e).toEqual(estados[mitad])
      for (const accion of acciones.slice(mitad)) {
        e = aplicar(e, accion)
      }
      expect(e).toEqual(estados.at(-1))
    }
  })
})
