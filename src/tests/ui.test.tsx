// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { crearPartida } from '../core/simulacion.ts'
import { BALANCE } from '../data/balance.ts'
import { CLAVE_GUARDADO } from '../store/guardado.ts'
import { estadoAlAbrir, NOMBRES_ASIGNATURAS, useJuego } from '../store/juego.ts'
import { App } from '../ui/App.tsx'

const clic = (nombre: string | RegExp) =>
  fireEvent.click(screen.getByRole('button', { name: nombre }))
const titulo = () => screen.getByRole('heading', { level: 1 }).textContent
const confirmar = () => screen.getByRole('button', { name: 'Confirmar semana' })
/** Las dos opciones de un evento: son los botones que se pueden marcar. */
const opcionesDe = (dialogo: HTMLElement) =>
  within(dialogo)
    .getAllByRole('button')
    .filter((b) => b.hasAttribute('aria-pressed'))
/** Marca una opción del evento y confirma la elección. */
function elegirEnEvento(dialogo: HTMLElement, indice = 0) {
  fireEvent.click(opcionesDe(dialogo)[indice]!)
  fireEvent.click(within(dialogo).getByRole('button', { name: 'Confirmar elección' }))
}

/** Simula recargar la página: se desmonta todo y el store se vuelve a abrir desde el guardado. */
function recargar() {
  cleanup()
  useJuego.setState(estadoAlAbrir())
  render(<App />)
}

/** Deja la partida a una semana balanceada de la crisis. */
function alBordeDeLaCrisis() {
  useJuego.setState({ estado: { ...crearPartida(1, BALANCE.asignaturas), estres: 79 } })
  render(<App />)
  clic('Trabajo semanal en todos')
}

beforeEach(() => {
  localStorage.clear()
  useJuego.setState(estadoAlAbrir())
})
afterEach(cleanup)

