---
name: UniversityLife
description: Un cuatrimestre de decisiones semanales, llevado como una agenda de estudiante.
colors:
  azul-tinta: "#23354d"
  azul-tinta-profundo: "#16243a"
  azul-claro: "#dce8f2"
  pizarra: "#4e5f75"
  marfil: "#f7f5ef"
  blanco-papel: "#ffffff"
  borde-crudo: "#ddd8cc"
  borde-crudo-fuerte: "#b9b2a3"
  violeta-trabajo: "#7a5fa8"
  salvia: "#78977b"
  salvia-texto: "#3f6b45"
  ambar: "#d9a441"
  ambar-texto: "#8a5a00"
  coral: "#d96c62"
  coral-texto: "#b23b30"
  aviso-fondo: "#fbf1d8"
  peligro-fondo: "#fbe6e3"
  favorable-fondo: "#e6efe6"
  destello: "#f3dfa6"
typography:
  display:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.02em"
    fontFeature: "'cv11', 'ss01'"
  cifra:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 750
    lineHeight: 1.1
    fontFeature: "'tnum'"
  headline:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-s:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.35
rounded:
  s: "9px"
  m: "14px"
  pildora: "999px"
spacing:
  s: "8px"
  m: "16px"
  l: "24px"
components:
  button-primary:
    backgroundColor: "{colors.azul-tinta}"
    textColor: "{colors.blanco-papel}"
    typography: "{typography.title}"
    rounded: "{rounded.pildora}"
    padding: "10px 30px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.azul-tinta-profundo}"
  button-secondary:
    backgroundColor: "{colors.blanco-papel}"
    textColor: "{colors.azul-tinta}"
    typography: "{typography.body}"
    rounded: "{rounded.s}"
    padding: "6px 14px"
    height: "44px"
  button-danger:
    backgroundColor: "{colors.blanco-papel}"
    textColor: "{colors.coral-texto}"
    rounded: "{rounded.s}"
    padding: "6px 14px"
    height: "44px"
  card-decision:
    backgroundColor: "{colors.blanco-papel}"
    textColor: "{colors.azul-tinta}"
    rounded: "{rounded.s}"
    padding: "14px"
  card-decision-selected:
    backgroundColor: "{colors.azul-claro}"
  chip-efecto:
    backgroundColor: "{colors.marfil}"
    typography: "{typography.label}"
    rounded: "{rounded.pildora}"
    padding: "2px 9px"
  panel:
    backgroundColor: "{colors.blanco-papel}"
    rounded: "{rounded.m}"
    padding: "20px"
  aviso:
    backgroundColor: "{colors.aviso-fondo}"
    rounded: "{rounded.s}"
    padding: "8px 12px"
  aviso-peligro:
    backgroundColor: "{colors.peligro-fondo}"
  modal:
    backgroundColor: "{colors.blanco-papel}"
    rounded: "{rounded.m}"
---

# Design System: UniversityLife

## Overview

**Creative North Star: "La agenda del estudiante"**

UniversityLife se ve como un planificador bien llevado: papel marfil, tinta azul y cada semana en su casilla. Es un sistema académico y personal, no corporativo. Lo que importa son la semana, el estrés y la decisión de cada curso, y todo lo demás les sirve de apoyo. La densidad es la de una agenda: hay mucha información, pero ordenada en bloques que se leen de un vistazo, con etiqueta, cifra y estado.

El carácter lúdico está en los detalles táctiles, no en la decoración. Las cards se levantan un poco al pasar el cursor y el visto aparece con un rebote corto. La cifra de estrés destella cuando cambia y el botón de confirmar late cuando ya se puede pulsar. El único elemento ilustrado es el cerebro del indicador de estrés. No hay personajes, mascotas ni gradientes decorativos.

El color tiene significado de juego. Verde salvia, ámbar y coral son las zonas de estrés y no se usan para nada más. El azul tinta guía la lectura y la acción principal. El violeta distingue la acción intermedia, Trabajo semanal.

**Key Characteristics:**
- Fondo marfil cálido con superficies de papel blanco y bordes color crudo.
- Una sola familia tipográfica, Inter, con cifras pesadas (750) y tabulares.
- Profundidad ligera: sombras suaves y difusas tintadas de azul tinta, nunca negras.
- Esquinas suavemente redondeadas; píldoras para la acción principal y las etiquetas de efecto.
- Movimiento táctil y tranquilo: subidas de 2 px, rebotes cortos y nada que ralentice la partida.

