import { defineContentConfig, defineCollection, z } from '@nuxt/content'

// Enlaces de perfil con icono de marca (los dibuja ProfileSection.vue con Font Awesome).
const profileLink = z.object({
  label: z.string(),
  icon: z.enum(['linkedin', 'orcid', 'scholar', 'instagram', 'youtube', 'github']),
  href: z.string()
})

const link = z.object({ label: z.string(), href: z.string() })
// Cabecera de cada bloque de la página de la tesis: rótulo pequeño y título.
const block = { kicker: z.string(), title: z.string() }

export default defineContentConfig({
  collections: {
    // Página de la tesis (/tesis, /ca/tesis, /en/tesis): content/tesis/<idioma>.yml.
    // Los datos salen de la tesis depositada en la UB (hdl.handle.net/2445/218482).
    tesis: defineCollection({
      type: 'data',
      source: 'tesis/*.yml',
      schema: z.object({
        seo: z.object({ title: z.string(), description: z.string() }),
        back: z.string(),
        hero: z.object({
          kicker: z.string(),
          title: z.string(),
          subtitle: z.string(),
          lead: z.string(),
          primary: link,
          secondary: link
        }),
        // Libro en 3D. Sin «cover», se dibuja una portada provisional con estos textos; con
        // «cover» (imagen en public/, p. ej. /images/tesis-portada.jpg), se usa la de verdad.
        book: z.object({
          series: z.string(),
          title: z.string(),
          author: z.string(),
          imprint: z.string(),
          cover: z.string().optional(),
          coverAlt: z.string().optional()
        }),
        figures: z.array(z.object({ value: z.string(), label: z.string() })),
        problem: z.object({ ...block, paragraphs: z.array(z.string()), quote: z.string(), quoteSource: z.string() }),
        etr: z.object({
          ...block,
          intro: z.string(),
          steps: z.array(z.object({ when: z.string(), title: z.string(), text: z.string() })),
          origin: z.string()
        }),
        method: z.object({
          ...block,
          intro: z.string(),
          phases: z.array(z.object({ label: z.string(), title: z.string(), text: z.string() })),
          measure: z.string()
        }),
        results: z.object({
          ...block,
          intro: z.string(),
          chart: z.object({
            title: z.string(),
            caption: z.string(),
            beforeLabel: z.string(),
            afterLabel: z.string(),
            groups: z.array(z.object({ label: z.string(), before: z.number(), after: z.number() })),
            note: z.string()
          }),
          findings: z.array(z.object({ title: z.string(), text: z.string() }))
        }),
        practice: z.object({ ...block, items: z.array(z.string()) }),
        // Vídeo explicativo. Sin «src», se ve un hueco reservado con «placeholder».
        video: z.object({
          ...block,
          text: z.string(),
          placeholder: z.string(),
          src: z.string().optional(),
          poster: z.string().optional()
        }),
        award: z.object({
          kicker: z.string(),
          title: z.string(),
          text: z.string(),
          photo: z.string(),
          photoAlt: z.string(),
          photoPosition: z.string().optional()
        }),
        details: z.object({
          title: z.string(),
          // Título completo de la tesis, en castellano en los tres idiomas: va en los datos
          // estructurados (JSON-LD) de la página.
          fullTitle: z.string().optional(),
          rows: z.array(z.object({ label: z.string(), value: z.string() })),
          keywordsLabel: z.string(),
          keywords: z.array(z.string()),
          citeLabel: z.string(),
          cite: z.string(),
          links: z.array(link)
        })
      })
    }),
    // Fichas de los premios, content/premios/<idioma>.yml: lo que se ve en la ventana que se abre
    // al pulsar cada tarjeta. Lo básico de cada premio (título, entidad, fecha, foto, certificado)
    // sale de content/home; aquí va lo que amplía la ficha, unido por «id».
    premios: defineCollection({
      type: 'data',
      source: 'premios/*.yml',
      schema: z.object({
        // Rótulos de los datos de cada ficha.
        labels: z.object({
          place: z.string(),
          work: z.string(),
          authors: z.string(),
          role: z.string(),
          amount: z.string(),
          links: z.string(),
          certificate: z.string(),
          thesis: z.string()
        }),
        items: z.array(z.object({
          id: z.string(),
          place: z.string().optional(),
          // Trabajo premiado (título tal como figura en el certificado o la fuente).
          work: z.string().optional(),
          // Autoría en el orden del certificado; AwardFicha.vue resalta el nombre de Khadija («Abidi»).
          authors: z.array(z.string()).optional(),
          role: z.string().optional(),
          amount: z.string().optional(),
          paragraphs: z.array(z.string()),
          // Noticias, artículos y documentos relacionados (enlaces externos o rutas internas).
          links: z.array(z.object({ label: z.string(), href: z.string(), source: z.string().optional() })).optional()
        }))
      })
    }),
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
          tesis: z.string(),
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
            // Identificador del premio: une la tarjeta con su ficha en content/premios/<idioma>.yml.
            // Igual en los tres idiomas.
            id: z.string(),
            year: z.string().optional(), // sin año confirmado, se omite
            // Mes (1–12), solo si está confirmado. Se muestra abreviado delante del año, en el idioma de la página.
            month: z.number().int().min(1).max(12).optional(),
            title: z.string(),
            org: z.string(),
            description: z.string(),
            // Foto de la entrega (ruta en public/, p. ej. /images/premio-tesis.jpg) y su texto
            // alternativo. Sin foto, la cara trasera del carrusel muestra un hueco reservado.
            photo: z.string().optional(),
            photoAlt: z.string().optional(),
            // Qué parte de la foto se ve al recortarla (object-position), p. ej. "50% 22%" para
            // una foto vertical en la que importan la cara y lo que sostiene. Por defecto, el centro.
            photoPosition: z.string().optional(),
            // Certificado del premio en public/certificados/, sin barra inicial
            // («certificados/….pdf»). Todavía no se muestra; al enlazarlo, anteponer la ruta base.
            certificate: z.string().optional(),
            // Enlace en la tarjeta (p. ej. el premio de la tesis lleva a «/tesis»).
            link: link.optional()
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
            href: z.string(),
            // Enlace extra bajo la línea (p. ej. a la página de la tesis, «/tesis»).
            more: link.optional()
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
