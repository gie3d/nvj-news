import fs from 'fs'
import path from 'path'
import { topicSlug, type Post, type PostSummary } from './types'
import { readingMinutes } from './format'

export { fmtDate, readingMinutes } from './format'

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const match = /^---\s*([\s\S]*?)\s*---/.exec(raw)
  if (!match) return { meta: {}, body: raw.trim() }
  const meta: Record<string, string> = {}
  match[1].trim().split('\n').forEach((line) => {
    const idx = line.indexOf(':')
    if (idx === -1) return
    const key = line.slice(0, idx).trim()
    const value = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
    meta[key] = value
  })
  return { meta, body: raw.slice(match[0].length).trim() }
}

/** Tags are lowercase with hyphens instead of spaces: "Big Tech" → "big-tech". */
const normalizeTag = (t: string) => t.toLowerCase().trim().replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')

/** `tags: ["a", "b"]` or `tags: a, b` */
function parseList(value: string | undefined): string[] {
  if (!value) return []
  return value
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map((t) => t.trim().replace(/^["']|["']$/g, '').trim())
    .filter(Boolean)
}

function toPost(slug: string, raw: string): Post {
  const { meta, body } = parseFrontmatter(raw)
  return {
    slug,
    title: meta.title ?? slug,
    excerpt: meta.excerpt ?? '',
    date: meta.date ?? '2024-01-01',
    maturity: (meta.maturity ?? 'seedling') as Post['maturity'],
    topic: meta.topic ?? 'Misc',
    tags: [...new Set(parseList(meta.tags).map(normalizeTag).filter(Boolean))],
    aiWritten: meta.author === 'ai',
    minutes: readingMinutes(body),
    body,
  }
}

export function readAllPosts(): Post[] {
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((file) => toPost(path.basename(file, '.md'), fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8')))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
}

export function readPost(slug: string): Post | null {
  const filePath = path.join(POSTS_DIR, `${slug}.md`)
  if (!fs.existsSync(filePath)) return null
  return toPost(slug, fs.readFileSync(filePath, 'utf-8'))
}

export const toSummary = ({ body: _body, ...rest }: Post): PostSummary => rest

export function readTopics(): { name: string; slug: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const p of readAllPosts()) counts.set(p.topic, (counts.get(p.topic) ?? 0) + 1)
  return [...counts.entries()]
    .map(([name, count]) => ({ name, slug: topicSlug(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

