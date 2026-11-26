# Web de Khadija El Abidi

Web de marca personal de Khadija El Abidi ("Kadi"): enfermera especialista en salud mental, investigadora (grupo NURSEARCH) y Profesora Lectora en la Facultat d'Infermeria de la Universitat de Barcelona. El objetivo es presentar su perfil y conseguir charlas y formación (congresos, hospitales, colegios profesionales) sin perder el peso de su perfil académico.

## Stack

- Nuxt 4 + Nuxt Content 3, generada como web estática (`pnpm generate` → `.output/public`).
- pnpm 12 (fijado en `package.json`), Node 24 vía mise (`mise.toml`). Nuxt 4.7 no funciona con Node 20.
- `pnpm-workspace.yaml` permite los scripts de instalación de esbuild y better-sqlite3.

## Contenido

- Textos en `content/home/es.yml` (ruta `/`) y `content/home/ca.yml` (ruta `/ca`), misma estructura, validada por `content.config.ts`.
- Lo que va entre corchetes (`[Año]`, `[por confirmar]`) está pendiente de confirmar con Khadija: no inventar datos, premios ni títulos.
- Hechos confirmados: Premio a la mejor tesis doctoral en Infermeria de la Càtedra UB-COIB; líneas de investigación: comunicación con el paciente crítico en UCI (intervención CONECTEM), relación terapéutica y coerción en unidades de agudos de salud mental, violencia en parejas jóvenes.

## Diseño

- Paleta verde sanitaria: pino `#123a2f`, bosque `#1f4d40`, hoja `#2f6b57`, salvia `#9cc4ab`, menta `#e6f2ea`; acento melocotón `#f4a98a` (solo foco/detalles).
- Tipografía: Instrument Serif (títulos) + IBM Plex Sans (texto).
- Barra superior fija con la firma de Kadi como logo; fotos reales en duotono verde (`public/images/`).
- Evitar eslóganes: la portada presenta su perfil (nombre, cargo, resumen), no frases de marketing.
- Sin sección de divulgación por ahora (se añadirá más adelante).

## Pendiente

- Completar datos entre corchetes (premios, formación, idiomas, email/dominio).
- Enlaces a ORCID, Google Scholar y a cada estudio.
- Conectar el formulario de contacto a un servicio de formularios (ahora abre `mailto:`).
- Aviso legal y privacidad.
