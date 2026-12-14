// Renders a `:::chart` Markdown block (a line chart of data series) to a static inline SVG at build time.
//
//   :::chart x=2020..2027 y=0..600 y2=0..180 ylabel="USD" y2label="USD/bbl" caption="..."
//   2020 308, 2021 298, 2022 362 | Return fare | blue
//   2020 47, 2021 78, 2022 139 | Jet fuel | orange right
//   :::
//
// One series per line: comma-separated `x y` pairs, then after `|` an optional label and style words
// (`dashed`, `right` for the second y-axis, and a colour: blue orange green purple gray).
// Unlike `:::graph`, the axes have independent scales, so it suits years against prices.

const COLORS = ['blue', 'orange', 'green', 'purple', 'gray'] as const
type Color = (typeof COLORS)[number]
const STYLE_WORDS = new Set<string>(['dashed', 'right', ...COLORS])

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const r1 = (n: number) => Math.round(n * 10) / 10 + 0 // + 0 turns -0 into 0
const fmt = (n: number) => r1(n).toLocaleString('en-US')

function parseRange(v: string | undefined): [number, number] | null {
  const m = v?.match(/^(-?[\d.]+)\.\.(-?[\d.]+)$/)
  return m ? [parseFloat(m[1]), parseFloat(m[2])] : null
}

function tickStep(span: number, count: number): number {
  const raw = span / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  return [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
}

function ticks([a, b]: [number, number], count: number): number[] {
  const step = tickStep(b - a, count)
  const out: number[] = []
  for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + 1e-9; v += step) out.push(r1(v))
  return out
}

interface Series { pts: [number, number][]; label: string; color: Color; dashed: boolean; right: boolean }

function parseSeries(line: string, index: number): Series {
  const [spec, ...rest] = line.split('|').map((s) => s.trim())
  const pts = spec.split(',').map((pair) => {
    const m = pair.trim().match(/^(-?[\d.]+)\s+(-?[\d.]+)$/)
    if (!m) throw new Error(`expected "x y", got "${pair.trim()}"`)
    return [parseFloat(m[1]), parseFloat(m[2])] as [number, number]
  })
  const words = rest.join(' ').split(/\s+/)
  const label = rest.find((part) => !part.split(/\s+/).every((w) => STYLE_WORDS.has(w))) ?? ''
  return {
    pts,
    label,
    color: COLORS.find((c) => words.includes(c)) ?? COLORS[index % COLORS.length],
    dashed: words.includes('dashed'),
    right: words.includes('right'),
  }
}

export function renderChart(attrs: Record<string, string>, body: string[]): string {
  try {
    const series = body.map((l) => l.trim()).filter(Boolean).map(parseSeries)
    if (!series.length) throw new Error('no series')
    const all = series.flatMap((s) => s.pts)
    const xr = parseRange(attrs.x) ?? [Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0]))]
    const extent = (ss: Series[]): [number, number] => [0, Math.max(...ss.flatMap((s) => s.pts.map((p) => p[1])))]
    const left = series.filter((s) => !s.right), right = series.filter((s) => s.right)
    const yr = parseRange(attrs.y) ?? extent(left.length ? left : series)
    const y2r = right.length ? parseRange(attrs.y2) ?? extent(right) : null

    const W = 560, H = 320
    const padL = 48, padR = y2r ? 52 : 16, padT = attrs.ylabel || attrs.y2label ? 26 : 12, padB = 28
    const X = (x: number) => r1(padL + ((x - xr[0]) / (xr[1] - xr[0])) * (W - padL - padR))
    const Yof = (r: [number, number]) => (y: number) => r1(H - padB - ((y - r[0]) / (r[1] - r[0])) * (H - padT - padB))
    const Y = Yof(yr), Y2 = y2r ? Yof(y2r) : Y

    const svg: string[] = []
    for (const y of ticks(yr, 5)) {
      svg.push(`<line class="g-grid" x1="${padL}" y1="${Y(y)}" x2="${W - padR}" y2="${Y(y)}"/>`)
      svg.push(`<text class="g-tick" x="${padL - 6}" y="${Y(y) + 4}" text-anchor="end">${fmt(y)}</text>`)
    }
    // Right-axis labels sit on the left axis's grid lines, so pick y2 so that both land on round numbers.
    if (y2r) for (const y of ticks(yr, 5)) {
      const v = y2r[0] + ((y - yr[0]) / (yr[1] - yr[0])) * (y2r[1] - y2r[0])
      svg.push(`<text class="g-tick" x="${W - padR + 6}" y="${Y(y) + 4}" text-anchor="start">${fmt(v)}</text>`)
    }
    const xs = [...new Set(all.map((p) => p[0]))].filter((x) => x >= xr[0] && x <= xr[1]).sort((a, b) => a - b)
    const xTicks = xs.length <= 12 ? xs : ticks(xr, 8)
    for (const x of xTicks) svg.push(`<text class="g-tick" x="${X(x)}" y="${H - padB + 16}" text-anchor="middle">${x}</text>`)
    svg.push(`<line class="g-axis" x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}"/>`)
    if (attrs.ylabel) svg.push(`<text class="g-tick" x="0" y="12" text-anchor="start">${esc(attrs.ylabel)}</text>`)
    if (attrs.y2label && y2r) svg.push(`<text class="g-tick" x="${W}" y="12" text-anchor="end">${esc(attrs.y2label)}</text>`)

    const legend: string[] = []
    for (const s of series) {
      const y = s.right ? Y2 : Y
      const d = 'M' + s.pts.map(([px, py]) => `${X(px)} ${y(py)}`).join('L')
      svg.push(`<path class="g-line g-${s.color}" d="${d}"${s.dashed ? ' stroke-dasharray="6 5"' : ''}/>`)
      for (const [px, py] of s.pts) svg.push(`<circle class="g-pt g-${s.color}" cx="${X(px)}" cy="${y(py)}" r="3.5"><title>${esc(`${s.label} ${px}: ${fmt(py)}`)}</title></circle>`)
      if (s.label) legend.push(`<li><i class="g-${s.color}${s.dashed ? ' dashed' : ''}"></i>${esc(s.label)}</li>`)
    }

    const caption = attrs.caption ? `<figcaption>${esc(attrs.caption)}</figcaption>` : ''
    return (
      `<figure class="graph"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(attrs.caption ?? 'chart')}">${svg.join('')}</svg>` +
      (legend.length ? `<ul class="graph-legend">${legend.join('')}</ul>` : '') +
      caption +
      `</figure>`
    )
  } catch (err) {
    return `<div class="graph-error">Chart error: ${esc((err as Error).message)}</div>`
  }
}
