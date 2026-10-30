import { describe, expect, it } from 'vitest'
import { deserializar, serializar, VERSION_GUARDADO } from '../core/guardado.ts'
import { siguiente } from '../core/rng.ts'
import {
  aplicarDecisiones,
  crearPartida,
  resolverCrisis,
  resolverEvento,
  resultado,
  type Estado,
  type OpcionCrisis,
} from '../core/simulacion.ts'
import { BALANCE, type DecisionId, type DificultadId } from '../data/balance.ts'

const DECISIONES = Object.keys(BALANCE.decisiones) as DecisionId[]
const OPCIONES: OpcionCrisis[] = ['forzar', 'reposo', 'abandono']
const DIFICULTADES: (DificultadId | null)[] = [null, 'relajado', 'normal', 'exigente']

/** Da un paso al azar; con `azar` determinista, la misma secuencia sale igual. */
function paso(e: Estado, azar: (n: number) => number): Estado {
  if (e.fase === 'evento') return resolverEvento(e, azar(2))
  // El abandono termina la partida: se elige poco para que haya partidas largas.
  if (e.fase === 'crisis') return resolverCrisis(e, OPCIONES[azar(10) === 0 ? 2 : azar(2)]!)
  return aplicarDecisiones(
    e,
    e.asignaturas.map(() => DECISIONES[azar(DECISIONES.length)]!),
  )
}

function azarDesde(semilla: number) {
  let rng = semilla * 104729
  return (n: number) => {
    let valor: number
    ;[valor, rng] = siguiente(rng)
    return Math.floor(valor * n)
  }
}

/** Recorre una partida y devuelve todos sus estados. */
function estadosDe(semilla: number): Estado[] {
  const azar = azarDesde(semilla)
  const cursos = BALANCE.asignaturas.slice(0, 3 + azar(2))
  let e = crearPartida(semilla, cursos, DIFICULTADES[azar(DIFICULTADES.length)]!)
  const estados = [e]
  while (e.fase !== 'fin') {
    e = paso(e, azar)
    estados.push(e)
  }
  return estados
}

const valido = () => crearPartida(1, BALANCE.asignaturas, 'normal')
/** Guardado de `valido()` con un cambio aplicado sobre el JSON. */
function alterado(cambio: (datos: { version: number; estado: Record<string, unknown> }) => void) {
  const datos = JSON.parse(serializar(valido()))
  cambio(datos)
  return JSON.stringify(datos)
}

describe('guardado de partida', () => {
  it('ida y vuelta sin pérdidas en cada estado de 200 partidas al azar', () => {
    const fases = new Set<string>()
    for (let semilla = 1; semilla <= 200; semilla++) {
      for (const e of estadosDe(semilla)) {
        fases.add(e.fase)
        expect(deserializar(serializar(e))).toStrictEqual(e)
      }
    }
    // Se han probado guardados en todas las fases, crisis y evento sin resolver incluidos.
    expect([...fases].sort()).toEqual(['crisis', 'decision', 'evento', 'fin'])
  })

  it('una partida recuperada sigue exactamente igual que la original', () => {
    for (let semilla = 1; semilla <= 50; semilla++) {
      const estados = estadosDe(semilla)
      const corte = estados[Math.floor(estados.length / 2)]!
      // Se juega el resto dos veces con el mismo azar: desde el original y desde el guardado.
      const seguir = (desde: Estado) => {
        const azar = azarDesde(semilla + 1000)
        let e = desde
        while (e.fase !== 'fin') e = paso(e, azar)
        return e
      }
      const original = seguir(corte)
      const recuperada = seguir(deserializar(serializar(corte))!)
      expect(recuperada).toStrictEqual(original)
      expect(resultado(recuperada)).toStrictEqual(resultado(original))
    }
  })

  it('guardar en plena crisis y recuperar deja la crisis por resolver', () => {
    let e = { ...valido(), estres: 79 }
    e = aplicarDecisiones(
      e,
      e.asignaturas.map(() => 'balanceada'),
    )
    expect(e.fase).toBe('crisis')
    const recuperada = deserializar(serializar(e))!
    expect(recuperada.fase).toBe('crisis')
    expect(resolverCrisis(recuperada, 'reposo')).toStrictEqual(resolverCrisis(e, 'reposo'))
  })

  it('descarta un guardado corrupto', () => {
    for (const texto of [
      '',
      '{',
      'null',
      '[]',
      '42',
      '"hola"',
      serializar(valido()).slice(0, -5),
    ]) {
      expect(deserializar(texto)).toBeNull()
    }
  })

  it('descarta un guardado de otra versión o sin versión', () => {
    expect(deserializar(alterado((d) => (d.version = VERSION_GUARDADO - 1)))).toBeNull()
    expect(deserializar(alterado((d) => (d.version = VERSION_GUARDADO + 1)))).toBeNull()
    expect(deserializar(JSON.stringify({ estado: valido() }))).toBeNull()
    // Lo que se guarda hoy lleva la versión actual.
    expect(JSON.parse(serializar(valido())).version).toBe(VERSION_GUARDADO)
  })

  it('descarta un estado con campos imposibles o incoherentes', () => {
    const casos: ((d: { estado: Record<string, unknown> }) => void)[] = [
      (d) => delete d.estado.asignaturas,
      (d) => (d.estado.estres = 140),
      (d) => (d.estado.semana = 0),
      (d) => (d.estado.semana = 2.5),
      (d) => (d.estado.fase = 'pausa'),
      (d) => (d.estado.dificultad = 'imposible'),
      (d) => (d.estado.asignaturas = []),
      (d) => (d.estado.evento = { id: 'no_existe', curso: 0, elegida: null }),
      // Un evento sin resolver tiene que estar en fase de evento, y al revés.
      (d) => (d.estado.evento = { id: 'mala_salud', curso: 0, elegida: null }),
      (d) => {
        d.estado.fase = 'evento'
        d.estado.evento = { id: 'mala_salud', curso: 9, elegida: null }
      },
      (d) => (d.estado.decisionesEnCurso = ['intensivo']),
    ]
    for (const caso of casos) expect(deserializar(alterado(caso))).toBeNull()
  })
})
