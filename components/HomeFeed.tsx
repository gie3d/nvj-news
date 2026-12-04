'use client'

import { useMemo } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import type { PostSummary } from '@/lib/types'
import { NewsCard } from './NewsCard'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

type Key = 'q' | 'category' | 'tag' | 'year' | 'month'

const countBy = (values: string[]) => {
  const m = new Map<string, number>()
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1)
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

export const HomeFeed = ({ posts }: { posts: PostSummary[] }) => {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const q = params.get('q') ?? ''
  const category = params.get('category')
  const tag = params.get('tag')
  const year = params.get('year')
  const month = params.get('month') // "01".."12", only meaningful with year

  const set = (key: Key, value: string | null) => {
    const next = new URLSearchParams(params.toString())
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'year') next.delete('month')
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }
  const toggle = (key: Key, value: string, current: string | null) => set(key, current === value ? null : value)

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return posts.filter((p) => {
      if (category && p.topic !== category) return false
      if (tag && !p.tags.includes(tag)) return false
      if (year && !p.date.startsWith(year)) return false
      if (year && month && p.date.slice(5, 7) !== month) return false
      if (needle) {
        const hay = [p.title, p.excerpt, p.topic, ...p.tags].join(' ').toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [posts, q, category, tag, year, month])

  const categories = useMemo(() => countBy(posts.map((p) => p.topic)), [posts])
  const tags = useMemo(() => countBy(posts.flatMap((p) => p.tags)), [posts])
  const archive = useMemo(() => {
    const years = new Map<string, Map<string, number>>()
    for (const p of posts) {
      const y = p.date.slice(0, 4)
      const m = p.date.slice(5, 7)
      if (!years.has(y)) years.set(y, new Map())
      const ms = years.get(y)!
      ms.set(m, (ms.get(m) ?? 0) + 1)
    }
    return [...years.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([y, ms]) => ({
        year: y,
        count: [...ms.values()].reduce((a, b) => a + b, 0),
        months: [...ms.entries()].sort((a, b) => b[0].localeCompare(a[0])),
      }))
  }, [posts])

  const active = Boolean(q || category || tag || year)

  return (
    <div className="home-grid">
      <section aria-label="Articles">
        {active && (
          <div className="filter-bar">
            <span>
              {filtered.length} {filtered.length === 1 ? 'article' : 'articles'}
              {category && <> in <strong>{category}</strong></>}
              {tag && <> tagged <strong>#{tag}</strong></>}
              {year && <> from <strong>{month ? `${MONTHS[Number(month) - 1]} ` : ''}{year}</strong></>}
              {q && <> matching <strong>“{q}”</strong></>}
            </span>
            <button type="button" className="link-btn" onClick={() => router.replace(pathname, { scroll: false })}>
              Clear filters
            </button>
          </div>
        )}
        {filtered.length === 0 ? (
          <div className="card empty">No articles match these filters.</div>
        ) : (
          <div className="news-grid">
            {filtered.map((p, i) => (
              <NewsCard key={p.slug} post={p} featured={!active && i === 0} />
            ))}
          </div>
        )}
      </section>

      <aside className="sidebar" aria-label="Browse articles">
        <div className="side-block side-search">
          <label htmlFor="search" className="side-title">Search</label>
          <input
            id="search"
            type="search"
            className="search"
            placeholder="Title, summary or tag…"
            defaultValue={q}
            onChange={(e) => set('q', e.target.value || null)}
          />
        </div>

        <div className="side-block">
          <h2 className="side-title">Category</h2>
          <ul className="side-list">
            {categories.map(([name, n]) => (
              <li key={name}>
                <button type="button" aria-pressed={category === name} onClick={() => toggle('category', name, category)}>
                  <span>{name}</span>
                  <span className="n num">{n}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {tags.length > 0 && (
          <div className="side-block">
            <h2 className="side-title">Tags</h2>
            <div className="chips">
              {tags.map(([name, n]) => (
                <button key={name} type="button" className="chip" aria-pressed={tag === name} onClick={() => toggle('tag', name, tag)}>
                  #{name} <span className="n">{n}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="side-block">
          <h2 className="side-title">Archive</h2>
          <ul className="side-list">
            {archive.map((y) => (
              <li key={y.year}>
                <button type="button" aria-pressed={year === y.year && !month} onClick={() => toggle('year', y.year, month ? null : year)}>
                  <span>{y.year}</span>
                  <span className="n num">{y.count}</span>
                </button>
                <div className="chips months">
                  {y.months.map(([m, n]) => {
                    const on = year === y.year && month === m
                    return (
                      <button
                        key={m}
                        type="button"
                        className="chip"
                        aria-pressed={on}
                        onClick={() => {
                          const next = new URLSearchParams(params.toString())
                          if (on) next.delete('month')
                          else { next.set('year', y.year); next.set('month', m) }
                          const qs = next.toString()
                          router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
                        }}
                      >
                        {MONTHS[Number(m) - 1].slice(0, 3)} <span className="n">{n}</span>
                      </button>
                    )
                  })}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}
