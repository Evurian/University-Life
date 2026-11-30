import { aCsv } from '../core/registro.ts'
import { leerRegistro } from '../store/registro.ts'

/** Descarga las partidas terminadas en este navegador. No se muestra si aún no hay ninguna. */
export function ExportarRegistro() {
  const filas = leerRegistro()
  if (filas.length === 0) return null

  const descargar = () => {
    // La marca BOM hace que Excel lea bien las tildes.
    const archivo = new Blob([`﻿${aCsv(filas)}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(archivo)
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = 'universitylife-partidas.csv'
    enlace.click()
    URL.revokeObjectURL(url)
  }

  return (
    <p className="exportar-registro">
      <button type="button" onClick={descargar}>
        Descargar registro (CSV)
      </button>
      {filas.length} {filas.length === 1 ? 'partida terminada' : 'partidas terminadas'} en este
      navegador. Nada se envía a ningún sitio.
    </p>
  )
}
