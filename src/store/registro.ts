// Registro de partidas en localStorage. Como el guardado, si el navegador no deja escribir
// el juego sigue funcionando.

import { filaDePartida, leerFilas, type FilaRegistro } from '../core/registro.ts'
import type { Estado } from '../core/simulacion.ts'

export const CLAVE_REGISTRO = 'universitylife:registro'

export function leerRegistro(): FilaRegistro[] {
  try {
    return leerFilas(localStorage.getItem(CLAVE_REGISTRO))
  } catch {
    return []
  }
}

export function anotarPartida(estado: Estado): void {
  try {
    const filas = [...leerRegistro(), filaDePartida(estado, new Date().toISOString())]
    localStorage.setItem(CLAVE_REGISTRO, JSON.stringify(filas))
  } catch {
    // Sin almacenamiento disponible: la partida no queda registrada.
  }
}
