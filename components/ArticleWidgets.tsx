'use client'

import { useEffect, useState, type ComponentType } from 'react'
import { createPortal } from 'react-dom'
import { ShorSimulator } from './ShorSimulator'
import { ClassicalFactorSimulator } from './ClassicalFactorSimulator'
import { RsaCalculator } from './RsaCalculator'
import { EccCalculator } from './EccCalculator'

export type WidgetProps = { attrs: Record<string, string> }

// Names usable as `:::widget <name>` in a post.
const WIDGETS: Record<string, ComponentType<WidgetProps>> = {
  shor: ShorSimulator,
  'factor-classical': ClassicalFactorSimulator,
  rsa: RsaCalculator,
  ecc: EccCalculator,
}

type Mount = { el: HTMLElement; name: string; attrs: Record<string, string> }

// Finds the placeholders lib/markdown.ts writes into the article HTML and renders each widget into its own.
export const ArticleWidgets = () => {
  const [mounts, setMounts] = useState<Mount[]>([])

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.md [data-widget]'))
    const found = els
      .filter((el) => el.dataset.widget && WIDGETS[el.dataset.widget])
      .map((el) => {
        el.replaceChildren()
        return { el, name: el.dataset.widget as string, attrs: { ...el.dataset } as Record<string, string> }
      })
    setMounts(found)
  }, [])

  return (
    <>
      {mounts.map((m, i) => {
        const Widget = WIDGETS[m.name]
        return createPortal(<Widget attrs={m.attrs} />, m.el, `${m.name}-${i}`)
      })}
    </>
  )
}
