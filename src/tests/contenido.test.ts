// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { deserializar, serializar } from '../core/guardado.ts'
import { aCsv, filaDePartida, leerFilas } from '../core/registro.ts'
import {
  aplicarDecisiones,
  crearPartida,
  resolverCrisis,
  resolverEvento,
  type Estado,
} from '../core/simulacion.ts'
import { BALANCE, type DificultadId } from '../data/balance.ts'
import { validarCatalogo } from '../data/esquemaEventos.ts'
import { EVENTOS, type DatosEvento } from '../data/eventos.ts'
import { CLAVE_GUARDADO } from '../store/guardado.ts'
import { useJuego } from '../store/juego.ts'
import { CLAVE_REGISTRO, leerRegistro } from '../store/registro.ts'

const NIVELES = Object.keys(BALANCE.dificultades) as DificultadId[]
const base = EVENTOS[0]!
const conCambio = (cambio: Partial<DatosEvento>) => [{ ...base, ...cambio }]

describe('esquema del catálogo', () => {
  it('acepta el catálogo actual: 40 eventos, mitad de cada tipo', () => {
    expect(() => validarCatalogo()).not.toThrow()
    expect(EVENTOS.filter((e) => e.tipo === 'bueno')).toHaveLength(20)
    expect(EVENTOS.filter((e) => e.tipo === 'malo')).toHaveLength(20)
  })

  it('rechaza eventos mal escritos', () => {
    const opcion = base.opciones[0]
    const malos: DatosEvento[][] = [
      [base, base],
      conCambio({ titulo: ' ' }),
      conCambio({ situacion: 'Pasa algo en {materia}.' }),
      conCambio({ opciones: [{ texto: 'Nada', efecto: {} }, opcion] }),
      conCambio({ opciones: [{ texto: 'Absurdo', efecto: { estres: 500 } }, opcion] }),
      conCambio({ opciones: [{ texto: 'Sin efecto', efecto: { multHoras: 1 } }, opcion] }),
      // Un evento bueno cuya opción solo perjudica, y uno malo cuya opción solo beneficia.
      conCambio({ opciones: [{ texto: 'Mala', efecto: { estres: 5 } }, opcion] }),
      conCambio({ tipo: 'malo' }),
    ]
    for (const lista of malos) expect(() => validarCatalogo(lista)).toThrow()
  })
})

describe('cada evento y cada opción', () => {
  // Situaciones límite: estrés en los extremos, curso vacío, lleno y sin horas.
  const situaciones: Partial<Estado>[] = [{ estres: 0 }, { estres: 79 }, { estres: 100 }]
  const entregas = [0, BALANCE.entregasPosibles]

  it('deja un estado posible, se puede guardar y la partida sigue hasta el final', () => {
    for (const evento of EVENTOS) {
      for (const nivel of NIVELES) {
        for (const opcion of [0, 1]) {
          for (const situacion of situaciones) {
            for (const ent of entregas) {
              const inicial = crearPartida(1, BALANCE.asignaturas, nivel)
              const antes: Estado = {
                ...inicial,
                ...situacion,
                semana: 3,
                fase: 'evento',
                evento: { id: evento.id, curso: 1, elegida: null },
                asignaturas: inicial.asignaturas.map((a) => ({ ...a, ent })),
              }
              let e = resolverEvento(antes, opcion)
              expect(e.fase).toBe('decision')
              expect(e.evento?.elegida).toBe(opcion)
              expect(e.estres).toBeGreaterThanOrEqual(BALANCE.estresMin)
              expect(e.estres).toBeLessThanOrEqual(BALANCE.estresMax)
              // Un evento nunca lleva a la crisis si no se estaba ya en ella.
              if (antes.estres < BALANCE.crisis.umbralDisparo) {
                expect(e.estres).toBeLessThan(BALANCE.crisis.umbralDisparo)
              }
              for (const a of e.asignaturas) {
                expect(a.horTramo).toBeGreaterThanOrEqual(0)
                expect(a.ent).toBeGreaterThanOrEqual(0)
                expect(a.ent).toBeLessThanOrEqual(BALANCE.entregasPosibles)
              }
              expect(e.modificadores.multHoras).toBeGreaterThan(0)
              expect(deserializar(serializar(e))).toStrictEqual(e)

              e = aplicarDecisiones(
                e,
                e.asignaturas.map(() => 'salud'),
              )
              expect(e.semana).toBe(4)
              expect(Number.isFinite(e.estres)).toBe(true)
            }
          }
        }
      }
    }
  })
})

describe('registro de partidas', () => {
  beforeEach(() => {
    localStorage.clear()
    useJuego.getState().salir()
  })

  /** Termina la partida del store descansando siempre y forzando las crisis. */
  function terminar() {
    const juego = () => useJuego.getState()
    while (juego().estado!.fase !== 'fin') {
      const e = juego().estado!
      if (e.fase === 'evento') juego().elegirEvento(0)
      else if (e.fase === 'crisis') juego().resolver('forzar')
      else juego().decidir(e.asignaturas.map(() => 'balanceada'))
    }
  }

  it('anota cada partida terminada una sola vez, y sobrevive a jugar de nuevo', () => {
    useJuego.getState().nueva(3, 'normal', 7)
    expect(leerRegistro()).toHaveLength(0)
    terminar()
    expect(leerRegistro()).toHaveLength(1)
    expect(leerRegistro()[0]).toMatchObject({ semilla: 7, dificultad: 'normal', cursos: 3 })

    useJuego.getState().salir()
    expect(localStorage.getItem(CLAVE_GUARDADO)).toBeNull()
    expect(leerRegistro()).toHaveLength(1)

    useJuego.getState().nueva(4, 'exigente', 8)
    terminar()
    expect(leerRegistro().map((f) => f.semilla)).toEqual([7, 8])
  })

  it('cuenta las crisis, el retiro y los eventos', () => {
    let e: Estado = { ...crearPartida(1, BALANCE.asignaturas, 'normal'), estres: 79 }
    e = aplicarDecisiones(
      e,
      e.asignaturas.map(() => 'balanceada'),
    )
    e = resolverCrisis(e, 'retiro', 2)
    e = { ...e, fase: 'evento', evento: { id: 'feriado', curso: 0, elegida: null } }
    e = resolverEvento(e, 1)
    e = aplicarDecisiones(
      e,
      e.asignaturas.map(() => 'salud'),
    )
    const f = filaDePartida(e, '2026-01-01')
    expect(f).toMatchObject({
      crisis: '1:retiro',
      retiro: 1,
      forzar: 0,
      curso_retirado: 'Física',
      eventos: 'feriado:1',
      semanas_jugadas: 2,
    })
  })

  it('el CSV tiene cabecera, una fila por partida y escapa las comas', () => {
    const f = filaDePartida(crearPartida(1, BALANCE.asignaturas), 'a,"b"')
    const lineas = aCsv([f, f]).split('\r\n')
    expect(lineas).toHaveLength(3)
    expect(lineas[0]!.startsWith('fecha,semilla,dificultad')).toBe(true)
    expect(lineas[1]!.startsWith('"a,""b""",1,')).toBe(true)
  })

  it('un registro dañado cuenta como vacío', () => {
    expect(leerFilas(null)).toEqual([])
    expect(leerFilas('{')).toEqual([])
    expect(leerFilas('[{"semilla":"x"}]')).toEqual([])
    localStorage.setItem(CLAVE_REGISTRO, 'basura')
    expect(leerRegistro()).toEqual([])
  })
})
