# Portafolio · Gabriel CR

Portafolio personal de **Gabriel Condori**, estudiante de Ingeniería de Sistemas (UAB, Bolivia).
Sitio estático hecho con HTML, CSS y JavaScript sin frameworks.

## Diseño

Estilo editorial basado en la referencia `Imagenes/Diseñop1.jpg`:

- Paleta beige `#d5d0b6` con negro cálido `#151311`.
- Tipografías: **Archivo Black** (títulos), **Barlow Condensed** (etiquetas) e **Inter Tight** (texto).
- Tarjetas con borde grueso redondeado, etiquetas oscuras condensadas y pastillas con borde punteado.
- Footer oscuro con esquinas superiores redondeadas.
- **Modo claro / oscuro** con el botón del encabezado; la elección se guarda en el navegador.

## Animaciones

- Títulos que aparecen letra por letra y líneas que se dibujan al entrar en pantalla.
- Frase principal que se enciende palabra por palabra.
- Roles escritos tipo máquina de escribir en la barra del inicio.
- Tarjetas que se levantan con sombra sólida al pasar el mouse; zoom de imagen y botón "Ver galería".
- Filtros del portfolio (Todos, Sistemas, Web, Soporte) con transición.
- Barras de skills rayadas que se llenan con contador de porcentaje.
- Cambio de tema con expansión circular (Chrome y Edge, View Transitions API).
- Encabezado que se oculta al bajar y reaparece al subir.
- Respeta `prefers-reduced-motion`.

## Secciones

| Sección | Contenido |
| --- | --- |
| Inicio | Nombre, roles, foto, frase y redes (Discord, LinkedIn, GitHub) |
| Yo | Presentación, datos personales, intereses y descarga del CV |
| Skills | 5 habilidades técnicas y 5 profesionales con porcentaje |
| Curriculum | Formación (UAB), certificaciones (SQL, Scrum Master CertiProf) y experiencia en BoA |
| Portfolio | Sistema BOA, Tienda Online, Soporte Técnico y Restaurante Web, con galería |
| Contacto | Formulario que envía al correo vía FormSubmit |

## Estructura

```
Portafolio-0G/
├── index.html      Página con todas las secciones
├── estilo.css      Estilos, temas claro/oscuro y animaciones
├── script.js       Tema, menú, animaciones, filtros y galerías
├── Docs/
│   └── CV.pdf
└── Imagenes/       Foto de perfil, capturas de proyectos y referencias de diseño
```

## Cómo verlo

Abre `index.html` en el navegador, o usa la extensión **Live Server** de VS Code.

## Tecnologías

HTML5 · CSS3 (variables, Grid, Flexbox) · JavaScript ES6 · Font Awesome 6.1.2 · Google Fonts
