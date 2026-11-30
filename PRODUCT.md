# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Gente joven que busca juegos cortos de decisiones con consecuencias, del estilo de *Papers, Please* o «copero» (referencia citada por el autor), y a la que le atrae un juego de gestión. Hasta ahora solo lo han jugado universitarios, que reconocen su propia vida en él; no es un público exclusivo.

El trabajo del jugador en una partida: repartir el esfuerzo de cada semana entre sus cursos, sin pasarse de estrés, y aprobar el cuatrimestre (idealmente, ganar la beca).

Es un proyecto propio. No se hace solo para el portafolio, aunque también sirve de muestra.

## Product Purpose

UniversityLife es un juego de gestión por turnos para navegador: un cuatrimestre de 16 semanas, 10–15 minutos, un jugador. Cada semana se elige por curso entre Estudiar a fondo, Trabajo semanal o Descansar, equilibrando nota de parciales, trabajos entregados y un único estrés compartido.

Éxito en el lanzamiento: **que se comparta.** Que pase de un estudiante a otro y que el boca a boca sea la métrica. Para eso, un jugador nuevo tiene que terminar una partida sin ayuda, entender por qué sacó sus notas y querer intentar la beca otra vez.

## Positioning

Una simulación honesta de la vida universitaria construida desde las reglas: decisiones interdependientes (el estrés es uno solo, la rutina premia y castiga repetir), cursos de exigencia distinta, crisis con costes reales y finales merecidos. Las reglas están verificadas por tests y por un bot de balance que garantiza que ninguna estrategia de un solo botón gana la beca. La tensión viene de las decisiones, no de narrativa ni personajes.

## Operating Context

- Partida de una sentada en navegador, en escritorio (hasta 1440 px) o móvil (desde 375 px).
- Guardado local en el navegador (`localStorage`); sin cuentas ni servidor.
- Se publica como sitio estático en Cloudflare Pages, en la raíz del dominio ([docs/DESPLIEGUE.md](docs/DESPLIEGUE.md)).
- El desarrollo avanza por fases documentadas: 0–3 cerradas, 4 (contenido y balance) en curso, 5 (acabado) y 6 (lanzamiento) pendientes. Ver [CONTEXTO.md](CONTEXTO.md).
- Las rondas de prueba con personas guían los cambios de interfaz.

## Capabilities and Constraints

**Funcionalidad confirmada:** elección de 2, 3 o 4 cursos; niveles de dificultad; tres decisiones semanales; parciales en las semanas 5, 10 y 15; crisis al cruzar 80 de estrés (forzar, reposo, retiro, sabático o abandono); eventos aleatorios semanales; guardado local; cinco finales (Beca, Aprobado, Aprobado parcial, Desaprobado, Abandono); exportación del registro de partida.

**Restricciones de producto (vinculantes):**

- Las reglas viven en `src/core` como funciones puras y los números solo en `src/data/balance.ts`. La interfaz nunca recalcula reglas ni escribe cifras de juego como constantes: se las pide al núcleo.
- La especificación de reglas es [REGLAS.md](REGLAS.md). Si una regla cambia, cambian a la vez REGLAS.md, balance.ts y los tests, y se vuelve a pasar el bot.
- Las zonas de estrés tienen significado de juego: verde hasta 40, amarilla 41–75, roja desde 76. Nada en la interfaz puede contradecirlo.
- Una partida dura 10–15 minutos; ningún cambio de interfaz puede alargarla de forma notable.
- Sin backend, cuentas, rankings ni recursos externos en tiempo de ejecución (las fuentes van empaquetadas).

**Terminología:** el código usa los términos originales; el jugador ve otros. Asignatura → Curso; Entrega → Trabajo entregado; Regularidad → Tener los 9 trabajos; OVR → Rendimiento; `intensivo` / `balanceada` / `salud` → Estudiar a fondo / Trabajo semanal / Descansar. Todos los textos visibles viven en `src/ui/textos.ts` y en los componentes.

**Idioma:** español hoy; el inglés llegará después. Los textos visibles deben seguir centralizados para poder traducirse.

**Decisiones abiertas:**

- El nombre «Trabajo semanal» es provisional.
- Si la beca es demasiado difícil (el mejor bot la logra en el 4.5 % de las partidas; no hay datos de jugadores).
- Razones de la beca en el cierre: falta una función del núcleo que diga qué condiciones se cumplieron.
- Analítica para medir jugadores: fuera de alcance hasta que se decida aparte.
- Fuera de alcance por ahora: finanzas, varias carreras o cuatrimestres encadenados, cuentas, rankings, backend.

## Brand Commitments

- Nombre: **UniversityLife**.
- Tono de interfaz de panel con identidad académica: sin personajes, mascotas ni narrativa por ahora.
- El indicador de estrés con forma de cerebro es un elemento validado con jugadores y se conserva.
- Elementos validados en pruebas que se pueden rediseñar pero no eliminar: listados en [FASE-2.5-UI-UX.md §6](FASE-2.5-UI-UX.md).

## Evidence on Hand

- Cuatro pruebas con personas, en tres rondas y sobre versiones distintas. Nadie ha jugado aún la versión completa actual.
- Bot de balance (`npm run sim`) con una docena de estrategias y sus criterios.
- Más de 100 tests, con 100 % de cobertura del núcleo.
- Capturas antes/después en [docs/capturas/](docs/capturas/).
- No hay testimonios, citas de jugadores, cifras de uso ni prensa. No se deben inventar.

## Product Principles

1. **Las decisiones son el juego.** Cada pantalla existe para que el jugador decida con la información justa y vea la consecuencia.
2. **Merecido y explicable.** Cualquier nota o final se puede explicar con lo que el jugador hizo; las estimaciones se presentan como estimaciones.
3. **Corto y repetible.** Una partida cabe en un rato libre y deja ganas de intentar la beca otra vez, que es lo que hace que se comparta.
4. **Las reglas mandan.** La interfaz muestra lo que dice el núcleo; nunca lo duplica ni lo contradice.
5. **Lo validado con jugadores se conserva.** Se puede rediseñar, no quitar sin una nueva ronda de pruebas.

## Accessibility & Inclusion

- Ningún estado se comunica solo con color: cifra, etiqueta o icono siempre (las zonas de estrés se distinguen mal con daltonismo).
- Texto con contraste mínimo 4.5:1; tamaño mínimo de texto 13 px.
- Todo operable con teclado, con foco visible; los diálogos atrapan el foco.
- Objetivos táctiles de al menos 44 px.
- Se respeta la preferencia de movimiento reducido.
