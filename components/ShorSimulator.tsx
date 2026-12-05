'use client'

import { useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import type { WidgetProps } from './ArticleWidgets'

// A step-by-step simulation of Shor's algorithm for small N. The "quantum" steps compute the state vector
// directly on a normal computer, which is only possible because the numbers are tiny.

export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

export const modPow = (base: number, exp: number, mod: number) => {
  let r = 1
  let b = base % mod
  let e = exp
  while (e > 0) {
    if (e & 1) r = (r * b) % mod
    b = (b * b) % mod
    e >>= 1
  }
  return r
}

// Continued-fraction convergents p/k of num/den.
const convergents = (num: number, den: number): [number, number][] => {
  const out: [number, number][] = []
  let [h0, h1, k0, k1] = [0, 1, 1, 0]
  let [n, d] = [num, den]
  while (d !== 0) {
    const q = Math.floor(n / d)
    ;[h0, h1] = [h1, q * h1 + h0]
    ;[k0, k1] = [k1, q * k1 + k0]
    out.push([h1, k1])
    ;[n, d] = [d, n - q * d]
  }
  return out
}

// Probability of measuring c after the QFT, given register 1 holds an equal superposition of xs.
const qftProbs = (Q: number, xs: number[]) => {
  const probs = new Array<number>(Q)
  for (let c = 0; c < Q; c++) {
    let re = 0
    let im = 0
    for (const x of xs) {
      const t = (2 * Math.PI * x * c) / Q
      re += Math.cos(t)
      im += Math.sin(t)
    }
    probs[c] = (re * re + im * im) / (Q * xs.length)
  }
  return probs
}

const sample = (probs: number[]) => {
  let u = Math.random()
  for (let i = 0; i < probs.length; i++) {
    u -= probs[i]
    if (u <= 0) return i
  }
  return probs.length - 1
}

const pct = (p: number) => `${(p * 100).toFixed(p >= 0.1 ? 1 : 2)}%`
export const fmt = (n: number) => n.toLocaleString('en-US')

const Bars = ({ values, xLabel, mark }: { values: number[]; xLabel: string; mark?: number }) => {
  const [hover, setHover] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const W = 560
  const H = 150
  const padL = 44
  const padB = 20
  const padT = 10
  const n = values.length
  const max = Math.max(...values) || 1
  const bw = (W - padL) / n
  const gap = bw >= 8 ? 2 : 0
  const y = (v: number) => padT + (H - padT - padB) * (1 - v / max)
  const ticks = n <= 16 ? values.map((_, i) => i) : [0, n / 4, n / 2, (3 * n) / 4, n - 1]

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = ((e.clientX - rect.left) / rect.width) * W
    const i = Math.floor((x - padL) / bw)
    setHover(i >= 0 && i < n ? i : null)
  }

  const shown = hover ?? mark
  return (
    <figure className="sim-chart">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`กราฟความน่าจะเป็นของ ${xLabel} แต่ละค่า`}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        <line className="sim-grid" x1={padL} x2={W} y1={y(max)} y2={y(max)} />
        <text className="sim-tick" x={padL - 6} y={y(max) + 4} textAnchor="end">{pct(max)}</text>
        <text className="sim-tick" x={padL - 6} y={y(0) + 4} textAnchor="end">0</text>
        {values.map((v, i) => {
          if (v < 1e-12) return null
          const h = Math.max(H - padB - y(v), 1)
          return (
            <rect
              key={i}
              className={`sim-bar${i === mark ? ' marked' : ''}${i === hover ? ' hover' : ''}`}
              x={padL + i * bw + gap / 2}
              y={H - padB - h}
              width={Math.max(bw - gap, 1)}
              height={h}
              rx={Math.min(3, (bw - gap) / 2)}
            />
          )
        })}
        {mark != null && n > 16 && (
          <line className="sim-mark" x1={padL + mark * bw + bw / 2} x2={padL + mark * bw + bw / 2} y1={padT} y2={H - padB} />
        )}
        <line className="sim-axis" x1={padL} x2={W} y1={H - padB} y2={H - padB} />
        {ticks.map((t) => (
          <text
            key={t}
            className="sim-tick"
            x={t === n - 1 && n > 16 ? W : padL + t * bw + bw / 2}
            y={H - 4}
            textAnchor={t === n - 1 && n > 16 ? 'end' : 'middle'}
          >
            {fmt(t)}
          </text>
        ))}
      </svg>
      <figcaption className="sim-readout">
        {shown != null
          ? `${xLabel} = ${fmt(shown)}: โอกาส ${pct(values[shown])}${shown === mark ? ' (ค่าที่วัดได้)' : ''}`
          : 'ชี้ที่แท่งกราฟเพื่อดูค่า'}
      </figcaption>
    </figure>
  )
}

