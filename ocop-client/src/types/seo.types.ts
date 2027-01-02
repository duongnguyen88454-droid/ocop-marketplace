export type SchemaNode = Record<string, unknown>

export interface SeoPage {
  title: string
  description: string
  path: string
  image?: string | null
  article?: boolean
  noindex?: boolean
  label?: string
  entity?: SchemaNode
}

export interface SeoBindings {
  VITE_SITE_URL: string
  VITE_API_BASE_URL: string
}
