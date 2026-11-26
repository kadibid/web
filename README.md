# Web de Khadija El Abidi

Web personal de Khadija El Abidi, hecha con [Nuxt](https://nuxt.com), [Nuxt Content](https://content.nuxt.com) y [Nuxt Image](https://image.nuxt.com).
Hay dos versiones: castellano (`/`) y catalán (`/ca`).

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

Ambos archivos tienen la misma estructura y la valida `content.config.ts`. Si falta un campo o tiene un tipo incorrecto, `pnpm dev` lo indica.
Lo que está entre corchetes (`[Año]`, `[por confirmar]`…) está pendiente de completar.

## Estructura

```
app/
  pages/index.vue         castellano
  pages/ca.vue            catalán
  components/HomePage.vue carga el contenido del idioma y compone la página
  components/*Section.vue secciones: portada, perfil, premios, investigación, contacto
  assets/css/main.css     paleta, tipografía y estilos (incluye la adaptación a móvil y tablet)
content/home/*.yml        textos por idioma
public/images/            fotos en duotono verde y la firma (verde y blanca); Nuxt Image genera las versiones WebP
```

## Pendiente

- Completar los datos entre corchetes (premios, formación, idiomas, email).
- Enlaces a ORCID, Google Scholar y a cada estudio.
- El formulario de contacto abre de momento el programa de correo del visitante. Cuando haya dominio, conviene conectarlo a un servicio de formularios (Formspree, Netlify Forms…).
- Aviso legal y política de privacidad.
