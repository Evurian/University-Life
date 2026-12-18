import {
  cursaba,
  desglosarNota,
  esRutina,
  parcialDeSemana,
  zonaDe,
  type Estado,
  type RegistroSemana,
} from '../core/simulacion.ts'
import { BALANCE } from '../data/balance.ts'
import { eventoPorId } from '../data/eventos.ts'
import { useJuego } from '../store/juego.ts'
import {
  conSigno,
  conSigno1,
  DECISIONES_CORTAS,
  n1,
  textoEvento,
  TIPO_EVENTO,
  ZONAS,
} from './textos.ts'

/**
 * Solo merece aviso lo que el indicador de estrés y la tabla no cuentan por sí solos.
 * Una semana normal, sin evento ni nada de lo anterior, no genera aviso.
 */
const esNotable = (r: RegistroSemana) =>
  r.perdida !== null || r.crisis !== null || r.notas !== null || r.evento !== null

function Incidencias({ registro, estado }: { registro: RegistroSemana; estado: Estado }) {
  return (
    <>
      {registro.perdida === 'colapso' && 'Colapsaste por el estrés: semana perdida. '}
      {registro.perdida === 'reposo' &&
        `Reposo forzado: la semana se anuló y el estrés bajó ${BALANCE.crisis.alivioReposo} puntos. `}
      {registro.crisis === 'forzar' && 'Seguiste pese a la crisis. '}
      {registro.crisis === 'retiro' &&
        registro.retiro !== null &&
        `Retiraste ${estado.asignaturas[registro.retiro]?.nombre}: el estrés bajó ${BALANCE.retiro.alivioEstres} puntos y ese curso ya no cuenta. `}
      {registro.crisis === 'sabatico' && 'Te tomaste un semestre sabático. '}
      {registro.crisis === 'abandono' && 'Abandonaste la carrera. '}
    </>
  )
}

/** Qué evento tuvo la semana y qué se eligió. */
function LineaEvento({ registro, estado }: { registro: RegistroSemana; estado: Estado }) {
  const evento = registro.evento
  if (!evento || evento.elegida === null) return null
  const datos = eventoPorId(evento.id)
  const opcion = datos.opciones[evento.elegida]!
  return (
    <span className="linea-evento">
      <span className={`marca-evento ${datos.tipo}`} aria-hidden="true">
        {TIPO_EVENTO[datos.tipo].marca}
      </span>{' '}
      {TIPO_EVENTO[datos.tipo].nombre}: <strong>{datos.titulo}</strong>. Elegiste «
      {textoEvento(opcion.texto, estado.asignaturas[evento.curso]?.nombre ?? '')}».
    </span>
  )
}

