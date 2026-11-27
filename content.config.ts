import { defineContentConfig, defineCollection, z } from '@nuxt/content'

// Enlaces de perfil con icono de marca (los dibuja ProfileSection.vue con Font Awesome).
const profileLink = z.object({
  label: z.string(),
  icon: z.enum(['linkedin', 'orcid', 'scholar', 'instagram', 'youtube', 'github']),
  href: z.string()
})

export default defineContentConfig({
  collections: {
    // One YAML file per language (same codes as the i18n locales): content/home/es.yml, ca.yml, en.yml
    home: defineCollection({
      type: 'data',
      source: 'home/*.yml',
      schema: z.object({
        lang: z.string(),
        seo: z.object({ title: z.string(), description: z.string() }),
        nav: z.object({
          perfil: z.string(),
          premios: z.string(),
          investigacion: z.string(),
          contacto: z.string()
        }),
        hero: z.object({
          name: z.string(),
          role: z.string(),
          summary: z.string(),
          ctaPrimary: z.string(),
          photoAlt: z.string(),
          credentials: z.array(z.string())
        }),
        perfil: z.object({
          title: z.string(),
          paragraphs: z.array(z.string()),
          facts: z.array(z.object({ label: z.string(), value: z.string() })),
          links: z.array(profileLink)
        }),
        premios: z.object({
          title: z.string(),
          subtitle: z.string().optional(),
          items: z.array(z.object({
            year: z.string().optional(), // sin año confirmado, se omite
            title: z.string(),
            org: z.string(),
            description: z.string(),
            // Foto de la entrega (ruta en public/, p. ej. /images/premio-tesis.jpg) y su texto
            // alternativo. Sin foto, la cara trasera del carrusel muestra un hueco reservado.
            photo: z.string().optional(),
            photoAlt: z.string().optional(),
            // Qué parte de la foto se ve al recortarla (object-position), p. ej. "50% 22%" para
            // una foto vertical en la que importan la cara y lo que sostiene. Por defecto, el centro.
            photoPosition: z.string().optional()
          })),
          more: z.object({ label: z.string(), text: z.string() }).optional()
        }),
        investigacion: z.object({
          title: z.string(),
          intro: z.string(),
          figure: z.object({ alt: z.string(), lead: z.string(), caption: z.string() }),
          evidenceLabel: z.string(),
          linkLabel: z.string(),
          lines: z.array(z.object({
            area: z.string(),
            title: z.string(),
            description: z.string(),
            evidence: z.string(),
            href: z.string()
          })),
          // Línea opcional al pie de la sección; ahora no se usa.
          formats: z.string().optional()
        }),
        contacto: z.object({
          title: z.string(),
          intro: z.string(),
          email: z.string(),
          photoAlt: z.string(),
          form: z.object({
            name: z.string(),
            org: z.string(),
            type: z.string(),
            types: z.array(z.string()),
            date: z.string(),
            message: z.string(),
            submit: z.string()
          })
        }),
        footer: z.object({ legal: z.string(), privacy: z.string() })
      })
    })
  }
})
