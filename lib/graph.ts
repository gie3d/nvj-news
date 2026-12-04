// Renders a `:::graph` Markdown block to a static inline SVG at build time.
//
//   :::graph x=-3..3 y=-3..3 caption="..."
//   y^2 = x^3 - x + 1 | a = -1, b = 1
//   y = 1 | line through P and Q | dashed orange
//   point -1, 1 | P
//   segment 1, 1 -> 1, -1 | reflect | dashed gray
//   :::
//
// Each line is an equation in x and y (plotted implicitly, so y² = … works), a point, or a segment.
// After `|` come an optional label (shown in the legend, or next to a point) and style words.

type Fn = (x: number, y: number) => number

// ---------- expression parser ----------

const NAMES = ['sqrt', 'sin', 'cos', 'tan', 'abs', 'exp', 'log', 'ln', 'pi', 'x', 'y', 'e'] as const
const FUNCS: Record<string, (v: number) => number> = {
  sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs, exp: Math.exp, log: Math.log10, ln: Math.log,
}

type Tok = { t: 'num'; v: number } | { t: 'name'; v: string } | { t: 'op'; v: string }

function tokenize(src: string): Tok[] {
  const s = src.replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/²/g, '^2').replace(/³/g, '^3').toLowerCase()
  const out: Tok[] = []
  let i = 0
  while (i < s.length) {
    const ch = s[i]
    if (/\s/.test(ch)) { i++; continue }
    const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i))
    if (num) { out.push({ t: 'num', v: parseFloat(num[1]) }); i += num[1].length; continue }
    if (/[a-z]/.test(ch)) {
      const name = NAMES.find((n) => s.startsWith(n, i))
      if (!name) throw new Error(`unknown name at "${s.slice(i, i + 8)}"`)
      out.push({ t: 'name', v: name }); i += name.length; continue
    }
    if ('+-*/^()'.includes(ch)) { out.push({ t: 'op', v: ch }); i++; continue }
    throw new Error(`unexpected "${ch}"`)
  }
  return out
}

function parseExpr(src: string): Fn {
  const toks = tokenize(src)
  let p = 0
  const peek = () => toks[p]
  const isOp = (v: string) => peek()?.t === 'op' && peek()!.v === v
  const expect = (v: string) => { if (!isOp(v)) throw new Error(`expected "${v}"`); p++ }

  const expr = (): Fn => {
    let left = term()
    while (isOp('+') || isOp('-')) {
      const op = toks[p++].v
      const l = left, r = term()
      left = op === '+' ? (x, y) => l(x, y) + r(x, y) : (x, y) => l(x, y) - r(x, y)
    }
    return left
  }
  const startsPrimary = () => { const k = peek(); return !!k && (k.t !== 'op' || k.v === '(') }
  const term = (): Fn => {
    let left = unary()
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const op = toks[p++].v
        const l = left, r = unary()
        left = op === '*' ? (x, y) => l(x, y) * r(x, y) : (x, y) => l(x, y) / r(x, y)
      } else if (startsPrimary()) {
        const l = left, r = power() // implicit multiplication: 2x, 3(x+1)
        left = (x, y) => l(x, y) * r(x, y)
      } else return left
    }
  }
  const unary = (): Fn => {
    if (isOp('-')) { p++; const f = unary(); return (x, y) => -f(x, y) }
    if (isOp('+')) { p++; return unary() }
    return power()
  }
  const power = (): Fn => {
    const base = primary()
    if (!isOp('^')) return base
    p++
    const exp = unary()
    return (x, y) => Math.pow(base(x, y), exp(x, y))
  }
  const primary = (): Fn => {
    const k = toks[p++]
    if (!k) throw new Error('unexpected end')
    if (k.t === 'num') { const v = k.v; return () => v }
    if (k.t === 'op' && k.v === '(') { const f = expr(); expect(')'); return f }
    if (k.t === 'name') {
      if (k.v === 'x') return (x) => x
      if (k.v === 'y') return (_x, y) => y
      if (k.v === 'pi') return () => Math.PI
      if (k.v === 'e') return () => Math.E
      const fn = FUNCS[k.v]
      expect('(')
      const arg = expr()
      expect(')')
      return (x, y) => fn(arg(x, y))
    }
    throw new Error(`unexpected "${k.v}"`)
  }

  const f = expr()
  if (p < toks.length) throw new Error(`unexpected "${(toks[p] as Tok).v}"`)
  return f
}

function parseEquation(src: string): Fn {
  const sides = src.split('=')
  if (sides.length !== 2) throw new Error('an equation needs exactly one "="')
  const l = parseExpr(sides[0]), r = parseExpr(sides[1])
  return (x, y) => l(x, y) - r(x, y)
}