function TablaParcial({ registro, estado }: { registro: RegistroSemana; estado: Estado }) {
  if (!registro.notas || !registro.detalle) return null
  const zona = zonaDe(registro.estres)
  return (
    <table className="notas">
      <caption>
        Parcial {parcialDeSemana(registro.semana) + 1} · rendido en zona {ZONAS[zona]} (
        {conSigno(BALANCE.zonas[zona].modParcial)} a la nota)
      </caption>
      <thead>
        <tr>
          <th scope="col">Curso</th>
          <th scope="col">Horas</th>
          <th scope="col">Nota</th>
        </tr>
      </thead>
      <tbody>
        {registro.notas.map((nota, i) => {
          const detalle = registro.detalle![i]!
          if (!cursaba(estado.asignaturas[i]!, registro.semana)) return null
          return (
            <tr key={i}>
              <th scope="row">{estado.asignaturas[i]?.nombre}</th>
              <td>
                {n1(detalle.hor)} / {estado.asignaturas[i]?.horObjetivo}
              </td>
              <td>
                <strong>{n1(nota)}</strong>
                {!detalle.rendido && ' · no rendido, faltaron trabajos'}
                {detalle.bloqueo && ' · bloqueo mental, nota a la mitad'}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** Cuenta, curso por curso, de dónde sale cada nota: la misma fórmula que usa el núcleo. */
function PorQueNotas({ registro, estado }: { registro: RegistroSemana; estado: Estado }) {
  if (!registro.notas || !registro.detalle) return null
  const zona = zonaDe(registro.estres)
  return (
    <details className="por-que">
      <summary>¿Por qué estas notas?</summary>
      <ul>
        {registro.detalle.map((detalle, i) => {
          const curso = estado.asignaturas[i]!
          if (!cursaba(curso, registro.semana)) return null
          if (!detalle.rendido) {
            return (
              <li key={i}>
                <strong>{curso.nombre}:</strong> no se rindió porque faltaron trabajos (hacen falta{' '}
                {BALANCE.entregasRegularidad}).
              </li>
            )
          }
          const d = desglosarNota(
            detalle.hor,
            zona,
            detalle.ruido,
            detalle.bloqueo,
            curso.horObjetivo,
          )
          return (
            <li key={i}>
              <strong>
                {curso.nombre}: {n1(d.nota)}.
              </strong>{' '}
              Partes de {n1(d.base)}; tus horas ({n1(detalle.hor)} de {curso.horObjetivo}, el{' '}
              {Math.round(d.avance * 100)} %) suman {n1(d.aporteHoras)}; la zona {ZONAS[zona]}{' '}
              {conSigno1(d.modZona)}; el azar {conSigno1(d.ruido)}
              {d.recorte !== 0 && ` y el tope de la escala ${conSigno1(d.recorte)}`}
              {d.bloqueo && `; el bloqueo mental te quitó ${n1(d.perdidaBloqueo)}`}.
            </li>
          )
        })}
      </ul>
    </details>
  )
}

/** Aviso de lo ocurrido al cerrar la semana, cuando hubo algo fuera de lo normal. */
export function ResumenSemana({ estado }: { estado: Estado }) {
  const notables = useJuego((s) => s.resumen).filter(esNotable)
  if (notables.length === 0) return null
  return (
    // La clave hace que el aviso vuelva a entrar animado cada semana.
    <section key={estado.semana} className="panel resumen" aria-label="Qué pasó">
      <h2>Qué pasó</h2>
      <ul>
        {notables.map((registro) => (
          <li key={registro.semana}>
            <strong>Semana {registro.semana}.</strong>{' '}
            <Incidencias registro={registro} estado={estado} />
            <LineaEvento registro={registro} estado={estado} />
            <TablaParcial registro={registro} estado={estado} />
            <PorQueNotas registro={registro} estado={estado} />
          </li>
        ))}
      </ul>
    </section>
  )
}

interface DetalleProps {
  estado: Estado
  semana: number
  onCerrar(): void
}

/** Cómo fue una semana ya jugada: qué se hizo en cada curso y cómo terminó. */
export function DetalleSemana({ estado, semana, onCerrar }: DetalleProps) {
  const registro = estado.historial.find((r) => r.semana === semana)
  if (!registro) return null
  const zona = zonaDe(registro.estres)
  const jugada = registro.perdida === null && registro.decisiones

  return (
    <section key={semana} className="panel resumen detalle" aria-label={`Semana ${semana}`}>
      <h2>
        Semana {semana}
        <button type="button" className="cerrar" onClick={onCerrar}>
          Cerrar
        </button>
      </h2>
      <p>
        <Incidencias registro={registro} estado={estado} />
        Terminaste con estrés {registro.estres} % (zona{' '}
        <span className={`zona ${zona}`}>{ZONAS[zona]}</span>).
      </p>
      {registro.evento && (
        <p>
          <LineaEvento registro={registro} estado={estado} />
        </p>
      )}
      {jugada && (
        <ul className="decisiones-semana">
          {jugada.map(
            (d, i) =>
              cursaba(estado.asignaturas[i]!, semana) && (
                <li key={i}>
                  <i className={`punto ${d}`} aria-hidden="true" />
                  <strong>{estado.asignaturas[i]?.nombre}:</strong> {DECISIONES_CORTAS[d]}
                </li>
              ),
          )}
        </ul>
      )}
      {jugada && esRutina(estado, jugada) && (
        <p className="nota">Semana de rutina: la misma decisión en todos los cursos.</p>
      )}
      <TablaParcial registro={registro} estado={estado} />
      <PorQueNotas registro={registro} estado={estado} />
    </section>
  )
}
