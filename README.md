# Web de Khadija El Abidi

Web personal de Khadija El Abidi, hecha con [Nuxt](https://nuxt.com), [Nuxt Content](https://content.nuxt.com), [Nuxt Image](https://image.nuxt.com) y [Nuxt i18n](https://i18n.nuxtjs.org).
Hay tres versiones: castellano (`/`), catalán (`/ca`) e inglés (`/en`).

## Puesta en marcha

Necesitas Node.js 22 o superior y [pnpm](https://pnpm.io) (la versión está fijada en `package.json`; con `corepack enable` se usa automáticamente).

```bash
pnpm install
pnpm dev        # servidor local en http://localhost:3000
pnpm generate   # web estática en .output/public, lista para subir a cualquier hosting
```

Los scripts de instalación permitidos (esbuild y better-sqlite3) están en `pnpm-workspace.yaml`.

## Dónde se editan los textos

Todos los textos están en `content/home/`, un archivo por idioma:

- `content/home/es.yml`: castellano
- `content/home/ca.yml`: catalán
- `content/home/en.yml`: inglés (borrador, pendiente de revisión)

Todos tienen la misma estructura y la valida `content.config.ts`.
Las pocas etiquetas de interfaz que no son contenido («Menú», «Idioma») están en `i18n/locales/`. Si falta un campo o tiene un tipo incorrecto, `pnpm dev` lo indica.
Lo que está entre corchetes (`[Año]`, `[por confirmar]`…) está pendiente de completar.

## Estructura

```
app/
  pages/index.vue         la portada (Nuxt i18n la sirve en /, /ca y /en)
  pages/[variant].vue     variantes de diseño en revisión (/sutil, /editorial, /atrevido)
  components/HomePage.vue carga el contenido del idioma activo y compone la página
  components/SiteHeader.vue barra superior con menú y selector de idioma
  components/*Section.vue secciones: portada, perfil, premios, investigación, contacto
  assets/css/main.css     paleta, tipografía y estilos (incluye la adaptación a móvil y tablet)
content/home/*.yml        textos por idioma
i18n/locales/*.json       etiquetas de interfaz por idioma
public/images/            fotos en duotono verde y la firma (verde y blanca); Nuxt Image genera las versiones WebP
```

## Pendiente

- Completar los datos entre corchetes (premios, formación, idiomas, email).
- Revisar el borrador en inglés.
- Cuando haya dominio, ponerlo en `i18n.baseUrl` (`nuxt.config.ts`) para que los enlaces entre idiomas (`hreflang`) sean URLs completas.
- Enlaces a ORCID, Google Scholar y a cada estudio.
- El formulario de contacto abre de momento el programa de correo del visitante. Cuando haya dominio, conviene conectarlo a un servicio de formularios (Formspree, Netlify Forms…).
- Aviso legal y política de privacidad.