## Colors

Una paleta de papel y tinta con tres colores de zona reservados para el estrés.

### Primary
- **Azul tinta** (`azul-tinta`): títulos, texto principal, botón principal, casilla de la semana actual y color de la acción Estudiar a fondo. Es la tinta de la agenda.
- **Azul tinta profundo** (`azul-tinta-profundo`): estado hover del botón principal.
- **Azul claro** (`azul-claro`): selección suave, como cards elegidas, opción de evento marcada, paso activo de la vista uno a uno y hover del calendario. También es el halo interior del anillo de foco.

### Secondary
- **Violeta trabajo** (`violeta-trabajo`): identifica la acción Trabajo semanal (icono, punto del calendario, borde de la card elegida). Hoy también se usa como contorno del foco de teclado; eso es deuda por revisar y no forma parte del papel de este color.

### Tertiary: zonas de estrés
Cada zona tiene un **relleno** de poco contraste y una **variante de texto** que supera 4.5:1 sobre marfil y sobre blanco.
- **Salvia** (`salvia`, texto `salvia-texto`): zona verde (hasta 40), trabajos entregados y efectos que bajan el estrés.
- **Ámbar** (`ambar`, texto `ambar-texto`): zona amarilla (41–75), avisos y semanas de parcial.
- **Coral** (`coral`, texto `coral-texto`): zona roja (76 o más), crisis, peligro, efectos que suben el estrés y acciones destructivas.
- **Fondos de aviso** (`aviso-fondo`, `peligro-fondo`, `favorable-fondo`): fondos tenues para avisos, peligro y eventos favorables.
- **Destello** (`destello`): color pasajero de la animación que marca un valor que acaba de cambiar.

### Neutral
- **Marfil** (`marfil`): fondo de la página, fondo de las filas de curso y de las etiquetas de efecto.
- **Blanco papel** (`blanco-papel`): superficie de paneles, cards, modales y botones.
- **Pizarra** (`pizarra`): texto secundario y de apoyo. También es el color de la acción Descansar.
- **Borde crudo** (`borde-crudo`) y **borde crudo fuerte** (`borde-crudo-fuerte`): divisiones, bordes de card en reposo y bordes con más peso.
- **Velo** (`rgb(22 36 58 / 60%)`, en el sidecar): fondo de los modales.

### Named Rules
**The Zone Meaning Rule.** Salvia, ámbar y coral significan zona de estrés: verde hasta 40, amarilla de 41 a 75, roja desde 76. Ningún uso decorativo puede contradecirlo.

**The Fill-Not-Text Rule.** Los tres rellenos de zona nunca se usan para texto ni iconos sobre marfil o blanco; para eso están sus variantes `-texto`.

**The Never-Color-Alone Rule.** Todo estado lleva además una cifra, una etiqueta o un icono (◆ favorable, ▲ adverso, nombre de la zona).

## Typography

**Display Font:** Inter Variable (con system-ui, sans-serif)
**Body Font:** Inter Variable
**Label/Mono Font:** Inter Variable, con cifras tabulares donde los números se comparan

**Character:** Una sola familia empaquetada en el proyecto, que se lee como la letra clara de una agenda. La jerarquía sale del peso (400 a 750) y del tamaño, no de mezclar familias. Las alternativas `cv11` y `ss01` le dan un tono propio sin cambiar de fuente.

### Hierarchy
- **Display** (750, 2rem, 1.15, −0.02em): título de pantalla («Semana 1 de 16») y títulos de inicio y cierre.
- **Cifra** (750, 2rem; 2.6rem para Rendimiento): las cifras protagonistas, como el estrés y el rendimiento.
- **Headline** (700, 1.5rem): nombre del curso en la vista uno a uno y título del modal de evento.
- **Title** (700, 1.125rem, −0.01em): títulos de sección con paso numerado, nombres de curso, valores de métrica y texto del botón principal.
- **Body** (400, 1rem, 1.5): texto corriente.
- **Body S** (400, 0.875rem): intención de la acción, notas, avisos y texto secundario en pizarra.
- **Label** (600–700, 0.8125rem): etiquetas de métrica, efectos, leyendas y antetítulos. 13 px es el mínimo absoluto.

### Named Rules
**The 13 px Floor Rule.** Ningún texto HTML baja de 13 px (`--t-min`). Las únicas excepciones son las etiquetas del cerebro, que son SVG escalado y se ven a unos 13.9 px.

