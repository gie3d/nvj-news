// Same front-matter model as gie-blog, minus the card-design fields
// (color / size / tilt), which are accepted in files but ignored here.
export type Maturity = 'seedling' | 'budding' | 'evergreen' | 'link'

export interface Post {
  slug: string
  title: string
  excerpt: string
  date: string
  maturity: Maturity
  topic: string        // shown as the article's category
  tags: string[]
  aiWritten: boolean
  minutes: number
  body: string
}

/** What list views and client components get: everything but the Markdown body. */
export type PostSummary = Omit<Post, 'body'>

// Same four values as the blog, shown with newsroom labels.
export const MATURITY: Record<Maturity, { label: string; desc: string }> = {
  seedling:  { label: 'Developing', desc: 'Early report; details may change' },
  budding:   { label: 'Updated',    desc: 'Revised as the story developed' },
  evergreen: { label: 'Final',      desc: 'Complete, considered summary' },
  link:      { label: 'Brief',      desc: 'Short pointer to an outside source' },
}

export const topicSlug = (topic: string) =>
  topic.toLowerCase().trim().replace(/[^\w]+/g, '-').replace(/^-|-$/g, '')
