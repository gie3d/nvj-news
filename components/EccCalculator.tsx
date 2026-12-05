'use client'

import { useState, type ReactNode } from 'react'
import type { WidgetProps } from './ArticleWidgets'
import { Step } from './ShorSimulator'

// ECC and ECDSA on a tiny curve y² = x³ + ax + b (mod p), step by step: the curve's points, the base point G and
// its order n, point addition, key generation Q = dG, signing, verifying, and recovering d when a nonce k is reused.
// Plain numbers are exact here: p is capped so every product stays far below 2^53.

const MAX_P = 100_003
const PLOT_MAX_P = 101
const LIST_MAX = 30 // multiples of G listed in full up to this order

type Pt = { x: number; y: number } | null // null is the point at infinity O

const PRESETS = [
  { label: 'ตัวอย่างในบทความ', a: 2, b: 2, p: 17, g: '5, 1', d: 7, z: '12', k: 3, z2: '4' },
  { label: 'ใหญ่ขึ้น', a: 5, b: 1, p: 1009, g: '5, 372', d: 777, z: '500', k: 123, z2: '42' },
]

const mod = (a: number, m: number) => ((a % m) + m) % m
const fmt = (n: number) => n.toLocaleString('en-US').replace('-', '−')
const sgn = (n: number) => String(n).replace('-', '−') // inside tuples and formulas: no thousands commas
const pt = (P: Pt) => (P ? `(${P.x}, ${P.y})` : 'O')
const isPrime = (n: number) => {
  if (!Number.isInteger(n) || n < 2) return false
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false
  return true
}
const inv = (a: number, m: number): number | null => {
  let [r0, r1, t0, t1] = [m, mod(a, m), 0, 1]
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1)
    ;[r0, r1] = [r1, r0 - q * r1]
    ;[t0, t1] = [t1, t0 - q * t1]
  }
  return r0 === 1 ? mod(t0, m) : null
}
const parseNum = (s: string) => {
  const t = s.replace(/[,\s]/g, '')
  return /^\d+$/.test(t) ? Number(t) : NaN
}
const parsePt = (s: string): Pt | undefined => {
  const m = s.match(/^\s*\(?\s*(\d+)\s*[,\s]\s*(\d+)\s*\)?\s*$/)
  return m ? { x: Number(m[1]), y: Number(m[2]) } : undefined
}

type Curve = { a: number; b: number; p: number }
type Op = { P: Pt; Q: Pt; R: Pt; lam?: number; num?: number; den?: number; double: boolean }

const onCurve = (P: Pt, c: Curve) => !P || mod(P.y * P.y - (P.x * P.x * P.x + c.a * P.x + c.b), c.p) === 0

// P + Q with the λ that produced it, so the working can be shown.
const addOp = (P: Pt, Q: Pt, c: Curve): Op => {
  const double = !!P && !!Q && P.x === Q.x && P.y === Q.y
  if (!P) return { P, Q, R: Q, double }
  if (!Q) return { P, Q, R: P, double }
  if (P.x === Q.x && mod(P.y + Q.y, c.p) === 0) return { P, Q, R: null, double }
  const num = double ? 3 * P.x * P.x + c.a : Q.y - P.y
  const den = double ? 2 * P.y : Q.x - P.x
  const lam = mod(mod(num, c.p) * (inv(den, c.p) as number), c.p)
  const x = mod(lam * lam - P.x - Q.x, c.p)
  const y = mod(lam * (P.x - x) - P.y, c.p)
  return { P, Q, R: { x, y }, lam, num, den, double }
}
const add = (P: Pt, Q: Pt, c: Curve) => addOp(P, Q, c).R
const mul = (k: number, P: Pt, c: Curve): Pt => {
  let R: Pt = null
  for (const bit of k.toString(2)) {
    R = add(R, R, c)
    if (bit === '1') R = add(R, P, c)
  }
  return R
}

