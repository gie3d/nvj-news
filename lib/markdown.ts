import { highlight } from 'sugar-high'
import { renderChart } from './chart'
import { parseAttrs, renderGraph } from './graph'

export interface Heading {
  id: string
  text: string
  level: 2 | 3
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function slugify(text: string, fallback: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
  return base.length > 0 ? base : fallback
}

export function extractHeadings(src: string): Heading[] {
  const headings: Heading[] = []
  const seen = new Map<string, number>()
  let idx = 0
  for (const line of src.split('\n')) {
    const m = line.match(/^(#{2,3})\s+(.*)$/)
    if (!m) continue
    const level = m[1].length as 2 | 3
    const text = m[2].trim()
    const base = slugify(text, `heading-${idx}`)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    const id = count === 0 ? base : `${base}-${count}`
    headings.push({ id, text, level })
    idx++
  }
  return headings
}

function inline(text: string): string {
  let t = escapeHtml(text)
  t = t.replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`)
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  t = t.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
  t = t.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" />')
  t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
  return t
}

export function renderMarkdown(src: string): string {
  const lines = src.split('\n')
  const out: string[] = []
  const seen = new Map<string, number>()
  let headingIdx = 0
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (/^```/.test(line)) {
      const buf: string[] = []
      i++
      while (i < lines.length && !/^```/.test(lines[i])) {
        buf.push(lines[i])
        i++
      }
      i++
      const raw = buf.join('\n')
      const highlighted = highlight(raw)
      const encoded = encodeURIComponent(raw)
      out.push(
        `<div class="code-block"><button class="copy-btn" data-code="${encoded}">copy</button><pre><code>${highlighted}</code></pre></div>`
      )
      continue
    }
    const graphStart = line.match(/^:::(graph|chart)\b(.*)$/)
    if (graphStart) {
      i++
      const body: string[] = []
      while (i < lines.length && !/^:::\s*$/.test(lines[i]) && !/^#{1,4}\s/.test(lines[i])) body.push(lines[i++])
      if (i < lines.length && /^:::\s*$/.test(lines[i])) i++
      const attrs = parseAttrs(graphStart[2])
      out.push(graphStart[1] === 'chart' ? renderChart(attrs, body) : renderGraph(attrs, body))
      continue
    }
    // `:::widget shor n=15` — a placeholder that components/ArticleWidgets.tsx mounts an interactive component into.
    const widget = line.match(/^:::widget\s+([a-z][\w-]*)(.*)$/)
    if (widget) {
      i++
      const data = Object.entries(parseAttrs(widget[2]))
        .map(([k, v]) => ` data-${k.toLowerCase()}="${escapeHtml(v).replace(/"/g, '&quot;')}"`)
        .join('')
      out.push(
        `<div class="widget" data-widget="${widget[1]}"${data}><p class="widget-fallback">กำลังโหลดตัวจำลอง… (ต้องเปิด JavaScript)</p></div>`
      )
      continue
    }
    const galleryStart = line.match(/^:::gallery(?:\s+size=(\w+))?\s*$/)
    if (galleryStart) {
      const defaultSize = galleryStart[1] || 'sm'
      i++
      const items: string[] = []
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) {
        // Tolerate a missing closing ::: — end the block at whatever would
        // start a new one anyway, so posts that forget it don't swallow
        // the rest of the document into a single gallery.
        if (/^\s*$/.test(lines[i]) || /^#{1,4}\s/.test(lines[i]) || /^:::gallery/.test(lines[i])) break
        const imgLine = lines[i].match(/^!\[([^\]]*)\]\(([^)]+)\)(?:\{size=(\w+)\})?\s*$/)
        if (imgLine) {
          const alt = escapeHtml(imgLine[1])
          const src = escapeHtml(imgLine[2])
          const size = imgLine[3] || defaultSize
          items.push(`<img src="${src}" alt="${alt}" data-size="${size}" />`)
        }
        i++
      }
      if (i < lines.length && /^:::\s*$/.test(lines[i])) i++
      out.push(`<div class="gallery">${items.join('')}</div>`)
      continue
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/)
    if (h) {
      const level = h[1].length
      const rawText = h[2]
      if (level === 2 || level === 3) {
        const base = slugify(rawText, `heading-${headingIdx}`)
        const count = seen.get(base) ?? 0
        seen.set(base, count + 1)
        const id = count === 0 ? base : `${base}-${count}`
        headingIdx++
        out.push(`<h${level} id="${id}">${inline(rawText)}</h${level}>`)
      } else {
        out.push(`<h${level}>${inline(rawText)}</h${level}>`)
      }
      i++
      continue
    }
    if (/^>\s?/.test(line)) {
      const buf: string[] = []
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''))
        i++
      }
      out.push(`<blockquote>${inline(buf.join(' '))}</blockquote>`)
      continue
    }
    if (/^[-*]\s+/.test(line)) {
      const buf: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        buf.push(`<li>${inline(lines[i].replace(/^[-*]\s+/, ''))}</li>`)
        i++
      }
      out.push(`<ul>${buf.join('')}</ul>`)
      continue
    }
    if (/^\d+\.\s+/.test(line)) {
      const buf: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        buf.push(`<li>${inline(lines[i].replace(/^\d+\.\s+/, ''))}</li>`)
        i++
      }
      out.push(`<ol>${buf.join('')}</ol>`)
      continue
    }
    if (/^---+\s*$/.test(line)) {
      out.push('<hr/>')
      i++
      continue
    }
    if (/^\s*$/.test(line)) {
      i++
      continue
    }
    if (/^!\[[^\]]*\]\([^)]+\)\s*$/.test(line)) {
      const imgBuf: string[] = []
      while (i < lines.length && /^!\[[^\]]*\]\([^)]+\)\s*$/.test(lines[i])) {
        imgBuf.push(lines[i])
        i++
      }
      if (imgBuf.length === 1) {
        out.push(inline(imgBuf[0]))
      } else {
        for (let j = 0; j < imgBuf.length; j += 2) {
          if (j + 1 < imgBuf.length) {
            out.push(`<div class="portrait-pair">${inline(imgBuf[j])}${inline(imgBuf[j + 1])}</div>`)
          } else {
            out.push(inline(imgBuf[j]))
          }
        }
      }
      continue
    }
    const buf = [line]
    i++
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s|```|>\s|[-*]\s|\d+\.\s|---+\s*$)/.test(lines[i])
    ) {
      buf.push(lines[i])
      i++
    }
    out.push(`<p>${inline(buf.join(' '))}</p>`)
  }
  return out.join('\n')
}