**The Tabular Figures Rule.** Las cifras que se comparan o cambian (efectos, notas, estrés) usan cifras tabulares para no bailar.

## Layout

La pantalla semanal es un panel de dos columnas dentro de un ancho máximo de 1440 px. Arriba, la cabecera muestra el título de la semana y el calendario de 16 casillas. Debajo, una columna de estado de 340 px queda fija al hacer scroll: tiene el cerebro de estrés, el rendimiento y «Cómo se juega». La columna central tiene la decisión y la barra de confirmación, que también queda fija abajo.

El ritmo de espaciado es de 8, 16 y 24 px (`spacing.s`, `m`, `l`). Los paneles usan 20 px de relleno interior y las cards 14 px. Inicio y Cierre son una sola columna de 820 px de ancho máximo.

Comportamiento responsive:
- **≤ 960 px:** todo pasa a una columna y la columna de estado deja de ser fija.
- **≤ 700 px:** el calendario se reparte en dos filas de 8 y los cursos pasan a la vista uno a uno.
- **Container queries:** las tres cards de un curso se apilan cuando el curso mide menos de 460 px. El atajo y la barra de confirmación se apilan cuando el panel de decisión mide menos de 760 px. Responden al ancho del panel, no al de la ventana.

**The Decision-First Rule.** En cada curso, las cards de acción ocupan todo el ancho y los datos del curso van en una franja encima. La decisión es lo principal y los datos la acompañan.

## Elevation & Depth

La profundidad es ligera y de papel. Paneles y cards descansan sobre el marfil con una sombra difusa en dos capas, tintada de azul tinta. Al pasar el cursor o al abrir un modal, la sombra crece. No hay sombras negras, ni brillos, ni desenfoques de fondo.

### Shadow Vocabulary
- **Reposo** (`0 1px 2px rgb(35 53 77 / 6%), 0 4px 14px rgb(35 53 77 / 7%)`): paneles, cards, tarjetas de inicio y la pestaña elegida del selector de vista.
- **Alzada** (`0 2px 4px rgb(35 53 77 / 8%), 0 10px 24px rgb(35 53 77 / 12%)`): hover de cards y casillas del calendario, y modales.
- **Barra inferior** (`0 -6px 16px rgb(35 53 77 / 8%)`): la barra de confirmación fija, que proyecta su sombra hacia arriba.
- **Anillo** (`0 0 0 3px azul-claro, 0 0 0 5px azul-tinta`): marca la semana actual en el calendario.

### Named Rules
**The Lift-On-Intent Rule.** Una superficie interactiva sube 2 px y pasa a la sombra alzada solo al pasar el cursor. La selección se marca con color y borde, no con más altura.

## Shapes

Las esquinas están suavemente redondeadas: 9 px (`rounded.s`) para cards, botones, casillas y avisos, y 14 px (`rounded.m`) para paneles, filas de curso y modales. Las píldoras (`rounded.pildora`) se reservan para el botón principal, el selector de vista, «Ver evento» y las etiquetas de efecto. Los círculos marcan pasos numerados, el visto de selección y los puntos de acción del calendario.

Los bordes son de 1 px en paneles y botones, y de 2 px en lo que se elige: cards de decisión y tarjetas de inicio. Los avisos llevan una banda izquierda de 4 px con el color de su zona. Una opción descartada pasa a borde discontinuo y pierde la sombra.

## Components

### Buttons
Táctiles y tranquilos: responden sin gritar.
- **Shape:** esquinas suaves (9 px), altura mínima de 44 px en todos.
- **Primary:** píldora azul tinta con texto blanco a 1.125rem/650 y relleno de 10 × 30 px. Pasa a azul tinta profundo en hover. Cuando ya se puede confirmar, late con un halo azul que se expande (1.6 s).
- **Secondary (por defecto):** papel blanco, borde crudo y texto azul tinta. En hover solo cambia el borde a azul tinta; cada componente decide su propio fondo.
- **Danger:** papel blanco con borde y texto coral-texto (abandonar la carrera, por ejemplo).
- **Active:** escala 0.98. **Disabled:** opacidad 0.5.
- **Focus:** contorno de 3 px con 2 px de separación.