// ---------- implicit curve tracing (marching squares) ----------

type Pt = [number, number]

function trace(f: Fn, [x0, x1]: Pt, [y0, y1]: Pt, cols: number): Pt[][] {
  const rows = Math.max(2, Math.round((cols * (y1 - y0)) / (x1 - x0)))
  const dx = (x1 - x0) / cols, dy = (y1 - y0) / rows
  const v: number[][] = []
  for (let i = 0; i <= cols; i++) {
    v[i] = []
    for (let j = 0; j <= rows; j++) v[i][j] = f(x0 + i * dx, y0 + j * dy)
  }
  const pos = (n: number) => n >= 0

  // Crossing point on an edge, keyed by the edge so neighbouring cells share it exactly.
  const edgePt = new Map<string, Pt>()
  const edge = (kind: 'h' | 'v', i: number, j: number): string | null => {
    const [ai, aj, bi, bj] = kind === 'h' ? [i, j, i + 1, j] : [i, j, i, j + 1]
    const fa = v[ai][aj], fb = v[bi][bj]
    if (!isFinite(fa) || !isFinite(fb) || pos(fa) === pos(fb)) return null
    const key = `${kind}${i},${j}`
    if (!edgePt.has(key)) {
      const t = fa / (fa - fb)
      const px = x0 + (ai + t * (bi - ai)) * dx, py = y0 + (aj + t * (bj - aj)) * dy
      // A sign change across a pole (e.g. 1/x) is not a curve: skip it.
      if (Math.abs(f(px, py)) > 0.5 * Math.max(Math.abs(fa), Math.abs(fb))) return null
      edgePt.set(key, [px, py])
    }
    return key
  }

  const links = new Map<string, string[]>()
  const link = (a: string | null, b: string | null) => {
    if (!a || !b) return
    links.set(a, [...(links.get(a) ?? []), b])
    links.set(b, [...(links.get(b) ?? []), a])
  }

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const bottom = edge('h', i, j), top = edge('h', i, j + 1), left = edge('v', i, j), right = edge('v', i + 1, j)
      const hits = [bottom, right, top, left].filter(Boolean) as string[]
      if (hits.length === 2) link(hits[0], hits[1])
      else if (hits.length === 4) {
        const centre = (v[i][j] + v[i + 1][j] + v[i + 1][j + 1] + v[i][j + 1]) / 4
        if (pos(centre) === pos(v[i][j])) { link(bottom, right); link(left, top) }
        else { link(bottom, left); link(right, top) }
      }
    }
  }

  // Stitch segments into polylines, starting from open ends first.
  const seen = new Set<string>()
  const lines: Pt[][] = []
  const walk = (start: string) => {
    const line: Pt[] = []
    let cur: string | undefined = start
    let last = start
    while (cur && !seen.has(cur)) {
      seen.add(cur)
      line.push(edgePt.get(cur)!)
      last = cur
      cur = (links.get(cur) ?? []).find((n) => !seen.has(n))
    }
    if (line.length > 2 && last !== start && (links.get(last) ?? []).includes(start)) line.push(edgePt.get(start)!) // closed loop
    if (line.length > 1) lines.push(line)
  }
  for (const [k, ns] of links) if (ns.length === 1 && !seen.has(k)) walk(k)
  for (const k of links.keys()) if (!seen.has(k)) walk(k)
  return lines
}

// ---------- SVG ----------

const COLORS = ['blue', 'orange', 'green', 'purple', 'gray'] as const
type Color = (typeof COLORS)[number]

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
/** y^2 = x^3 - x → y² = x³ − x, for display only. */
const pretty = (s: string) =>
  s.replace(/\^(\d+)/g, (_, d: string) => [...d].map((c) => SUP[c]).join('')).replace(/\*/g, '·').replace(/(\S)\s*-\s*/g, '$1 − ').replace(/^-/, '−')
const r1 = (n: number) => Math.round(n * 10) / 10

function parseRange(v: string | undefined, fallback: Pt): Pt {
  const m = v?.match(/^(-?[\d.]+)\.\.(-?[\d.]+)$/)
  return m ? [parseFloat(m[1]), parseFloat(m[2])] : fallback
}

