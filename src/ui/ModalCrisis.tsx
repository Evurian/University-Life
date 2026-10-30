import { useRef, useState } from 'react'
import {
  cursosActivos,
  promedioProvisional,
  puedeRetirar,
  type Estado,
  type OpcionCrisis,
} from '../core/simulacion.ts'
import { BALANCE } from '../data/balance.ts'
import { useJuego } from '../store/juego.ts'
import { CRISIS, n1 } from './textos.ts'
import { useDialogo } from './useDialogo.ts'

/** Opciones que no se aplican al primer clic: el retiro pide elegir curso; las salidas, confirmar. */
type Paso = 'opciones' | 'retiro' | 'sabatico' | 'abandono'

const CONFIRMACION = {
  sabatico: {
    aviso: 'Si te tomas el sabático, la partida termina ahora y no se puede deshacer. ¿Seguro?',
    boton: 'Confirmar sabático',
  },
  abandono: {
    aviso: 'Si abandonas, la partida termina y no se puede deshacer. ¿Seguro?',
    boton: 'Confirmar abandono',
  },
}

export function ModalCrisis({ estado }: { estado: Estado }) {
  const resolver = useJuego((s) => s.resolver)
  const [paso, setPaso] = useState<Paso>('opciones')
  const ref = useRef<HTMLDivElement>(null)
  // Sin Escape: la crisis exige elegir una opción.
  useDialogo(ref)
  const retiro = puedeRetirar(estado)

  const opcion = (id: OpcionCrisis, alElegir: () => void, clase?: string) => (
    <li key={id}>
      <button type="button" className={clase} autoFocus={id === 'reposo'} onClick={alElegir}>
        {CRISIS[id].titulo}
      </button>
      <p>{CRISIS[id].texto}</p>
    </li>
  )

  return (
    <div className="fondo-modal">
      <div
        ref={ref}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-crisis"
      >
        <h2 id="titulo-crisis">Crisis de estrés</h2>
        <p>
          Tu estrés llegó a {estado.estres} % en la semana {estado.semana}. Tienes que decidir cómo
          seguir antes de continuar.
        </p>

        {paso === 'opciones' && (
          <ul className="opciones-crisis">
            {opcion('reposo', () => resolver('reposo'))}
            {opcion('forzar', () => resolver('forzar'))}
            {retiro && opcion('retiro', () => setPaso('retiro'))}
            {opcion('sabatico', () => setPaso('sabatico'))}
            {opcion('abandono', () => setPaso('abandono'), 'peligro')}
          </ul>
        )}

        {paso === 'retiro' && (
          <>
            <p className="aviso">
              ¿Qué curso retiras? Deja de contar desde esta semana y ya no podrás optar a la beca.
            </p>
            <ul className="opciones-crisis">
              {cursosActivos(estado).map((i) => {
                const a = estado.asignaturas[i]!
                const promedio = promedioProvisional(a)
                return (
                  <li key={a.nombre}>
                    <button type="button" onClick={() => resolver('retiro', i)}>
                      Retirar {a.nombre}
                    </button>
                    <p>
                      {promedio === null ? 'Sin parciales aún' : `Promedio ${n1(promedio)}`} ·
                      trabajos {a.ent} / {BALANCE.entregasRegularidad}
                    </p>
                  </li>
                )
              })}
            </ul>
            <div className="botones">
              <button type="button" autoFocus onClick={() => setPaso('opciones')}>
                Volver
              </button>
            </div>
          </>
        )}

        {(paso === 'sabatico' || paso === 'abandono') && (
          <>
            <p className="aviso peligro">{CONFIRMACION[paso].aviso}</p>
            <div className="botones">
              <button type="button" autoFocus onClick={() => setPaso('opciones')}>
                Volver
              </button>
              <button type="button" className="peligro" onClick={() => resolver(paso)}>
                {CONFIRMACION[paso].boton}
              </button>
            </div>
          </>
        )}

        <p className="nota">
          No habrá otra crisis hasta que el estrés baje de {BALANCE.crisis.umbralRearme}.
          {!retiro &&
            ` Retirar un curso solo se puede una vez y hasta la semana ${BALANCE.retiro.ultimaSemana}.`}
        </p>
      </div>
    </div>
  )
}