### Card de decisión (componente firma)
La unidad central del juego: una acción para un curso.
- **Estructura:** icono de trazo de 22 px en el color de la acción (libro abierto, hoja con visto, luna), nombre a 1rem/650 y fila de etiquetas de efecto. La versión grande añade una línea de intención en pizarra.
- **Color por acción:** cada card define su color de acción (azul tinta, violeta o pizarra) para el icono, el borde en hover y selección, y el visto.
- **Reposo:** papel blanco, borde crudo de 2 px y sombra de reposo.
- **Hover:** borde del color de la acción, sube 2 px y pasa a la sombra alzada.
- **Elegida:** fondo azul claro, borde del color de la acción y un visto circular de 24 px en la esquina, que entra con un rebote corto (0.25 s). Las etiquetas pasan a fondo blanco.

### Etiquetas de efecto
- **Style:** píldoras sobre marfil, en Label con cifras tabulares: «+15.4 h», «1 trabajo», «+5 estrés».
- **State:** lo que sube el estrés va en coral-texto y lo que lo baja en salvia-texto. Las cifras vienen siempre del núcleo.

### Cards / Containers
- **Panel:** papel blanco, borde crudo de 1 px, esquinas de 14 px, sombra de reposo y 20 px de relleno.
- **Fila de curso:** fondo marfil y esquinas de 14 px. Agrupa la franja de datos y sus tres cards.
- **Tarjeta de inicio:** papel blanco con borde de 2 px. Si está elegida, borde azul tinta y fondo azul claro.

### Indicador de estrés (componente firma)
Un cerebro SVG de unos 190 px, relleno por bandas de zona (salvia, ámbar y coral), con contorno, surcos y límites entre zonas. Al lado lleva una escala 0–40–75–100 con aguja y la línea «Crisis 80 %». Junto al cerebro van la cifra en Cifra, el nombre de la zona en su color de texto y el cambio semanal. El nivel y la aguja se mueven con un rebote amortiguado de 0.7 s.

### Calendario
Dieciséis casillas en papel blanco con el número a 1.125rem/700. Las semanas de parcial van sobre fondo de aviso con «★ P1». Las semanas pasadas llevan el borde de su zona al cierre y un punto de color por acción. La semana actual es azul tinta sólida con anillo. Las marcas de evento son ◆ favorable y ▲ adverso; mientras el evento está pendiente, la marca parpadea.

### Avisos
Banda izquierda de 4 px en ámbar sobre fondo de aviso; en coral sobre fondo de peligro cuando hay riesgo. Entran deslizándose 8 px hacia abajo en 0.3 s.

### Modales
Papel blanco con esquinas de 14 px y sombra alzada, sobre un velo azul tinta al 60 %. Suben 16 px con un rebote leve en 0.3 s. El foco queda atrapado dentro. El modal de evento lleva un borde superior salvia si es favorable o ámbar si es adverso, y el de crisis no se cierra con Escape.

### Navigation
- **Pasos numerados:** círculos de 1.75 em. En espera tienen borde crudo y cifra en pizarra; el activo es azul tinta sólido y el hecho tiene borde y cifra en salvia-texto.
- **Selector de vista:** pista en píldora sobre marfil. La opción elegida es papel blanco con sombra de reposo.

## Do's and Don'ts

### Do:
- **Do** sacar todo color, tamaño, espacio, radio y sombra de las variables de `src/ui/estilos.css`; ningún componente lleva valores sueltos.
- **Do** usar las variantes `-texto` de zona para cualquier texto o icono con significado de estrés.
- **Do** acompañar cada estado con cifra, etiqueta o icono, además del color.
- **Do** mantener objetivos táctiles de al menos 44 px y texto de al menos 13 px.
- **Do** limitar el movimiento a funciones concretas (seleccionar, cambiar un valor, confirmar, revelar notas, entrar en crisis) y anularlo todo con `prefers-reduced-motion`.
- **Do** dar a cada acción su color propio (azul tinta, violeta, pizarra) en icono, punto del calendario y borde de selección.

### Don't:
- **Don't** usar salvia, ámbar o coral como decoración ni contra su significado de zona.
- **Don't** añadir gradientes decorativos, personajes, mascotas ni ilustraciones grandes; el cerebro es el único elemento ilustrado.
- **Don't** escalar casillas o texto con `transform: scale` para destacar: pixela. Usa color, borde y anillo.
- **Don't** usar sombras negras ni desenfoques de fondo; las sombras van tintadas de azul tinta.
- **Don't** cargar fuentes de servicios externos ni añadir una segunda familia sin motivo; Inter va empaquetada.
- **Don't** escribir cifras de juego en los componentes; los efectos y las estimaciones vienen del núcleo.