// `who` replaces the default "who does this step" tag.
export const Step = ({ n, title, quantum, who, children }: { n: number; title: string; quantum?: boolean; who?: string; children: ReactNode }) => (
  <section className="sim-step">
    <h4>
      <span className="sim-num">{n}</span> {title}
      <span className={`sim-who${quantum ? ' q' : ''}`}>{who ?? (quantum ? 'quantum computer' : 'คอมพิวเตอร์ธรรมดา')}</span>
    </h4>
    {children}
  </section>
)

const LAST = 8

export const ShorSimulator = ({ attrs }: WidgetProps) => {
  const [N, setN] = useState(attrs.n === '21' ? 21 : 15)
  const [full, setFull] = useState(attrs.q === 'full')
  const [a, setA] = useState(N === 15 ? 7 : 2)
  const [stage, setStage] = useState(0)
  const [v, setV] = useState<number | null>(null)
  const [c, setC] = useState<number | null>(null)
  const [runs, setRuns] = useState(1)

  const Q = full ? 2 ** Math.ceil(Math.log2(N * N)) : 16
  const qubits = Math.log2(Q)
  const g = gcd(a, N)
  const fx = useMemo(() => Array.from({ length: Q }, (_, x) => modPow(a, x, N)), [a, N, Q])
  const xs = useMemo(() => (v == null ? [] : fx.flatMap((f, x) => (f === v ? [x] : []))), [fx, v])
  const probs = useMemo(() => (xs.length ? qftProbs(Q, xs) : []), [Q, xs])
  const convs = c == null ? [] : convergents(c, Q)
  const tried = [...new Set(convs.map(([, k]) => k).filter((k) => k >= 1 && k < N))]
  const r = tried.find((k) => modPow(a, k, N) === 1) ?? null
  const half = r != null && r % 2 === 0 ? modPow(a, r / 2, N) : null
  const p = half != null && half !== N - 1 ? gcd(half - 1, N) : null
  const q = half != null && half !== N - 1 ? gcd(half + 1, N) : null

  const reset = (next?: { N?: number; full?: boolean; a?: number }) => {
    const nN = next?.N ?? N
    setN(nN)
    if (next?.full !== undefined) setFull(next.full)
    setA(next?.a ?? (next?.N ? (nN === 15 ? 7 : 2) : a))
    setStage(0)
    setV(null)
    setC(null)
    setRuns(1)
  }

  // Each "next" moves one stage; the measurements draw at random from the simulated state.
  const blocked = (s: number) => (s === 1 && g !== 1) || (s === 7 && r == null) || s >= LAST
  const next = () => {
    if (blocked(stage)) return
    if (stage === 3) setV(fx[Math.floor(Math.random() * Q)])
    if (stage === 5) setC(sample(probs))
    setStage(stage + 1)
  }
  const runAll = () => {
    if (blocked(stage)) return
    let s = stage
    let vv = v
    let cc = c
    if (s === 1 && g !== 1) return
    while (s < LAST) {
      if (s === 1 && g !== 1) break
      if (s === 3) vv = fx[Math.floor(Math.random() * Q)]
      if (s === 5) {
        const set = fx.flatMap((f, x) => (f === vv ? [x] : []))
        cc = sample(qftProbs(Q, set))
      }
      if (s === 7) {
        const ks = convergents(cc as number, Q).map(([, k]) => k).filter((k) => k >= 1 && k < N)
        if (!ks.some((k) => modPow(a, k, N) === 1)) break
      }
      s++
    }
    setV(vv)
    setC(cc)
    setStage(s)
  }
  const rerunQuantum = () => {
    setV(null)
    setC(null)
    setStage(2)
    setRuns(runs + 1)
  }

  const peaks = probs.map((pr, i) => [i, pr] as const).filter(([, pr]) => pr > 0.01)
  const aChoices = Array.from({ length: N - 2 }, (_, i) => i + 2)
  const done = stage >= 1 && (g !== 1 || stage === LAST)

  return (
    <div className="sim">
      <div className="sim-head">
        <strong>ตัวจำลอง Shor&apos;s algorithm</strong>
        <span>
          ตัวจำลองนี้คำนวณ state ของ quantum computer บนคอมพิวเตอร์ธรรมดา ซึ่งทำได้เพราะเลขเล็กมาก กับ N ขนาดจริงของ RSA
          ต้องเก็บตัวเลขมากกว่าจำนวนอะตอมในจักรวาล จึงจำลองแบบนี้ไม่ได้
        </span>
      </div>

      <div className="sim-controls">
        <div className="sim-row">
          <span className="sim-label">N</span>
          {[15, 21].map((n) => (
            <button key={n} type="button" className="chip" aria-pressed={N === n} onClick={() => reset({ N: n })}>
              {n}
            </button>
          ))}
          <span className="sim-label">ขนาด register (Q)</span>
          <button type="button" className="chip" aria-pressed={!full} onClick={() => reset({ full: false })}>
            แบบย่อ Q = 16
          </button>
          <button type="button" className="chip" aria-pressed={full} onClick={() => reset({ full: true })}>
            แบบจริง Q ≥ N² ({fmt(2 ** Math.ceil(Math.log2(N * N)))})
          </button>
        </div>
        <div className="sim-row">
          <span className="sim-label">เลขสุ่ม a</span>
          {aChoices.map((x) => (
            <button key={x} type="button" className="chip" aria-pressed={a === x} onClick={() => reset({ a: x })}>
              {x}
            </button>
          ))}
          <button type="button" className="chip" onClick={() => reset({ a: aChoices[Math.floor(Math.random() * aChoices.length)] })}>
            สุ่มให้
          </button>
        </div>
      </div>

      {stage === 0 && (
        <p className="sim-note">
          จะแยก N = {N} โดยใช้ a = {a} กด &ldquo;ขั้นต่อไป&rdquo; เพื่อดูทีละขั้น หรือ &ldquo;ทำจนจบ&rdquo; เพื่อดูผลทั้งหมด
        </p>
      )}

      {stage >= 1 && (
        <Step n={1} title="เช็กว่าโชคดีหรือเปล่า">
          <pre className="sim-math">gcd({a}, {N}) = {g}</pre>
          {g !== 1 ? (
            <p className="sim-ok">
              โชคดี! {a} มีตัวประกอบร่วมกับ {N} อยู่แล้ว ได้ {N} = {g} × {N / g} ทันทีโดยไม่ต้องใช้ quantum
              (ลองเลือก a ตัวอื่นเพื่อดูส่วน quantum)
            </p>
          ) : (
            <p>{a} ไม่มีตัวประกอบร่วมกับ {N} ต้องไปหาคาบด้วยส่วน quantum</p>
          )}
        </Step>
      )}

      {stage >= 2 && (
        <Step n={2} title="สร้าง superposition" quantum>
          <p>
            register แรกมี {qubits} qubits จึงแทนค่า x ได้ {fmt(Q)} ค่า (0 ถึง {fmt(Q - 1)}) ตอนนี้ทุกค่ามีโอกาสเท่ากัน คือ 1/{fmt(Q)}
            {runs > 1 && ` (รอบที่ ${runs} ของส่วน quantum)`}
          </p>
          <Bars values={new Array(Q).fill(1 / Q)} xLabel="x" />
        </Step>
      )}

      {stage >= 3 && (
        <Step n={3} title={`คำนวณ f(x) = ${a}^x mod ${N}`} quantum>
          <p>
            quantum computer คำนวณ f(x) ของทุก x ในคราวเดียว แล้วเก็บผลไว้ใน register ที่สอง แต่ <strong>อ่านออกมาทั้งหมดไม่ได้</strong>{' '}
            ถ้าวัดตอนนี้จะได้แค่คู่เดียวแบบสุ่ม ตารางนี้แสดงให้เราดูได้เพราะเป็นการจำลอง
          </p>
          <div className="sim-table" role="table" aria-label="ค่า x และ f(x)">
            <div role="row">
              <span role="rowheader">x</span>
              {fx.slice(0, 16).map((_, x) => <span key={x} role="cell">{x}</span>)}
            </div>
            <div role="row">
              <span role="rowheader">f(x)</span>
              {fx.slice(0, 16).map((f, x) => <span key={x} role="cell">{f}</span>)}
            </div>
          </div>
        </Step>
      )}

      {stage >= 4 && v != null && (
        <Step n={4} title="วัด register ที่สอง" quantum>
          <p>
            วัดได้ f(x) = <strong>{v}</strong> register แรกจึงเหลือเฉพาะ x ที่ให้ค่า {v}: x ={' '}
            {xs.slice(0, 8).join(', ')}
            {xs.length > 8 && ', …'} ซึ่ง <strong>ห่างกันเท่าๆ กัน</strong> ระยะห่างนี้คือคาบที่เราตามหา แต่ถ้าวัดตอนนี้จะได้ x มาแค่ตัวเดียว
            จึงยังไม่รู้ระยะห่าง
          </p>
          <Bars values={fx.map((f) => (f === v ? 1 / xs.length : 0))} xLabel="x" />
        </Step>
      )}

      {stage >= 5 && probs.length > 0 && (
        <Step n={5} title="Quantum Fourier Transform (QFT)" quantum>
          <p>
            QFT แปลง &ldquo;รูปแบบที่ซ้ำเป็นจังหวะ&rdquo; ให้เป็น &ldquo;ยอดแหลมที่ห่างกันเท่าๆ กัน&rdquo; ค่าที่ไม่เข้าจังหวะหักล้างกันเอง
            ค่าที่มีโอกาสสูง: {peaks.slice(0, 8).map(([i, pr]) => `${fmt(i)} (${pct(pr)})`).join(', ')}
            {peaks.length > 8 && ', …'}
          </p>
          <Bars values={probs} xLabel="c" mark={stage >= 6 ? c ?? undefined : undefined} />
        </Step>
      )}

      {stage >= 6 && c != null && (
        <Step n={6} title="วัด register แรก" quantum>
          <p>
            วัดได้ c = <strong>{fmt(c)}</strong> จึงได้ c / Q = {fmt(c)} / {fmt(Q)} ≈ {(c / Q).toFixed(4)} ซึ่งควรใกล้เคียง k / r
            สำหรับ k สักตัว
          </p>
        </Step>
      )}

      {stage >= 7 && c != null && (
        <Step n={7} title="หาคาบจาก c / Q ด้วย continued fractions">
          <p>
            ประมาณ {fmt(c)} / {fmt(Q)} ด้วยเศษส่วนที่ง่ายขึ้นเรื่อยๆ: {convs.map(([pp, k]) => `${pp}/${k}`).join(', ')} แล้วลองตัวส่วนที่น้อยกว่า {N} เป็นคาบ (คาบต้องน้อยกว่า N เสมอ)
          </p>
          <pre className="sim-math">
            {tried.length
              ? tried.map((k) => `ลอง r = ${k}: ${a}^${k} mod ${N} = ${modPow(a, k, N)} ${modPow(a, k, N) === 1 ? '✓' : '✗'}`).join('\n')
              : 'ไม่มีตัวส่วนให้ลอง'}
          </pre>
          {r != null ? (
            <p className="sim-ok">ได้คาบ r = {r}</p>
          ) : (
            <>
              <p className="sim-fail">
                รอบนี้ไม่ได้คาบ {c === 0 ? 'เพราะวัดได้ c = 0 ซึ่งไม่ให้ข้อมูล' : 'เพราะ k กับ r อาจมีตัวประกอบร่วม (เช่น 2/4 ย่อเหลือ 1/2 จึงเห็นแค่ 2) หรือ c ไม่ได้ตกที่ยอดแหลม'}{' '}
                ต้องรันส่วน quantum ใหม่
              </p>
              <button type="button" className="sim-btn" onClick={rerunQuantum}>รันส่วน quantum ใหม่</button>
            </>
          )}
        </Step>
      )}

      {stage >= 8 && r != null && (
        <Step n={8} title="เอาคาบมาคำนวณตัวประกอบ">
          {r % 2 === 1 ? (
            <p className="sim-fail">คาบ r = {r} เป็นเลขคี่ แบ่งครึ่งไม่ได้ ต้องเลือก a ใหม่</p>
          ) : half === N - 1 ? (
            <p className="sim-fail">
              {a}^{r / 2} mod {N} = {half} ≡ −1 ตัวประกอบไม่กระจาย ต้องเลือก a ใหม่
            </p>
          ) : (
            <>
              <pre className="sim-math">
                {`${a}^${r / 2} mod ${N} = ${half}\n`}
                {`gcd(${half} − 1, ${N}) = gcd(${(half as number) - 1}, ${N}) = ${p}\n`}
                {`gcd(${half} + 1, ${N}) = gcd(${(half as number) + 1}, ${N}) = ${q}`}
              </pre>
              <p className="sim-ok">
                สำเร็จ! {N} = {p} × {q} (ใช้ส่วน quantum {runs} รอบ)
              </p>
            </>
          )}
        </Step>
      )}

      <div className="sim-actions">
        {!done && !blocked(stage) && (
          <>
            <button type="button" className="sim-btn primary" onClick={next}>ขั้นต่อไป →</button>
            <button type="button" className="sim-btn" onClick={runAll}>ทำจนจบ</button>
          </>
        )}
        {stage > 0 && <button type="button" className="sim-btn" onClick={() => reset()}>เริ่มใหม่</button>}
      </div>
    </div>
  )
}
