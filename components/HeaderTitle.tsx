'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

// Shows the article title in the site header once the article's own <h1> has scrolled out of view.
export const HeaderTitle = () => {
  const pathname = usePathname()
  const [title, setTitle] = useState('')
  const [show, setShow] = useState(false)

  useEffect(() => {
    setShow(false)
    const h1 = document.querySelector('.article-head h1')
    setTitle(h1?.textContent ?? '')
    if (!h1) return
    const headH = document.querySelector('.site-head')?.getBoundingClientRect().height ?? 0
    const io = new IntersectionObserver(
      ([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < headH),
      { rootMargin: `-${Math.round(headH)}px 0px 0px 0px` },
    )
    io.observe(h1)
    return () => io.disconnect()
  }, [pathname])

  if (!title) return null
  return (
    <button
      type="button"
      className="head-title"
      data-show={show || undefined}
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      title={title}
    >
      {title}
    </button>
  )
}
