# Web de Khadija El Abidi

Web de marca personal de Khadija El Abidi ("Kadi"): enfermera especialista en salud mental, investigadora (grupo NURSEARCH) y Profesora Lectora en la Facultat d'Infermeria de la Universitat de Barcelona. El objetivo es presentar su perfil y conseguir charlas y formación (congresos, hospitales, colegios profesionales) sin perder el peso de su perfil académico.

## Stack

- Nuxt 4 + Nuxt Content 3 + @nuxt/image, generada como web estática (`pnpm generate` → `.output/public`).
- Las fotos se sirven con `<NuxtImg>` (WebP, varios tamaños); los originales siguen en `public/images/`.
- pnpm 12 (fijado en `package.json`), Node 24 vía mise (`mise.toml`). Nuxt 4.7 no funciona con Node 20.
- `pnpm-workspace.yaml` permite los scripts de instalación de esbuild y better-sqlite3.
- @nuxtjs/i18n 10.6.0 (fijada; la 10.7.0 era demasiado reciente al adoptarlo). Estrategia `prefix_except_default`: castellano en `/`, catalán en `/ca`, inglés en `/en`. Genera `lang`, `dir`, `hreflang`, canonical y `og:locale`. Falta `baseUrl` (dominio pendiente) para que esas URLs sean absolutas; mientras tanto `pnpm generate` avisa de ello.
- Objetivo a futuro: añadir árabe. Requerirá diseño de derecha a izquierda (propiedades CSS lógicas en lugar de `left`/`right`), tipografías con escritura árabe (Instrument Serif e IBM Plex Sans no la tienen) y sustituir la cursiva, que no existe en árabe.

## Contenido

- Textos en `content/home/<idioma>.yml` (`es`, `ca`, `en`), misma estructura, validada por `content.config.ts`. `HomePage.vue` carga el del idioma activo de i18n. Para añadir un idioma: entrada en `i18n.locales` de `nuxt.config.ts`, su YAML en `content/home/` y su JSON en `i18n/locales/`.
- `i18n/locales/*.json` solo tiene las etiquetas de interfaz que no son contenido («Menú», «Idioma»). El resto del texto va en los YAML.
- El inglés (`en.yml`) es un borrador traducido del castellano: falta que Khadija lo revise (sobre todo cómo traducir «Profesora Lectora»; ahora pone «Lecturer (Professora Lectora)»).
- El título y la descripción de la página van en la clave `seo` del YAML. No usar `meta`: Nuxt Content la reserva y llega vacía.
- Lo que va entre corchetes (`[Año]`, `[por confirmar]`) está pendiente de confirmar con Khadija: no inventar datos, premios ni títulos.
- Hechos confirmados: Premio a la mejor tesis doctoral en Infermeria de la Càtedra UB-COIB; líneas de investigación: comunicación con el paciente crítico en UCI (intervención CONECTEM), relación terapéutica y coerción en unidades de agudos de salud mental.
- La web no menciona la violencia en la pareja ni la violencia de género: el 2026-11-27 se retiraron esa línea de investigación, el aviso del 016 del pie y la mención en el pie de foto del congreso. No volver a añadirlas salvo que se pida.

## Diseño

- Paleta verde sanitaria: pino `#123a2f`, bosque `#1f4d40`, hoja `#2f6b57`, salvia `#9cc4ab`, menta `#e6f2ea`; acento melocotón `#f4a98a` (solo foco/detalles).
- Tipografía: Instrument Serif (títulos) + IBM Plex Sans (texto).
- Barra superior fija con la firma de Kadi como logo; fotos reales en duotono verde (`public/images/`).
- Evitar eslóganes: la portada presenta su perfil (nombre, cargo, resumen), no frases de marketing.
- Sin sección de divulgación por ahora (se añadirá más adelante).
- Responsive (todo en `app/assets/css/main.css`, sin Tailwind): la foto de portada es un retrato 3:4 y su caja nunca debe ser mucho más ancha que alta, para que se vea de la cabeza al torso y no solo la cara. Portada apilada en móvil y en dos columnas desde 740px; menú plegable por debajo de 900px (con tres idiomas, la barra no cabe en una línea más estrecha).

## Variantes de diseño (en revisión)

- `/sutil/`, `/editorial/` y `/atrevido/` (`app/pages/[variant].vue`, también `/ca/…` y `/en/…`) muestran la portada con otra capa visual, definida en `app/assets/css/variants.css` bajo `html[data-variant=…]`. La portada normal no cambia. Las variantes llevan `noindex` y un selector flotante (`VariantSwitcher.vue`) para compararlas; en `pnpm dev` el selector también sale en la portada normal.
- Cuando Khadija elija una, pasar sus reglas a `main.css` y borrar la ruta, el selector y `variants.css`.

## Pendiente

- Completar datos entre corchetes (premios, formación, idiomas, email/dominio).
- Enlaces a ORCID, Google Scholar y a cada estudio.
- Conectar el formulario de contacto a un servicio de formularios (ahora abre `mailto:`).
- Aviso legal y privacidad.