// The full working for one addition or doubling, as you would write it by hand.
const opWorking = (op: Op, c: Curve): string[] => {
  const { P, Q, R } = op
  if (!P || !Q) return [`${pt(P)} + ${pt(Q)} = ${pt(R)}   (O บวกอะไรก็ได้ตัวนั้น)`]
  if (!R) return [`x เท่ากัน y เป็นค่าลบของกัน → เส้นตั้งตรง ได้ O (จุดที่อนันต์)`]
  const p = c.p
  const lam = op.lam as number
  const num = op.num as number
  const den = op.den as number
  const di = inv(den, p) as number
  const head = op.double
    ? `λ = (3x² + a) / (2y) = (3·${P.x}² + ${c.a}) / (2·${P.y}) = ${sgn(num)} / ${sgn(den)}`
    : `λ = (y₂ − y₁) / (x₂ − x₁) = (${Q.y} − ${P.y}) / (${Q.x} − ${P.x}) = ${sgn(num)} / ${sgn(den)}`
  const xRaw = lam * lam - P.x - Q.x
  const yRaw = lam * (P.x - R.x) - P.y
  return [
    head,
    `  ≡ ${mod(num, p)} × ${mod(den, p)}⁻¹ ≡ ${mod(num, p)} × ${di} ≡ ${lam}   (mod ${p})   [${mod(den, p)} × ${di} = ${mod(den, p) * di} ≡ 1]`,
    op.double
      ? `x = λ² − 2x₁ = ${lam}² − 2·${P.x} = ${sgn(xRaw)} ≡ ${R.x}`
      : `x = λ² − x₁ − x₂ = ${lam}² − ${P.x} − ${Q.x} = ${sgn(xRaw)} ≡ ${R.x}`,
    `y = λ(x₁ − x) − y₁ = ${lam}·(${P.x} − ${R.x}) − ${P.y} = ${sgn(yRaw)} ≡ ${R.y}`,
  ]
}

// Double-and-add for k × P, written out bit by bit with the multiple of `name` each line reaches.
const mulTrace = (k: number, P: Pt, c: Curve, name: string, kName: string) => {
  const bits = k.toString(2)
  const lines = [`${kName} = ${k} = ${bits} (ฐานสอง)  อ่านบิตจากซ้ายไปขวา: บิตแรกเริ่มที่ 1${name} แต่ละบิตต่อไปคูณสองก่อน ถ้าบิตเป็น 1 บวก ${name} เพิ่ม`, '']
  let R = P
  let coef = 1
  lines.push(`บิต 1   เริ่ม           1${name} = ${pt(R)}`)
  for (const bit of bits.slice(1)) {
    const d = addOp(R, R, c)
    lines.push(`บิต ${bit}   คูณสอง   2 × ${coef}${name} = ${coef * 2}${name} = ${pt(d.R)}${d.lam != null ? `   λ = ${d.lam}` : ''}`)
    R = d.R
    coef *= 2
    if (bit === '1') {
      const s = addOp(R, P, c)
      lines.push(`        บวก ${name}   ${coef}${name} + ${name} = ${coef + 1}${name} = ${pt(s.R)}${s.lam != null ? `   λ = ${s.lam}` : ''}`)
      R = s.R
      coef += 1
    }
  }
  return { lines, R }
}

// Order of P: the smallest divisor of the group size N with dv × P = O.
const orderOf = (P: Pt, N: number, c: Curve) => {
  if (!P) return 1
  const divs: number[] = []
  for (let d = 1; d * d <= N; d++) if (N % d === 0) divs.push(d, N / d)
  divs.sort((x, y) => x - y)
  return divs.find((dv) => mul(dv, P, c) === null) ?? N
}

const Calc = ({ children }: { children: ReactNode }) => <pre className="sim-math">{children}</pre>

const LAST = 7

