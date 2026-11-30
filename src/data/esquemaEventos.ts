// Esquema del catálogo de eventos: se comprueba al arrancar el juego y en los tests.

import { z } from 'zod'
import { EVENTOS, type DatosEvento, type EfectoEvento } from './eventos.ts'

/** Solo se admite el marcador {curso}: otro se vería tal cual en pantalla. */
const texto = z
  .string()
  .trim()
  .min(1)
  .refine((t) => t.replaceAll('{curso}', '').search(/[{}]/) === -1, 'marcador desconocido')

const efecto = z
  .strictObject({
    estres: z.number().int().min(-20).max(20).refine(Boolean, 'efecto nulo').optional(),
    horas: z.number().min(-10).max(10).refine(Boolean, 'efecto nulo').optional(),
    trabajos: z.number().int().min(-1).max(1).refine(Boolean, 'efecto nulo').optional(),
    multHoras: z
      .number()
      .min(0.5)
      .max(1.5)
      .refine((m) => m !== 1, 'efecto nulo')
      .optional(),
  })
  .refine((e) => Object.keys(e).length > 0, 'opción sin efecto')

const opcion = z.strictObject({ texto, efecto })

const beneficia = ({ estres = 0, horas = 0, trabajos = 0, multHoras = 1 }: EfectoEvento) =>
  estres < 0 || horas > 0 || trabajos > 0 || multHoras > 1
const perjudica = ({ estres = 0, horas = 0, trabajos = 0, multHoras = 1 }: EfectoEvento) =>
  estres > 0 || horas < 0 || trabajos < 0 || multHoras < 1

const evento = z
  .strictObject({
    id: z.string().regex(/^[a-z_]+$/),
    tipo: z.enum(['bueno', 'malo']),
    titulo: texto,
    situacion: texto,
    opciones: z.tuple([opcion, opcion]),
  })
  .refine(
    ({ tipo, opciones }) =>
      opciones.every(({ efecto: e }) =>
        tipo === 'bueno' ? beneficia(e) : perjudica(e) && !beneficia(e),
      ),
    'en un evento bueno todas las opciones benefician; en uno malo todas cuestan',
  )

const catalogo = z
  .array(evento)
  .refine((lista) => new Set(lista.map((e) => e.id)).size === lista.length, 'id repetido')

/** Lanza un error que dice qué evento está mal. */
export function validarCatalogo(lista: readonly DatosEvento[] = EVENTOS): void {
  const leido = catalogo.safeParse(lista)
  if (!leido.success) throw new Error(`Catálogo de eventos inválido: ${leido.error.message}`)
}
