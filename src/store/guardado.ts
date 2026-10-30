// Partida guardada en localStorage. Si el navegador no deja guardar (modo privado,
// cuota llena), el juego sigue funcionando: solo se pierde poder continuar después.

import { deserializar, serializar } from '../core/guardado.ts'
import type { Estado } from '../core/simulacion.ts'

export const CLAVE_GUARDADO = 'universitylife:partida'

export type Lectura = { estado: Estado; descartado: false } | { estado: null; descartado: boolean }

/** `descartado` es true si había un guardado pero no se pudo recuperar. */
export function leerGuardado(): Lectura {
  let texto: string | null
  try {
    texto = localStorage.getItem(CLAVE_GUARDADO)
  } catch {
    return { estado: null, descartado: false }
  }
  if (texto === null) return { estado: null, descartado: false }
  const estado = deserializar(texto)
  if (estado) return { estado, descartado: false }
  borrarGuardado()
  return { estado: null, descartado: true }
}

export function escribirGuardado(estado: Estado): void {
  try {
    localStorage.setItem(CLAVE_GUARDADO, serializar(estado))
  } catch {
    // Sin almacenamiento disponible: se juega sin guardado.
  }
}

export function borrarGuardado(): void {
  try {
    localStorage.removeItem(CLAVE_GUARDADO)
  } catch {
    // Nada que borrar si no hay almacenamiento.
  }
}
