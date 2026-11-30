import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { validarCatalogo } from './data/esquemaEventos.ts'
import { App } from './ui/App.tsx'

// Un catálogo mal escrito se detecta al arrancar, no a mitad de una partida.
validarCatalogo()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