// Scatter of every point on the curve, with G, Q and R marked once they are known.
const CurvePlot = ({ points, p, marks }: { points: { x: number; y: number }[]; p: number; marks: { P: Pt; label: string; color: string }[] }) => {
  const S = 340
  const pad = 26
  const sc = (v: number) => pad + (v / (p - 1)) * (S - 2 * pad)
  const ty = (v: number) => S - sc(v)
  const ticks = [0, Math.round((p - 1) / 2), p - 1]
  return (
    <figure className="sim-chart">
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`จุดทั้งหมดบนเส้นโค้ง mod ${p}`} style={{ maxWidth: 420 }}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="sim-grid" x1={sc(t)} x2={sc(t)} y1={ty(0)} y2={ty(p - 1)} />
            <line className="sim-grid" x1={sc(0)} x2={sc(p - 1)} y1={ty(t)} y2={ty(t)} />
            <text className="sim-tick" x={sc(t)} y={S - 6} textAnchor="middle">{t}</text>
            <text className="sim-tick" x={8} y={ty(t) + 4}>{t}</text>
          </g>
        ))}
        {points.map((P) => (
          <circle key={`${P.x},${P.y}`} cx={sc(P.x)} cy={ty(P.y)} r={p > 50 ? 2.2 : 3.5} fill="var(--ink-3)" opacity={0.55} />
        ))}
        {marks.map(
          (m) =>
            m.P && (
              <g key={m.label}>
                <circle cx={sc(m.P.x)} cy={ty(m.P.y)} r={5.5} fill={m.color} />
                <text x={sc(m.P.x) + 8} y={ty(m.P.y) - 6} fontSize={12} fontWeight={600} fill={m.color}>{m.label}</text>
              </g>
            )
        )}
      </svg>
    </figure>
  )
}

