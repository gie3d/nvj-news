import { readAllPosts } from './posts'
import { MATURITY, topicSlug, type Maturity, type Post } from './types'

export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export interface TagStat {
  tag: string
  count: number
  /** Articles per month, Jan..Dec. */
  months: number[]
  /** First year this tag appears in on the site is the selected year. */
  isNew: boolean
}

export interface YearStats {
  year: string
  years: string[]
  allTime: { articles: number; firstYear: string }
  articles: number
  minutes: number
  months: number[]
  busiest: { month: number; count: number } | null
  status: { maturity: Maturity; label: string; count: number }[]
  topics: { name: string; slug: string; count: number }[]
  tags: TagStat[]
  /** Highest single tag-month count, for the heatmap scale. */
  maxCell: number
}

const yearOf = (p: Post) => p.date.slice(0, 4)
const monthOf = (p: Post) => Number(p.date.slice(5, 7)) - 1

/** Years with at least one article, newest first. */
export function readYears(): string[] {
  return [...new Set(readAllPosts().map(yearOf))].sort((a, b) => b.localeCompare(a))
}

export function readYearStats(year: string): YearStats | null {
  const all = readAllPosts()
  const years = [...new Set(all.map(yearOf))].sort((a, b) => b.localeCompare(a))
  if (!years.includes(year)) return null
  const posts = all.filter((p) => yearOf(p) === year)

  const months = Array<number>(12).fill(0)
  for (const p of posts) months[monthOf(p)]++
  const peak = Math.max(...months)
  const busiest = peak > 0 ? { month: months.indexOf(peak), count: peak } : null

  const status = (Object.keys(MATURITY) as Maturity[])
    .map((m) => ({ maturity: m, label: MATURITY[m].label, count: posts.filter((p) => p.maturity === m).length }))
    .filter((s) => s.count > 0)

  const topicCounts = new Map<string, number>()
  for (const p of posts) topicCounts.set(p.topic, (topicCounts.get(p.topic) ?? 0) + 1)
  const topics = [...topicCounts.entries()]
    .map(([name, count]) => ({ name, slug: topicSlug(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))

  // Tags seen in any earlier year, so "new this year" means new to the site.
  const seenBefore = new Set(all.filter((p) => yearOf(p) < year).flatMap((p) => p.tags))
  const byTag = new Map<string, number[]>()
  for (const p of posts) {
    for (const t of p.tags) {
      if (!byTag.has(t)) byTag.set(t, Array<number>(12).fill(0))
      byTag.get(t)![monthOf(p)]++
    }
  }
  const tags = [...byTag.entries()]
    .map(([tag, ms]) => ({ tag, months: ms, count: ms.reduce((a, b) => a + b, 0), isNew: !seenBefore.has(tag) }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))

  return {
    year,
    years,
    allTime: { articles: all.length, firstYear: years[years.length - 1] },
    articles: posts.length,
    minutes: posts.reduce((n, p) => n + p.minutes, 0),
    months,
    busiest,
    status,
    topics,
    tags,
    maxCell: Math.max(0, ...tags.flatMap((t) => t.months)),
  }
}
