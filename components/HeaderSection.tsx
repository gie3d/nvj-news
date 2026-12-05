'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

interface Crumb {
  id: string
  text: string
}

// Under the site header, shows the section (## and ###) the reader is currently in, and how far through the article
// they are (a line along the header's bottom edge plus a percentage).
export const HeaderSection = () => {
  const pathname = usePathname()
  const [trail, setTrail] = useState<Crumb[]>([])
  const [progress, setProgress] = useState<number | null>(null)

  useEffect(() => {
    setTrail([])
    setProgress(null)
    const body = document.querySelector<HTMLElement>('.article-head + .md')
    if (!body) return
    const heads = Array.from(body.querySelectorAll<HTMLElement>('h1, h2, h3'))
    let frame = 0

    const update = () => {
      frame = 0
      // A heading counts as "passed" once it reaches the header's top row plus room for this bar.
      const headBottom = document.querySelector('.site-head .wrap')?.getBoundingClientRect().bottom ?? 0
      const line = headBottom + 48

      // 0% when the article body starts under the header, 100% when its end reaches the bottom of the window.
      const r = body.getBoundingClientRect()
      const span = r.height - (window.innerHeight - headBottom)
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const pct = atEnd || span <= 0 ? 100 : Math.round(Math.min(1, Math.max(0, (headBottom - r.top) / span)) * 100)
      setProgress(pct)

      let current = -1
      for (let i = 0; i < heads.length; i++) {
        if (heads[i].getBoundingClientRect().top <= line) current = i
        else break
      }
      if (current < 0) return setTrail((t) => (t.length ? [] : t))
      // Walk back to collect the parent headings of the current one.
      const next: HTMLElement[] = [heads[current]]
      let level = Number(heads[current].tagName[1])
      for (let i = current - 1; i >= 0 && level > 1; i--) {
        const l = Number(heads[i].tagName[1])
        if (l < level) {
          next.unshift(heads[i])
          level = l
        }
      }
      const crumbs = next.map((h) => ({ id: h.id, text: h.textContent ?? '' }))
      setTrail((t) => (t.map((c) => c.id + c.text).join() === crumbs.map((c) => c.id + c.text).join() ? t : crumbs))
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [pathname])

  const show = trail.length > 0
  if (progress === null) return null
  return (
    <div className="head-section" data-show={show || undefined} aria-hidden={!show}>
      <nav className="wrap" aria-label="Current section">
        {trail.map((c, i) => (
          <span key={c.id || i} className="crumb" data-current={i === trail.length - 1 || undefined}>
            {i > 0 && <span className="sep" aria-hidden>|</span>}
            {c.id ? (
              <a href={`#${c.id}`} tabIndex={show ? 0 : -1}>{c.text}</a>
            ) : (
              <span>{c.text}</span>
            )}
          </span>
        ))}
        <span className="read-pct num">{progress}%</span>
      </nav>
      <div
        className="read-progress"
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </div>
  )
}