export const EccCalculator = ({ attrs }: WidgetProps) => {
  const [aIn, setA] = useState(attrs.a ?? '2')
  const [bIn, setB] = useState(attrs.b ?? '2')
  const [pIn, setPIn] = useState(attrs.p ?? '17')
  const [gIn, setG] = useState(attrs.g ?? '5, 1')
  const [dIn, setD] = useState(attrs.d ?? '7')
  const [zIn, setZ] = useState(attrs.z ?? '12')
  const [kIn, setK] = useState(attrs.k ?? '3')
  const [z2In, setZ2] = useState(attrs.z2 ?? '4')
  const [shown, setShown] = useState(0)

  const load = (v: (typeof PRESETS)[number]) => {
    setA(String(v.a))
    setB(String(v.b))
    setPIn(String(v.p))
    setG(v.g)
    setD(String(v.d))
    setZ(v.z)
    setK(String(v.k))
    setZ2(v.z2)
    setShown(0)
  }

  // ----- step 1: the curve -----
  const a = parseNum(aIn)
  const b = parseNum(bIn)
  const p = parseNum(pIn)
  const disc = Number.isInteger(p) && p > 0 ? mod(4 * a * a * a + 27 * b * b, p) : NaN
  const curveProblem = !Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(p)
    ? 'a, b และ p ต้องเป็นจำนวนเต็มไม่ติดลบ'
    : p > MAX_P
      ? `p ใหญ่เกินไปสำหรับตัวคำนวณนี้ (ไม่เกิน ${fmt(MAX_P)})`
      : !isPrime(p) || p <= 3
        ? `p ต้องเป็นจำนวนเฉพาะที่มากกว่า 3 (${fmt(p)} ใช้ไม่ได้)`
        : disc === 0
          ? `4a³ + 27b² ≡ 0 (mod ${p}) เส้นโค้งมีจุดหักหรือจุดตัดตัวเอง (singular) ใช้ทำ crypto ไม่ได้`
          : null
  const c: Curve = { a: curveProblem ? 0 : a % p, b: curveProblem ? 0 : b % p, p: curveProblem ? 5 : p }

  const points: { x: number; y: number }[] = []
  if (!curveProblem) {
    const roots = new Map<number, number[]>()
    for (let y = 0; y < p; y++) {
      const s = (y * y) % p
      const list = roots.get(s)
      if (list) list.push(y)
      else roots.set(s, [y])
    }
    for (let x = 0; x < p; x++) for (const y of roots.get(mod(x * x * x + c.a * x + c.b, p)) ?? []) points.push({ x, y })
  }
  const N = points.length + 1

  // ----- step 2: G and its order n -----
  const G = parsePt(gIn)
  const gOn = !!G && G.x < p && G.y < p && onCurve(G, c)
  const n = !curveProblem && gOn ? orderOf(G as Pt, N, c) : 0
  const suggestions = (() => {
    if (curveProblem) return []
    const out: { P: { x: number; y: number }; n: number }[] = []
    for (const P of points) {
      if (out.length >= 5) break
      const o = orderOf(P, N, c)
      if (isPrime(o) && o >= 5 && P.x > 0 && P.y > 0) out.push({ P, n: o })
    }
    return out
  })()
  const gProblem = !G
    ? 'ใส่ G เป็นพิกัด x, y เช่น 5, 1'
    : !gOn
      ? `(${G.x}, ${G.y}) ไม่อยู่บนเส้นโค้ง: ${G.y}² mod ${p} ≠ ${G.x}³ + ${c.a}·${G.x} + ${c.b} mod ${p}`
      : !isPrime(n) || n < 5
        ? `ลำดับของ G คือ n = ${fmt(n)} ซึ่ง${n < 5 ? 'เล็กเกินไป' : 'ไม่ใช่จำนวนเฉพาะ'} ECDSA ต้องการ n ที่เป็นจำนวนเฉพาะ จึงจะหาร (หา inverse) mod n ได้เสมอ`
        : null

  // ----- steps 4–7 -----
  const d = parseNum(dIn)
  const dProblem = !Number.isInteger(d) || d < 1 || d >= n ? `private key d ต้องอยู่ระหว่าง 1 ถึง n − 1 = ${fmt(n - 1)}` : null
  const zRaw = zIn.replace(/[,\s]/g, '')
  const z = /^\d+$/.test(zRaw) && n > 0 ? Number(BigInt(zRaw) % BigInt(n)) : NaN
  const k = parseNum(kIn)
  const kInv = Number.isInteger(k) && n > 0 ? inv(k, n) : null
  const Gp = G as Pt
  const Q = !gProblem && !dProblem ? mul(d, Gp, c) : null
  const R = !gProblem && Number.isInteger(k) && k >= 1 && k < n ? mul(k, Gp, c) : null
  const r = R ? R.x % n : 0
  const s = kInv != null && R ? mod(kInv * mod(z + r * d, n), n) : 0
  const signProblem = Number.isNaN(z)
    ? 'z (hash ของข้อความ) ต้องเป็นจำนวนเต็มไม่ติดลบ'
    : !Number.isInteger(k) || k < 1 || k >= n
      ? `nonce k ต้องอยู่ระหว่าง 1 ถึง n − 1 = ${fmt(n - 1)}`
      : r === 0
        ? 'ได้ r = 0 ใช้ไม่ได้ ต้องสุ่ม k ใหม่'
        : s === 0
          ? 'ได้ s = 0 ใช้ไม่ได้ (หา s⁻¹ ไม่ได้ตอนตรวจ) ต้องสุ่ม k ใหม่'
          : null

  const stop = curveProblem ? 1 : gProblem ? 2 : dProblem ? 4 : signProblem ? 5 : LAST + 1
  const last = Math.min(LAST, stop)
  const visible = Math.min(shown, last)
  const done = visible >= last

  const ok = stop > LAST
  const keyTrace = stop > 4 ? mulTrace(d, Gp, c, 'G', 'd') : null
  const kTrace = ok ? mulTrace(k, Gp, c, 'G', 'k') : null
  const w = ok ? (inv(s, n) as number) : 0
  const u1 = mod(z * w, n)
  const u2 = mod(r * w, n)
  const u1G = ok ? mulTrace(u1 || n, Gp, c, 'G', 'u1') : null
  const u2Q = ok ? mulTrace(u2 || n, Q, c, 'Q', 'u2') : null
  const sumOp = ok ? addOp(u1 ? u1G!.R : null, u2 ? u2Q!.R : null, c) : null
  const X = sumOp?.R ?? null
  const valid = !!X && X.x % n === r

  // Step 7: a second message signed with the same k.
  const z2Raw = z2In.replace(/[,\s]/g, '')
  const z2 = /^\d+$/.test(z2Raw) && n > 0 ? Number(BigInt(z2Raw) % BigInt(n)) : NaN
  const z2Problem = Number.isNaN(z2) ? 'z₂ ต้องเป็นจำนวนเต็มไม่ติดลบ' : z2 === z ? 'z₂ ต้องต่างจาก z (mod n) ไม่อย่างนั้นก็คือข้อความเดิม' : null
  const s2 = ok && !z2Problem ? mod((kInv as number) * mod(z2 + r * d, n), n) : 0
  const dz = mod(z - z2, n)
  const ds = mod(s - s2, n)
  const dsInv = ds ? inv(ds, n) : null
  const kRec = dsInv != null ? mod(dz * dsInv, n) : 0
  const rInv = ok ? (inv(r, n) as number) : 0
  const dNum = mod(s * kRec - z, n)
  const dRec = mod(dNum * rInv, n)

  const invLine = (x: number, xi: number) => `${x}⁻¹ mod ${n} = ${xi}   (เพราะ ${x} × ${xi} = ${x * xi} = ${Math.floor((x * xi) / n)} × ${n} + 1)`
  const marks = [
    { P: visible >= 2 ? Gp : null, label: 'G', color: 'var(--accent)' },
    { P: visible >= 4 ? Q : null, label: 'Q', color: '#F26B1D' },
    { P: visible >= 5 && ok ? R : null, label: 'R', color: 'var(--good)' },
  ]

  return (
    <div className="sim">
      <div className="sim-head">
        <strong>เครื่องคิดเลข ECC และ ECDSA ทีละขั้น</strong>
        <span>
          เส้นโค้ง y² = x³ + ax + b (mod p) เลือกจุดตั้งต้น G, private key d, hash z และ nonce k แล้วกด &ldquo;ขั้นต่อไป&rdquo;
          ทุกตัวเลขคำนวณจริงในเบราว์เซอร์ แก้ค่าระหว่างทางได้ (curve ขนาดของเล่น เพื่อการเรียนรู้เท่านั้น)
        </span>
      </div>

      <div className="sim-controls">
        <div className="sim-row">
          <span className="sim-label">ตัวอย่าง</span>
          {PRESETS.map((v) => (
            <button
              key={v.label}
              type="button"
              className="chip"
              aria-pressed={aIn === String(v.a) && bIn === String(v.b) && pIn === String(v.p) && gIn === v.g && dIn === String(v.d) && zIn === v.z && kIn === String(v.k)}
              onClick={() => load(v)}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="sim-row">
          <span className="sim-label">เส้นโค้ง a</span>
          <input className="sim-input" style={{ width: '4.5rem' }} inputMode="numeric" aria-label="a" value={aIn} onChange={(e) => setA(e.target.value)} />
          <span className="sim-label">b</span>
          <input className="sim-input" style={{ width: '4.5rem' }} inputMode="numeric" aria-label="b" value={bIn} onChange={(e) => setB(e.target.value)} />
          <span className="sim-label">p</span>
          <input className="sim-input" style={{ width: '6rem' }} inputMode="numeric" aria-label="prime p" value={pIn} onChange={(e) => setPIn(e.target.value)} />
          <span className="sim-label">G</span>
          <input className="sim-input" style={{ width: '6.5rem' }} aria-label="จุดตั้งต้น G (x, y)" value={gIn} onChange={(e) => setG(e.target.value)} />
        </div>
        <div className="sim-row">
          <span className="sim-label">private key d</span>
          <input className="sim-input" style={{ width: '5.5rem' }} inputMode="numeric" aria-label="private key d" value={dIn} onChange={(e) => setD(e.target.value)} />
          <span className="sim-label">hash z</span>
          <input className="sim-input" style={{ width: '5.5rem' }} inputMode="numeric" aria-label="hash ของข้อความ z" value={zIn} onChange={(e) => setZ(e.target.value)} />
          <span className="sim-label">nonce k</span>
          <input className="sim-input" style={{ width: '5.5rem' }} inputMode="numeric" aria-label="nonce k" value={kIn} onChange={(e) => setK(e.target.value)} />
        </div>
      </div>

      {visible === 0 && (
        <p className="sim-note">
          กด &ldquo;ขั้นต่อไป&rdquo; เพื่อดูทีละขั้น หรือ &ldquo;ทำจนจบ&rdquo; เพื่อดูทั้งหมด ข้อสังเกต: พิกัดของจุดคิดแบบ mod p
          แต่ตัวเลขในลายเซ็น (d, k, r, s) คิดแบบ mod n ซึ่งคือลำดับของ G
        </p>
      )}

      {visible >= 1 && (
        <Step n={1} title="เส้นโค้งและจุดทั้งหมด" who="public">
          {curveProblem ? (
            <p className="sim-fail">{curveProblem}</p>
          ) : (
            <>
              <Calc>
                {`y² = x³ + ${c.a}x + ${c.b}   (mod ${p})\n`}
                {`4a³ + 27b² = ${fmt(4 * c.a ** 3 + 27 * c.b ** 2)} ≡ ${disc} (mod ${p}) ≠ 0  ✓ ไม่ singular\n`}
                {`มีจุดที่เป็นคำตอบ ${fmt(points.length)} จุด + จุดที่อนันต์ O = ${fmt(N)} จุด`}
              </Calc>
              <p>
                หาจุดโดยลองทุก x ตั้งแต่ 0 ถึง {fmt(p - 1)} แล้วดูว่า x³ + ax + b mod p เป็นกำลังสองของ y ตัวไหนบ้าง จุดมาเป็นคู่ (x, y) กับ (x, p − y)
                เพราะ y กับ −y ยกกำลังสองได้เท่ากัน
              </p>
              {p <= PLOT_MAX_P ? (
                <CurvePlot points={points} p={p} marks={marks} />
              ) : (
                <p className="sim-note">p ใหญ่เกิน {PLOT_MAX_P} จึงไม่วาดรูป</p>
              )}
            </>
          )}
        </Step>
      )}

      {visible >= 2 && (
        <Step n={2} title="จุดตั้งต้น G และลำดับ n" who="public">
          {gProblem ? (
            <>
              <p className="sim-fail">{gProblem}</p>
              {suggestions.length > 0 && (
                <div className="sim-row">
                  <span className="sim-label">ลองใช้</span>
                  {suggestions.map(({ P, n: o }) => (
                    <button key={`${P.x},${P.y}`} type="button" className="chip" onClick={() => setG(`${P.x}, ${P.y}`)}>
                      ({P.x}, {P.y}) n = {fmt(o)}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <Calc>
                {`G = ${pt(Gp)}   ตรวจ: ${Gp!.y}² mod ${p} = ${mod(Gp!.y * Gp!.y, p)},  ${Gp!.x}³ + ${c.a}·${Gp!.x} + ${c.b} mod ${p} = ${mod(Gp!.x ** 3 + c.a * Gp!.x + c.b, p)}  ✓\n\n`}
                {(() => {
                  const out: string[] = []
                  let P: Pt = null
                  const show = (i: number) => n <= LIST_MAX || i <= 10 || i > n - 3
                  for (let i = 1; i <= n; i++) {
                    P = add(P, Gp, c)
                    if (show(i)) out.push(`${String(i).padStart(String(n).length)}G = ${P ? pt(P) : 'O   ← กลับมาที่จุดที่อนันต์'}`)
                    else if (i === 11) out.push(`… (ข้ามไป ${fmt(n - 13)} บรรทัด)`)
                  }
                  return out.join('\n')
                })()}
              </Calc>
              <p className="sim-ok">
                บวก G ซ้ำ {fmt(n)} ครั้งได้ O ลำดับของ G คือ n = {fmt(n)} เป็นจำนวนเฉพาะ ✓
              </p>
              <p>
                {n === N ? `G วนผ่านครบทุกจุดบนเส้นโค้ง` : `G วนผ่าน ${fmt(n)} จาก ${fmt(N)} จุด`} จากนี้ไปตัวเลขในลายเซ็นทั้งหมดคิดแบบ mod {fmt(n)}
                {n !== p && ` (ไม่ใช่ mod ${fmt(p)} ที่ใช้กับพิกัด)`}
              </p>
            </>
          )}
        </Step>
      )}

      {visible >= 3 && (
        <Step n={3} title="บวกจุดทำยังไง: 2G และ 3G" who="สูตร">
          <p>
            กฎ &ldquo;ลากเส้นผ่านสองจุด หาจุดตัดที่สาม แล้วสะท้อน&rdquo; เขียนเป็นสูตรได้ โดยความชัน λ ใช้การหารแบบ mod p
            (คูณด้วย inverse) ถ้าบวกจุดเดียวกัน (คูณสอง) ใช้เส้นสัมผัสแทน
          </p>
          <Calc>
            {`2G = ${pt(Gp)} + ${pt(Gp)}   (คูณสอง ใช้เส้นสัมผัส)\n`}
            {opWorking(addOp(Gp, Gp, c), c).join('\n')}
            {`\n→ 2G = ${pt(add(Gp, Gp, c))}\n\n`}
            {(() => {
              const G2 = add(Gp, Gp, c)
              const op = addOp(G2, Gp, c)
              return `3G = 2G + G = ${pt(G2)} + ${pt(Gp)}\n${opWorking(op, c).join('\n')}\n→ 3G = ${pt(op.R)}`
            })()}
          </Calc>
          <p>ขั้นต่อจากนี้ใช้สูตรเดียวกันทุกครั้ง จึงแสดงแค่ผลกับค่า λ</p>
        </Step>
      )}

      {visible >= 4 && (
        <Step n={4} title="สร้าง key: Q = d × G" who="เจ้าของ key">
          {dProblem ? (
            <p className="sim-fail">{dProblem}</p>
          ) : (
            keyTrace && (
              <>
                <p>
                  ไม่ต้องบวก G ทีละครั้ง {fmt(d)} ครั้ง ใช้ double-and-add (แบบเดียวกับ square-and-multiply ของ RSA)
                  จำนวนขั้นเท่ากับจำนวนบิตของ d เท่านั้น
                </p>
                <Calc>{keyTrace.lines.join('\n')}</Calc>
                <Calc>
                  {`Private key  d = ${d}            เก็บไว้คนเดียว\n`}
                  {`Public key   Q = ${d}G = ${pt(Q)}   แจกให้ทุกคน`}
                </Calc>
              </>
            )
          )}
        </Step>
      )}

      {visible >= 5 && (
        <Step n={5} title="เซ็นข้อความ" who="เจ้าของ key ใช้ d">
          {signProblem ? (
            <p className="sim-fail">{signProblem}</p>
          ) : (
            kTrace && (
              <>
                <p>
                  ข้อความจริงถูก hash แล้วแปลงเป็นตัวเลข z = {fmt(z)}
                  {BigInt(zRaw) >= BigInt(n) ? ` (${zRaw} mod ${n})` : ''} เลือก nonce ลับ k = {fmt(k)} ใช้ครั้งเดียวทิ้ง แล้วคำนวณ R = k × G:
                </p>
                <Calc>{kTrace.lines.join('\n')}</Calc>
                <Calc>
                  {`R = ${k}G = ${pt(R)}\n`}
                  {`r = x ของ R mod n = ${R!.x} mod ${n} = ${r}\n\n`}
                  {`${invLine(k, kInv as number)}\n\n`}
                  {`s = k⁻¹ × (z + r × d)  mod n\n`}
                  {`  = ${kInv} × (${z} + ${r} × ${d}) mod ${n}\n`}
                  {`  = ${kInv} × ${mod(z + r * d, n)} mod ${n}      (${fmt(z + r * d)} mod ${n} = ${mod(z + r * d, n)})\n`}
                  {`  = ${fmt((kInv as number) * mod(z + r * d, n))} mod ${n} = ${s}`}
                </Calc>
                <p className="sim-ok">ลายเซ็นคือ (r, s) = ({r}, {s})</p>
              </>
            )
          )}
        </Step>
      )}

      {visible >= 6 && ok && u1G && u2Q && sumOp && (
        <Step n={6} title="ตรวจลายเซ็น" who="ใครก็ได้ ใช้ Q">
          <p>ผู้ตรวจรู้แค่ G, n, Q, z และ (r, s) ไม่รู้ d หรือ k</p>
          <Calc>
            {`${invLine(s, w).replace(/^/, 'w  = s⁻¹ = ')}\n`}
            {`u1 = z × w mod n = ${z} × ${w} mod ${n} = ${u1}\n`}
            {`u2 = r × w mod n = ${r} × ${w} mod ${n} = ${u2}\n\n`}
            {`X = u1 × G + u2 × Q = ${u1}G + ${u2}Q`}
          </Calc>
          <details>
            <summary>ดูวิธีคำนวณ {u1}G และ {u2}Q แบบ double-and-add</summary>
            <Calc>{`${u1 ? u1G.lines.join('\n') : 'u1 = 0 → 0G = O'}\n\n${u2 ? u2Q.lines.join('\n') : 'u2 = 0 → 0Q = O'}`}</Calc>
          </details>
          <Calc>
            {`${u1}G = ${pt(sumOp.P)}\n`}
            {`${u2}Q = ${pt(sumOp.Q)}\n`}
            {`X = ${pt(sumOp.P)} + ${pt(sumOp.Q)}\n`}
            {opWorking(sumOp, c).join('\n')}
            {`\n→ X = ${pt(X)}\n\n`}
            {`x ของ X mod n = ${X ? X.x % n : '—'}   ${valid ? `= r = ${r}  ✓` : `≠ r = ${r}  ✗`}`}
          </Calc>
          <p className={valid ? 'sim-ok' : 'sim-fail'}>{valid ? 'ลายเซ็นถูกต้อง' : 'ลายเซ็นไม่ถูกต้อง'}</p>
          <p>
            ทำไมได้ R เดิม: u1 + u2 × d = w(z + r × d) = k (mod n) เพราะ s = k⁻¹(z + r × d) ลองเทียบ: ({u1} + {u2} × {d}) mod {n} ={' '}
            {mod(u1 + u2 * d, n)} = k ✓ ผู้ตรวจจึงได้ X = kG = R โดยไม่ต้องรู้ทั้ง k และ d
          </p>
        </Step>
      )}

      {visible >= 7 && ok && (
        <Step n={7} title="แถม: ถ้าใช้ k ซ้ำ private key หลุดทันที" who="ผู้โจมตี">
          <div className="sim-row">
            <span className="sim-label">ข้อความที่ 2: hash z₂</span>
            <input className="sim-input" style={{ width: '5.5rem' }} inputMode="numeric" aria-label="hash ของข้อความที่สอง" value={z2In} onChange={(e) => setZ2(e.target.value)} />
            <span className="sim-label">เซ็นด้วย k = {k} ตัวเดิม</span>
          </div>
          {z2Problem ? (
            <p className="sim-fail">{z2Problem}</p>
          ) : (
            <>
              <Calc>
                {`ลายเซ็นที่ 1: (r, s₁) = (${r}, ${s})   z₁ = ${z}\n`}
                {`ลายเซ็นที่ 2: (r, s₂) = (${r}, ${s2})   z₂ = ${z2}   ← r เหมือนเดิม เพราะ R = kG เดิม\n\n`}
                {`k = (z₁ − z₂) / (s₁ − s₂)  mod n = (${z} − ${z2}) / (${s} − ${s2}) = ${dz} / ${ds}  mod ${n}\n`}
                {dsInv != null ? `  = ${dz} × ${dsInv} mod ${n} = ${kRec}        (${ds}⁻¹ mod ${n} = ${dsInv})\n\n` : ''}
                {`d = (s₁ × k − z₁) / r  mod n = (${s} × ${kRec} − ${z}) / ${r} = ${dNum} / ${r}  mod ${n}\n`}
                {`  = ${dNum} × ${rInv} mod ${n} = ${dRec}        (${r}⁻¹ mod ${n} = ${rInv})`}
              </Calc>
              <p className={dRec === d ? 'sim-fail' : ''}>
                {dRec === d ? `ได้ d = ${fmt(dRec)} ตรงกับ private key จริง โดยไม่ต้องแก้ ECDLP เลย` : `ได้ d = ${fmt(dRec)}`}
              </p>
              <p>นี่คือวิธีเดียวกับที่ fail0verflow ใช้หา private key ของ Sony PS3 ในปี 2010 ทางแก้คือสร้าง k แบบ deterministic ตาม RFC 6979</p>
            </>
          )}
        </Step>
      )}

      {done && ok && (
        <p className="sim-note">
          ผู้โจมตีที่ไม่มีลายเซ็นซ้ำ k เห็นแค่ G = {pt(Gp)} กับ Q = {pt(Q)} ต้องหา d ที่ทำให้ dG = Q (ECDLP) กับ curve นี้ลองบวก G
          ไปเรื่อยๆ ไม่เกิน {fmt(n)} ครั้งก็เจอ แต่ curve จริงอย่าง P-256 หรือ secp256k1 มี n ราว 2^256 ทำแบบนี้ไม่ได้
        </p>
      )}

      <div className="sim-actions">
        {!done && (
          <>
            <button type="button" className="sim-btn primary" onClick={() => setShown(visible + 1)}>ขั้นต่อไป →</button>
            <button type="button" className="sim-btn" onClick={() => setShown(LAST)}>ทำจนจบ</button>
          </>
        )}
        {visible > 0 && <button type="button" className="sim-btn" onClick={() => setShown(0)}>เริ่มใหม่</button>}
      </div>
    </div>
  )
}
