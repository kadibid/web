import { defineContentConfig, defineCollection, z } from '@nuxt/content'

const link = z.object({ label: z.string(), href: z.string() })

export default defineContentConfig({
  collections: {
    // One YAML file per language: content/home/es.yml, content/home/ca.yml
    home: defineCollection({
      type: 'data',
      source: 'home/*.yml',
      schema: z.object({
        lang: z.string(),
        meta: z.object({ title: z.string(), description: z.string() }),
        nav: z.object({
          perfil: z.string(),
          premios: z.string(),
          investigacion: z.string(),
          contacto: z.string(),
          otherLang: z.object({ short: z.string(), label: z.string(), href: z.string() })
        }),
        hero: z.object({
          name: z.string(),
          role: z.string(),
          summary: z.string(),
          ctaPrimary: z.string(),
          ctaSecondary: z.string(),
          photoAlt: z.string(),
          credentials: z.array(z.string())
        }),
        perfil: z.object({
          title: z.string(),
          paragraphs: z.array(z.string()),
          facts: z.array(z.object({ label: z.string(), value: z.string() })),
          links: z.array(link)
        }),
        premios: z.object({
          title: z.string(),
          subtitle: z.string(),
          items: z.array(z.object({
            year: z.string(),
            title: z.string(),
            org: z.string(),
            description: z.string()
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
          formats: z.string()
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
        footer: z.object({ help: z.string(), legal: z.string(), privacy: z.string() })
      })
    })
  }
})
