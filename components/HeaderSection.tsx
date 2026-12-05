'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

interface Crumb {
  id: string
  text: string
}

// Under the site header, shows the section (## and ###) the reader is currently in.
export const HeaderSection = () => {
  const pathname = usePathname()
  const [trail, setTrail] = useState<Crumb[]>([])

  useEffect(() => {
    setTrail([])
    const heads = Array.from(document.querySelectorAll<HTMLElement>('.md h1, .md h2, .md h3'))
    if (heads.length === 0) return
    let frame = 0

    const update = () => {
      frame = 0
      // A heading counts as "passed" once it reaches the header's top row plus room for this bar.
      const line = (document.querySelector('.site-head .wrap')?.getBoundingClientRect().bottom ?? 0) + 48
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
  return (
    <div className="head-section" data-show={show || undefined} aria-hidden={!show}>
      <nav className="wrap" aria-label="Current section">
        {trail.map((c, i) => (
          <span key={c.id || i}>
            {i > 0 && <span className="sep" aria-hidden>|</span>}
            {c.id ? (
              <a href={`#${c.id}`} tabIndex={show ? 0 : -1}>{c.text}</a>
            ) : (
              <span>{c.text}</span>
            )}
          </span>
        ))}
      </nav>
    </div>
  )
}