describe('interfaz', () => {
  it('permite jugar una partida completa hasta la pantalla final', () => {
    render(<App />)
    clic('Empezar')
    expect(titulo()).toBe('Semana 1 de 16')

    let pasos = 0
    while (!screen.queryByText(/Fin del cuatrimestre/)) {
      const evento = screen.queryByRole('dialog', { name: /^Evento:/ })
      if (evento) elegirEnEvento(evento)
      else if (screen.queryByRole('dialog')) clic('Reposo forzado')
      else {
        clic('Trabajo semanal en todos')
        fireEvent.click(confirmar())
      }
      expect(++pasos).toBeLessThan(60)
    }

    expect(screen.getByText(/Semilla: \d+/)).toBeTruthy()
    expect(screen.getAllByRole('row')).toHaveLength(1 + 4)
    clic('Jugar de nuevo')
    expect(titulo()).toBe('UniversityLife')
  })

  it('explica cómo se juega antes de empezar y lo mantiene a mano en la partida', () => {
    render(<App />)
    const reglas = screen.getByRole('region', { name: 'Cómo se juega' })
    expect(reglas.textContent).toContain('Estudiar a fondo')
    expect(reglas.textContent).toContain('Trabajo semanal')
    expect(reglas.textContent).toContain('Descansar')
    expect(reglas.textContent).toContain('9 trabajos entregados')
    expect(reglas.textContent).toContain('entregas 1 trabajo de ese curso')
    expect(reglas.textContent).toContain('puedes saltarte 3')
    expect(reglas.textContent).toContain('entras en crisis')

    clic('Empezar')
    expect(screen.getByText('Cómo se juega').closest('summary')).toBeTruthy()
  })

  it('respeta los cursos y la dificultad elegidos al empezar', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('radio', { name: /^3 cursos/ }))
    fireEvent.click(screen.getByRole('radio', { name: /^Exigente/ }))
    clic('Empezar')
    expect(useJuego.getState().estado?.asignaturas).toHaveLength(3)
    expect(useJuego.getState().estado?.dificultad).toBe('exigente')
    expect(screen.queryByRole('group', { name: 'Redacción' })).toBeNull()
  })

  it('no deja confirmar hasta decidir todas las asignaturas', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    expect(confirmar()).toHaveProperty('disabled', true)

    for (const nombre of NOMBRES_ASIGNATURAS.slice(0, 3)) {
      const fila = screen.getByRole('group', { name: nombre })
      fireEvent.click(within(fila).getByRole('button', { name: 'Estudiar a fondo' }))
    }
    expect(confirmar()).toHaveProperty('disabled', true)
    expect(screen.getByText(/faltan cursos por decidir/)).toBeTruthy()

    const ultima = screen.getByRole('group', { name: 'Redacción' })
    fireEvent.click(within(ultima).getByRole('button', { name: 'Descansar' }))
    expect(confirmar()).toHaveProperty('disabled', false)
    // 20 + 5 + 5 + 5 − 6
    expect(screen.getByText(/Estrés: 20 % →/).textContent).toContain('29 %')
  })

  it('muestra cómo cambia la nota estimada al elegir una decisión', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    const fila = screen.getByRole('group', { name: 'Cálculo' })
    // Sin horas en el tramo no hay nota que estimar: no se muestra un 5.0 que parezca real.
    expect(fila.textContent).toContain('Sin horas en este tramo')
    expect(fila.textContent).not.toContain('5.0')
    fireEvent.click(within(fila).getByRole('button', { name: 'Estudiar a fondo' }))
    // Cálculo exige 46 h: 15.4 h en zona verde dan 4 + 16 · (15.4 / 46)^0.7 + 1
    expect(fila.textContent).toContain('— → 12.4')
    fireEvent.click(within(fila).getByRole('button', { name: 'Trabajo semanal' }))
    expect(fila.textContent).toContain('0 → 1 / 9')
    fireEvent.click(within(fila).getByRole('button', { name: 'Descansar' }))
    expect(fila.textContent).not.toContain('→')
    expect(fila.textContent).toContain('Sin horas en este tramo')
  })

  it('avisa de la rutina al elegir lo mismo en todas y deja de avisar al variar', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    clic('Estudiar a fondo en todos')
    expect(screen.getByText(/Semana de rutina/)).toBeTruthy()
    // 20 + 4 · 5 − 2 de la rutina
    expect(screen.getByText(/Estrés: 20 % →/).textContent).toContain('38 %')
    const calculo = screen.getByRole('group', { name: 'Cálculo' })
    const conRutina = calculo.textContent

    const redaccion = screen.getByRole('group', { name: 'Redacción' })
    fireEvent.click(within(redaccion).getByRole('button', { name: 'Trabajo semanal' }))
    expect(screen.queryByText(/Semana de rutina/)).toBeNull()
    expect(screen.getByText(/Estrés: 20 % →/).textContent).toContain('37 %')
    expect(calculo.textContent).not.toBe(conRutina)
  })

  it('las cards muestran las horas con el recorte de la rutina cuando corresponde', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    const card = () =>
      within(screen.getByRole('group', { name: 'Cálculo' })).getByRole('button', {
        name: 'Estudiar a fondo',
      })
    const sinRutina = card().textContent
    expect(sinRutina).not.toContain('rutina')

    clic('Estudiar a fondo en todos')
    expect(card().textContent).toContain('rutina')
    const horas = (t: string | null) => Number(/\+([\d.]+) h/.exec(t ?? '')![1])
    expect(horas(card().textContent)).toBeCloseTo(horas(sinRutina) * BALANCE.rutina.multHor, 1)

    // Si otro curso rompe la rutina, la card vuelve a las horas normales
    const redaccion = screen.getByRole('group', { name: 'Redacción' })
    fireEvent.click(within(redaccion).getByRole('button', { name: 'Descansar' }))
    expect(card().textContent).toBe(sinRutina)
  })

  it('las cards de acción muestran su efecto real de esta semana', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    const fila = screen.getByRole('group', { name: 'Cálculo' })
    const card = within(fila).getByRole('button', { name: 'Estudiar a fondo' })
    // 14 h × 1.1 por estar en zona verde
    expect(card.textContent).toContain('+15.4 h')
    expect(card.textContent).toContain('+5 estrés')
    expect(within(fila).getByRole('button', { name: 'Trabajo semanal' }).textContent).toContain(
      '1 trabajo',
    )
    expect(within(fila).getByRole('button', { name: 'Descansar' }).textContent).toContain(
      '−6 estrés',
    )
    expect(card.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(card)
    expect(card.getAttribute('aria-pressed')).toBe('true')
  })

  it('en la vista de uno a uno se recorren los cursos y se conservan las decisiones', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    clic('Uno a uno')
    expect(screen.getAllByRole('group').filter((g) => g.className.includes('curso'))).toHaveLength(
      1,
    )
    expect(screen.getByText('Curso 1 de 4')).toBeTruthy()
    expect(screen.getByRole('button', { name: '← Anterior' })).toHaveProperty('disabled', true)

    for (const [i, nombre] of NOMBRES_ASIGNATURAS.entries()) {
      const fila = screen.getByRole('group', { name: nombre })
      fireEvent.click(
        within(fila).getByRole('button', { name: i === 3 ? 'Descansar' : 'Estudiar a fondo' }),
      )
      if (i < 3) {
        expect(confirmar()).toHaveProperty('disabled', true)
        clic('Siguiente →')
      }
    }
    expect(screen.getByRole('button', { name: 'Siguiente →' })).toHaveProperty('disabled', true)
    expect(confirmar()).toHaveProperty('disabled', false)

    clic('Ir a Cálculo')
    const calculo = screen.getByRole('group', { name: 'Cálculo' })
    const elegida = within(calculo).getByRole('button', { name: 'Estudiar a fondo' })
    expect(elegida.getAttribute('aria-pressed')).toBe('true')

    clic('Todos los cursos')
    expect(screen.getByRole('group', { name: 'Redacción' })).toBeTruthy()
    fireEvent.click(confirmar())
    expect(titulo()).toBe('Semana 2 de 16')
    // 20 + 5 + 5 + 5 − 6
    expect(useJuego.getState().estado?.estres).toBe(29)
  })

  it('un doble clic en confirmar avanza una sola semana', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    clic('Descansar en todos')
    fireEvent.click(confirmar())
    fireEvent.click(confirmar())
    expect(titulo()).toBe('Semana 2 de 16')
    expect(useJuego.getState().estado?.historial).toHaveLength(1)
  })

  it('una semana normal no genera aviso; un parcial muestra sus notas', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    for (let semana = 1; semana <= 4; semana++) {
      clic('Trabajo semanal en todos')
      fireEvent.click(confirmar())
      expect(screen.queryByRole('region', { name: 'Qué pasó' })).toBeNull()
    }
    clic('Trabajo semanal en todos')
    fireEvent.click(confirmar())

    const resumen = screen.getByRole('region', { name: 'Qué pasó' })
    expect(resumen.textContent).toContain('Parcial 1')
    expect(within(resumen).getAllByRole('row')).toHaveLength(1 + 4)
    const fila = screen.getByRole('group', { name: 'Cálculo' })
    expect(fila.textContent).toContain('Parciales:')

    // El desglose explica cada nota con las partes de la fórmula.
    const porQue = within(resumen).getByText('¿Por qué estas notas?').closest('details')!
    expect(within(porQue).getAllByRole('listitem')).toHaveLength(4)
    expect(porQue.textContent).toContain('Cálculo:')
    expect(porQue.textContent).toContain('tus horas')
    expect(porQue.textContent).toContain('el azar')
  })

  it('el calendario marca la semana en curso y las ya cerradas', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    expect(screen.getByText('Parcial 1 en 4 semanas')).toBeTruthy()
    clic('Descansar en todos')
    fireEvent.click(confirmar())

    const calendario = screen.getByRole('list', { name: /Calendario/ })
    const semanas = within(calendario).getAllByRole('listitem')
    expect(semanas).toHaveLength(16)
    expect(within(semanas[0]!).getByRole('button').getAttribute('aria-label')).toContain(
      'cerró con estrés 0 %, zona Verde',
    )
    expect(semanas[1]?.getAttribute('aria-current')).toBe('step')
    expect(within(semanas[1]!).queryByRole('button')).toBeNull()
    expect(semanas[4]?.textContent).toContain('P1')
  })

  it('al pulsar una semana pasada muestra cómo fue', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    const redaccion = () => screen.getByRole('group', { name: 'Redacción' })
    clic('Estudiar a fondo en todos')
    fireEvent.click(within(redaccion()).getByRole('button', { name: 'Descansar' }))
    fireEvent.click(confirmar())
    clic('Trabajo semanal en todos')
    fireEvent.click(confirmar())

    clic(/^Semana 1,/)
    const detalle = screen.getByRole('region', { name: 'Semana 1' })
    expect(detalle.textContent).toContain('Cálculo: Estudiar a fondo')
    expect(detalle.textContent).toContain('Redacción: Descansar')
    expect(detalle.textContent).toContain('estrés 29 %')
    expect(detalle.textContent).not.toContain('rutina')

    clic(/^Semana 2,/)
    expect(screen.queryByRole('region', { name: 'Semana 1' })).toBeNull()
    expect(screen.getByRole('region', { name: 'Semana 2' }).textContent).toContain('rutina')
    clic('Cerrar')
    expect(screen.queryByRole('region', { name: 'Semana 2' })).toBeNull()
  })

  it('indica cuántos trabajos faltan y cuándo ya no se puede fallar', () => {
    const base = crearPartida(1, BALANCE.asignaturas)
    const asignaturas = base.asignaturas.map((a, i) => ({ ...a, ent: [9, 8, 7, 3][i]! }))
    useJuego.setState({ estado: { ...base, semana: 14, asignaturas } })
    render(<App />)
    const texto = (nombre: string) => screen.getByRole('group', { name: nombre }).textContent
    expect(texto('Cálculo')).toContain('Completos')
    expect(texto('Programación')).toContain('No puedes fallar ninguno más')
    expect(texto('Física')).toContain('Ya no alcanzas los 9')
    expect(texto('Redacción')).toContain('Ya no alcanzas los 9')
  })

  it('al empezar dice cuántas semanas con trabajo se pueden saltar', () => {
    useJuego.getState().nueva(4, null, 1)
    render(<App />)
    expect(screen.getByRole('group', { name: 'Cálculo' }).textContent).toContain(
      'Puedes saltarte 3 semanas',
    )
  })

  it('avisa antes de confirmar una semana que provoca crisis', () => {
    alBordeDeLaCrisis()
    expect(screen.getByRole('alert').textContent).toContain('entrarás en crisis')
  })

  it('avisa del riesgo de colapso cuando ya no habrá crisis que lo frene', () => {
    const estado = { ...crearPartida(1, BALANCE.asignaturas), estres: 79, crisisArmada: false }
    useJuego.setState({ estado })
    render(<App />)
    clic('Trabajo semanal en todos')
    expect(screen.getByRole('alert').textContent).toContain('colapsar')
    clic('Descansar en todos')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('la crisis abre un modal que bloquea las decisiones', () => {
    alBordeDeLaCrisis()
    fireEvent.click(confirmar())

    expect(screen.getByRole('dialog', { name: 'Crisis de estrés' })).toBeTruthy()
    expect(titulo()).toBe('Semana 1 de 16')
    expect(confirmar()).toHaveProperty('disabled', true)
    expect(screen.getByRole('button', { name: 'Descansar en todos' })).toHaveProperty(
      'disabled',
      true,
    )

    clic('Forzar la semana')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(useJuego.getState().estado?.historial[0]?.crisis).toBe('forzar')
  })

  it('el reposo anula la semana y lo explica en el resumen', () => {
    alBordeDeLaCrisis()
    fireEvent.click(confirmar())
    clic('Reposo forzado')
    expect(titulo()).toBe('Semana 2 de 16')
    expect(screen.getByRole('region', { name: 'Qué pasó' }).textContent).toContain(
      'la semana se anuló',
    )
    expect(useJuego.getState().estado?.asignaturas.every((a) => a.ent === 0)).toBe(true)
  })

  it('abandonar pide confirmación antes de terminar la partida', () => {
    alBordeDeLaCrisis()
    fireEvent.click(confirmar())

    clic('Abandonar la carrera')
    expect(useJuego.getState().estado?.fase).toBe('crisis')
    clic('Volver')
    expect(screen.getByRole('button', { name: 'Reposo forzado' })).toBeTruthy()

    clic('Abandonar la carrera')
    clic('Confirmar abandono')
    expect(titulo()).toBe('Abandono')
  })

  it('retirar un curso pide elegir cuál y lo quita de las decisiones', () => {
    alBordeDeLaCrisis()
    fireEvent.click(confirmar())
    clic('Retirar un curso')
    clic('Volver')
    clic('Retirar un curso')
    clic('Retirar Física')

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(titulo()).toBe('Semana 2 de 16')
    expect(screen.getByRole('region', { name: 'Qué pasó' }).textContent).toContain(
      'Retiraste Física',
    )
    const panel = screen.getByRole('region', { name: 'Decisiones de la semana' })
    expect(within(panel).queryByText('Física')).toBeNull()
    // El atajo y la confirmación funcionan con los cursos que quedan.
    clic('Descansar en todos')
    expect(confirmar()).toHaveProperty('disabled', false)
    fireEvent.click(confirmar())
    expect(useJuego.getState().estado?.semana).toBe(3)
  })

  it('después de la semana del Parcial 2 ya no se ofrece el retiro', () => {
    useJuego.setState({
      estado: { ...crearPartida(1, BALANCE.asignaturas), estres: 79, semana: 11 },
    })
    render(<App />)
    clic('Trabajo semanal en todos')
    fireEvent.click(confirmar())
    expect(screen.getByRole('dialog', { name: 'Crisis de estrés' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Retirar un curso' })).toBeNull()
  })

  it('el sabático pide confirmación y termina con su propio final', () => {
    alBordeDeLaCrisis()
    fireEvent.click(confirmar())
    clic('Semestre sabático')
    expect(useJuego.getState().estado?.fase).toBe('crisis')
    clic('Confirmar sabático')
    expect(titulo()).toBe('Semestre sabático')
  })

  describe('eventos', () => {
    /** Avanza una partida exigente hasta que una semana empieza con evento, y la muestra. */
    function hastaUnEvento() {
      for (let semilla = 1; semilla <= 50; semilla++) {
        useJuego.getState().nueva(4, 'exigente', semilla)
        useJuego.getState().decidir(['salud', 'salud', 'salud', 'intensivo'])
        if (useJuego.getState().estado?.fase === 'evento') break
      }
      expect(useJuego.getState().estado?.fase).toBe('evento')
      render(<App />)
      return screen.getByRole('dialog', { name: /^Evento:/ })
    }

    it('una semana con evento abre su card y no deja planificar hasta elegir', () => {
      const card = hastaUnEvento()
      const opciones = opcionesDe(card)
      expect(opciones).toHaveLength(2)
      expect(card.textContent).toMatch(/estrés|h en|trabajo|horas de estudio rinden/)
      expect(card.textContent).toMatch(/Evento (favorable|adverso)/)
      expect(card.textContent).toContain('Estrés ahora')
      expect(confirmar()).toHaveProperty('disabled', true)
      expect(within(card).getByRole('button', { name: 'Confirmar elección' })).toHaveProperty(
        'disabled',
        true,
      )
    })

    it('la elección se marca, se puede cambiar y solo cuenta al confirmar', () => {
      const card = hastaUnEvento()
      const [primera, segunda] = opcionesDe(card)
      fireEvent.click(segunda!)
      expect(segunda!.getAttribute('aria-pressed')).toBe('true')
      expect(segunda!.textContent).toContain('Seleccionada')
      expect(useJuego.getState().estado?.fase).toBe('evento')

      fireEvent.click(primera!)
      expect(primera!.getAttribute('aria-pressed')).toBe('true')
      expect(segunda!.getAttribute('aria-pressed')).toBe('false')

      // Un doble clic en confirmar resuelve un solo evento.
      const confirmarEleccion = within(card).getByRole('button', { name: 'Confirmar elección' })
      fireEvent.click(confirmarEleccion)
      fireEvent.click(confirmarEleccion)
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(useJuego.getState().estado).toMatchObject({ fase: 'decision', semana: 2 })
      expect(useJuego.getState().estado?.evento?.elegida).toBe(0)
    })

    it('el foco queda atrapado en el diálogo mientras no se resuelve', () => {
      const card = hastaUnEvento()
      const enfocables = within(card)
        .getAllByRole('button')
        .filter((b) => !b.hasAttribute('disabled'))
      expect(card.contains(document.activeElement)).toBe(true)
      enfocables.at(-1)!.focus()
      fireEvent.keyDown(document, { key: 'Tab' })
      expect(document.activeElement).toBe(enfocables[0])
      fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
      expect(document.activeElement).toBe(enfocables.at(-1))

      // Sin resolver, Escape no cierra: hay que elegir.
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(screen.getByRole('dialog', { name: /^Evento:/ })).toBeTruthy()
    })

    it('tras elegir, el evento se reabre solo para leerlo y Escape lo cierra devolviendo el foco', () => {
      const card = hastaUnEvento()
      const titulo = card.getAttribute('aria-label')!.replace('Evento: ', '')
      elegirEnEvento(card)

      const disparador = screen.getByRole('button', { name: `Ver evento: ${titulo}` })
      disparador.focus()
      fireEvent.click(disparador)
      const abierta = screen.getByRole('dialog', { name: `Evento: ${titulo}` })
      expect(abierta.textContent).toContain('Lo que elegiste')
      expect(abierta.textContent).toContain('Descartada')
      expect(within(abierta).getAllByRole('button')).toHaveLength(1)
      const antes = useJuego.getState().estado

      fireEvent.keyDown(document, { key: 'Escape' })
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(useJuego.getState().estado).toBe(antes)
      expect(document.activeElement).toBe(
        screen.getByRole('button', { name: `Ver evento: ${titulo}` }),
      )

      fireEvent.click(screen.getByRole('button', { name: `Ver evento: ${titulo}` }))
      clic('Cerrar')
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('el evento queda en el calendario, en "Qué pasó" y en el detalle de su semana', () => {
      const card = hastaUnEvento()
      const titulo = card.getAttribute('aria-label')!.replace('Evento: ', '')
      const calendario = () => screen.getByRole('list', { name: /Calendario/ })
      expect(within(calendario()).getAllByRole('listitem')[1]!.innerHTML).toContain('pendiente')

      elegirEnEvento(card)
      expect(within(calendario()).getAllByRole('listitem')[1]!.innerHTML).not.toContain('pendiente')
      clic('Descansar en todos')
      fireEvent.click(confirmar())
      const otro = screen.queryByRole('dialog', { name: /^Evento:/ })
      if (otro) elegirEnEvento(otro)

      const resumen = screen.getByRole('region', { name: 'Qué pasó' })
      expect(resumen.textContent).toContain(titulo)
      expect(resumen.textContent).toContain('Elegiste')

      clic(/^Semana 2,/)
      const detalle = screen.getByRole('region', { name: 'Semana 2' })
      expect(detalle.textContent).toContain(titulo)
      expect(detalle.textContent).toContain('Elegiste')
    })

    it('muestra qué cambia de verdad y que el evento no provoca la crisis', () => {
      const base = crearPartida(1, BALANCE.asignaturas, 'normal')
      useJuego.setState({
        estado: {
          ...base,
          semana: 2,
          estres: 75,
          fase: 'evento',
          evento: { id: 'mala_salud', curso: 0, elegida: null },
        },
      })
      render(<App />)
      const card = screen.getByRole('dialog', { name: /^Evento:/ })
      // +10 de estrés desde 75 se detiene en 79: justo antes de la crisis.
      expect(card.textContent).toContain('75 → 79 %')
      expect(card.textContent).toContain('no puede hacerte entrar en crisis')
      expect(card.textContent).toContain('las horas de estudio rinden −30 %')
      elegirEnEvento(card, 1)
      expect(useJuego.getState().estado).toMatchObject({ estres: 79, fase: 'decision' })
      expect(screen.queryByRole('dialog', { name: 'Crisis de estrés' })).toBeNull()
    })

    it('un trabajo de evento dice cómo queda el curso', () => {
      const base = crearPartida(1, BALANCE.asignaturas, 'normal')
      const asignaturas = base.asignaturas.map((a, i) => (i === 0 ? { ...a, ent: 9 } : a))
      useJuego.setState({
        estado: {
          ...base,
          semana: 3,
          asignaturas,
          fase: 'evento',
          evento: { id: 'trabajo_perdonado', curso: 0, elegida: null },
        },
      })
      render(<App />)
      const card = screen.getByRole('dialog', { name: /^Evento:/ })
      expect(card.textContent).toContain('Curso afectado: Cálculo')
      expect(card.textContent).toContain('ya tienes 9/9')
    })

    it('sin dificultad no aparece ningún evento', () => {
      useJuego.getState().nueva(4, null, 3)
      render(<App />)
      for (let semana = 1; semana <= 6; semana++) {
        clic('Descansar en todos')
        fireEvent.click(confirmar())
        expect(screen.queryByRole('dialog')).toBeNull()
      }
      expect(screen.queryByRole('button', { name: /^Ver evento/ })).toBeNull()
    })
  })

  describe('guardado', () => {
    it('al recargar se vuelve a la misma semana con las decisiones ya tomadas', () => {
      render(<App />)
      clic('Empezar')
      clic('Trabajo semanal en todos')
      fireEvent.click(confirmar())
      const antes = useJuego.getState().estado
      recargar()
      expect(useJuego.getState().estado).toStrictEqual(antes)
      expect(titulo()).toBe('Semana 2 de 16')
    })

    it('recargar en plena crisis vuelve a la crisis sin resolver', () => {
      // La partida tiene que haberse guardado sola: se arranca desde la acción del store.
      useJuego.getState().nueva(BALANCE.asignaturas.length, null, 1)
      useJuego.setState({ estado: { ...useJuego.getState().estado!, estres: 79 } })
      useJuego.getState().decidir(BALANCE.asignaturas.map(() => 'balanceada'))
      expect(useJuego.getState().estado?.fase).toBe('crisis')

      recargar()
      expect(screen.getByRole('dialog', { name: 'Crisis de estrés' })).toBeTruthy()
      clic('Forzar la semana')
      expect(useJuego.getState().estado?.historial[0]?.crisis).toBe('forzar')
    })

    it('guardar y salir lleva al inicio, desde donde se continúa la partida', () => {
      render(<App />)
      clic('Empezar')
      clic('Descansar en todos')
      fireEvent.click(confirmar())
      const evento = screen.queryByRole('dialog', { name: /^Evento:/ })
      if (evento) elegirEnEvento(evento)
      const antes = useJuego.getState().estado

      clic('Guardar y salir al inicio')
      expect(titulo()).toBe('UniversityLife')
      const continuar = screen.getByRole('region', { name: 'Tienes una partida a medias' })
      expect(continuar.textContent).toContain('Semana 2 de 16')
      recargar()
      expect(titulo()).toBe('Semana 2 de 16')
      clic('Guardar y salir al inicio')
      clic('Continuar partida')
      expect(useJuego.getState().estado).toStrictEqual(antes)
    })

    it('al terminar la partida y volver al inicio se borra el guardado', () => {
      alBordeDeLaCrisis()
      fireEvent.click(confirmar())
      clic('Abandonar la carrera')
      clic('Confirmar abandono')
      expect(localStorage.getItem(CLAVE_GUARDADO)).not.toBeNull()
      clic('Jugar de nuevo')
      expect(localStorage.getItem(CLAVE_GUARDADO)).toBeNull()
      expect(screen.queryByRole('button', { name: 'Continuar partida' })).toBeNull()
    })

    it('un guardado dañado se descarta y se avisa', () => {
      localStorage.setItem(CLAVE_GUARDADO, '{"version":1,"estado":')
      recargar()
      expect(titulo()).toBe('UniversityLife')
      expect(screen.getByRole('status').textContent).toContain('No se pudo recuperar')
      expect(screen.queryByRole('button', { name: 'Continuar partida' })).toBeNull()
      expect(localStorage.getItem(CLAVE_GUARDADO)).toBeNull()
    })
  })
})