function tickStep(span: number): number {
  const raw = span / 8
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  return [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
}

export function parseAttrs(src: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  for (const m of src.matchAll(/(\w+)=("([^"]*)"|\S+)/g)) attrs[m[1]] = m[3] ?? m[2]
  return attrs
}

export function renderGraph(attrs: Record<string, string>, body: string[]): string {
  try {
    const xr = parseRange(attrs.x, [-5, 5]), yr = parseRange(attrs.y, [-5, 5])
    const W = 560, pad = 8
    const sx = (W - 2 * pad) / (xr[1] - xr[0])
    const H = Math.round((yr[1] - yr[0]) * sx + 2 * pad) // same scale on both axes keeps shapes true
    const X = (x: number) => r1(pad + (x - xr[0]) * sx)
    const Y = (y: number) => r1(H - pad - (y - yr[0]) * sx)

    const svg: string[] = []
    const legend: string[] = []
    const labels: string[] = []

    // grid, axes, tick labels
    const step = tickStep(Math.max(xr[1] - xr[0], yr[1] - yr[0]))
    for (let x = Math.ceil(xr[0] / step) * step; x <= xr[1] + 1e-9; x += step) {
      svg.push(`<line class="g-grid" x1="${X(x)}" y1="${pad}" x2="${X(x)}" y2="${H - pad}"/>`)
      if (Math.abs(x) > 1e-9 && yr[0] <= 0 && yr[1] >= 0) labels.push(`<text class="g-tick" x="${X(x)}" y="${Y(0) + 14}" text-anchor="middle">${r1(x)}</text>`)
    }
    for (let y = Math.ceil(yr[0] / step) * step; y <= yr[1] + 1e-9; y += step) {
      svg.push(`<line class="g-grid" x1="${pad}" y1="${Y(y)}" x2="${W - pad}" y2="${Y(y)}"/>`)
      if (Math.abs(y) > 1e-9 && xr[0] <= 0 && xr[1] >= 0) labels.push(`<text class="g-tick" x="${X(0) - 5}" y="${Y(y) + 4}" text-anchor="end">${r1(y)}</text>`)
    }
    if (yr[0] <= 0 && yr[1] >= 0) svg.push(`<line class="g-axis" x1="${pad}" y1="${Y(0)}" x2="${W - pad}" y2="${Y(0)}"/>`)
    if (xr[0] <= 0 && xr[1] >= 0) svg.push(`<line class="g-axis" x1="${X(0)}" y1="${pad}" x2="${X(0)}" y2="${H - pad}"/>`)
    svg.push(...labels)

    let nextColor = 0
    const marks: string[] = []
    for (const raw of body) {
      const line = raw.trim()
      if (!line) continue
      const [spec, ...rest] = line.split('|').map((s) => s.trim())
      const words = rest.join(' ').split(/\s+/)
      const dashed = words.includes('dashed')
      const pick = COLORS.find((c) => words.includes(c))
      const label = rest.find((part) => !part.split(/\s+/).every((w) => w === 'dashed' || COLORS.includes(w as Color))) ?? ''
      const dash = dashed ? ' stroke-dasharray="6 5"' : ''

      const pt = spec.match(/^point\s+(-?[\d.]+)\s*,\s*(-?[\d.]+)$/)
      if (pt) {
        const x = X(+pt[1]), y = Y(+pt[2]), c = pick ?? 'ink'
        marks.push(`<circle class="g-pt g-${c}" cx="${x}" cy="${y}" r="4.5"/>`)
        if (label) marks.push(`<text class="g-label" x="${x + 8}" y="${y - 8}">${esc(label)}</text>`)
        continue
      }
      const seg = spec.match(/^segment\s+(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*->\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)$/)
      if (seg) {
        const c = pick ?? 'gray'
        svg.push(`<line class="g-line g-${c}" x1="${X(+seg[1])}" y1="${Y(+seg[2])}" x2="${X(+seg[3])}" y2="${Y(+seg[4])}"${dash}/>`)
        if (label) legend.push(`<li><i class="g-${c}${dashed ? ' dashed' : ''}"></i>${esc(label)}</li>`)
        continue
      }

      const c = pick ?? COLORS[nextColor++ % COLORS.length]
      const lines = trace(parseEquation(spec), xr, yr, 320)
      const d = lines.map((l) => 'M' + l.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')).join('')
      svg.push(`<path class="g-line g-${c}" d="${d}"${dash}/>`)
      legend.push(`<li><i class="g-${c}${dashed ? ' dashed' : ''}"></i><code>${esc(pretty(spec))}</code>${label ? ` ${esc(label)}` : ''}</li>`)
    }
    svg.push(...marks)

    const caption = attrs.caption ? `<figcaption>${esc(attrs.caption)}</figcaption>` : ''
    return (
      `<figure class="graph"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(attrs.caption ?? 'graph')}">${svg.join('')}</svg>` +
      (legend.length ? `<ul class="graph-legend">${legend.join('')}</ul>` : '') +
      caption +
      `</figure>`
    )
  } catch (err) {
    return `<div class="graph-error">Graph error: ${esc((err as Error).message)}</div>`
  }
}
