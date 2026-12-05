'use client'

import { useState, type ReactNode } from 'react'
import type { WidgetProps } from './ArticleWidgets'
import { Step } from './ShorSimulator'

// Textbook RSA, step by step: pick p and q, derive n, φ(n), e and d, then encrypt, decrypt and sign one number.
// BigInt throughout so products never lose precision; the target is ES2017, hence BigInt(…) instead of 1n literals.

const ZERO = BigInt(0)
const ONE = BigInt(1)
const TWO = BigInt(2)

const MAX_PRIME = 10_000_000 // keeps the trial-division prime check instant
const E_CHOICES = [3, 5, 7, 17, 257, 65537]

const PRESETS = [
  { label: 'ตัวอย่างในบทความ', p: 61, q: 53, e: 17, m: '65' },
  { label: 'เล็กมาก', p: 5, q: 11, e: 3, m: '7' },
  { label: 'ใหญ่ขึ้น', p: 1009, q: 1013, e: 65537, m: '123456' },
]

// Values ≥ 1,000 get commas; exponents and numbers inside tuples or gcd(…) stay plain (see the article style).
const fmt = (n: bigint) => n.toLocaleString('en-US').replace('-', '−')
const bmod = (a: bigint, m: bigint) => ((a % m) + m) % m
const bgcd = (a: bigint, b: bigint): bigint => (b === ZERO ? a : bgcd(b, a % b))

// Smallest factor > 1 (n itself when prime). Only called on n ≤ MAX_PRIME.
const smallestFactor = (n: number) => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d
  return n
}

const parseInt10 = (s: string) => {
  const t = s.replace(/[,\s]/g, '')
  return /^\d+$/.test(t) ? Number(t) : NaN
}

// m may be typed as a number or as one character (its code point, e.g. A = 65).
const parseMessage = (s: string): { m: bigint; char?: string } | null => {
  const t = s.trim()
  if (/^[\d,]+$/.test(t)) return { m: BigInt(t.replace(/,/g, '')) }
  const chars = Array.from(t)
  if (chars.length === 1) return { m: BigInt(chars[0].codePointAt(0) as number), char: chars[0] }
  return null
}

const charOf = (m: bigint) => (m >= BigInt(33) && m <= BigInt(126) ? String.fromCharCode(Number(m)) : null)

type EuclidRow = { a: bigint; b: bigint; q: bigint; r: bigint; t0: bigint; t1: bigint; t: bigint }

// Extended Euclid on (φ, e), tracking t so that every remainder r ≡ t × e (mod φ).
const extendedEuclid = (phi: bigint, e: bigint) => {
  const rows: EuclidRow[] = []
  let [a, b] = [phi, e]
  let [t0, t1] = [ZERO, ONE]
  while (b !== ZERO) {
    const q = a / b
    const r = a - q * b
    const t = t0 - q * t1
    rows.push({ a, b, q, r, t0, t1, t })
    ;[a, b] = [b, r]
    ;[t0, t1] = [t1, t]
  }
  return { rows, gcd: a, t: t0 }
}

// Square-and-multiply for base^exp mod n, written out as the article does it by hand.
const powTrace = (base: bigint, exp: bigint, n: bigint, name: string) => {
  const b = base.toString()
  const lines: string[] = []
  const bits: bigint[] = []
  for (let k = ZERO, x = exp; x > ZERO; k++, x >>= ONE) if (x & ONE) bits.push(ONE << k)

  lines.push(`${name} = ${exp} = ${exp.toString(2)} (ฐานสอง) = ${bits.slice().reverse().join(' + ')}`)
  lines.push('')
  const squares: bigint[] = []
  const lhsWidth = `${b}^${ONE << BigInt(exp.toString(2).length - 1)}`.length
  let v = bmod(base, n)
  let prev = ZERO
  for (let k = ZERO, pw = ONE; pw <= exp; k++, pw *= TWO) {
    if (k > ZERO) v = (prev * prev) % n
    squares.push(v)
    const lhs = `${`${b}^${pw}`.padEnd(lhsWidth)} mod ${fmt(n)}`
    const how = k === ZERO ? '' : `${fmt(prev)}² mod ${fmt(n)} = `
    lines.push(`${lhs} = ${how}${fmt(v)}${exp & pw ? '   ← ใช้' : ''}`)
    prev = v
  }

  const used = bits.map((pw) => ({ pw, v: squares[pw.toString(2).length - 1] }))
  let result = used[0]?.v ?? ONE % n
  lines.push('')
  if (used.length === 1) {
    lines.push(`${b}^${exp} = ${b}^${used[0].pw} = ${fmt(result)}`)
  } else {
    lines.push(`${b}^${exp} = ${used.slice().reverse().map((u) => `${b}^${u.pw}`).join(' × ')}  คูณทีละตัวแล้ว mod ${fmt(n)}:`)
    for (const u of used.slice(1)) {
      const next = (result * u.v) % n
      lines.push(`  ${fmt(result)} × ${fmt(u.v)} mod ${fmt(n)} = ${fmt(next)}`)
      result = next
    }
  }
  return { lines, result }
}

const Calc = ({ children }: { children: ReactNode }) => <pre className="sim-math">{children}</pre>

const LAST = 8

export const RsaCalculator = ({ attrs }: WidgetProps) => {
  const [pIn, setP] = useState(attrs.p ?? '61')
  const [qIn, setQ] = useState(attrs.q ?? '53')
  const [eIn, setE] = useState(attrs.e ?? '17')
  const [mIn, setM] = useState(attrs.m ?? '65')
  const [shown, setShown] = useState(0)

  const load = (v: { p: number; q: number; e: number; m: string }) => {
    setP(String(v.p))
    setQ(String(v.q))
    setE(String(v.e))
    setM(v.m)
    setShown(0)
  }
  const randomPrimes = () => {
    const pick = () => {
      for (;;) {
        const x = 100 + Math.floor(Math.random() * 900)
        if (smallestFactor(x) === x) return x
      }
    }
    const p = pick()
    let q = pick()
    while (q === p) q = pick()
    const phi = BigInt((p - 1) * (q - 1))
    const e = [65537, 17, 3, 5, 7, 257].find((x) => BigInt(x) < phi && bgcd(BigInt(x), phi) === ONE) ?? 3
    load({ p, q, e, m: String(Math.min(65, p * q - 1)) })
  }

  // ----- derive everything; `stop` is the first step whose input is invalid -----
  const pN = parseInt10(pIn)
  const qN = parseInt10(qIn)
  const primeProblem = (label: string, x: number): string | null => {
    if (!Number.isInteger(x)) return `${label} ต้องเป็นจำนวนเต็มบวก`
    if (x < 2) return `${label} ต้องมากกว่า 1`
    if (x > MAX_PRIME) return `${label} ใหญ่เกินไปสำหรับตัวคำนวณนี้ (ไม่เกิน ${MAX_PRIME.toLocaleString('en-US')})`
    const f = smallestFactor(x)
    if (f !== x) return `${label} = ${x.toLocaleString('en-US')} = ${f.toLocaleString('en-US')} × ${(x / f).toLocaleString('en-US')} ไม่ใช่จำนวนเฉพาะ`
    return null
  }
  const pProblem = primeProblem('p', pN)
  const qProblem = primeProblem('q', qN)
  const sameProblem = !pProblem && !qProblem && pN === qN ? 'p กับ q ต้องเป็นคนละตัว ถ้าเท่ากัน n = p² ซึ่งถอดรากที่สองก็ได้ p ทันที' : null
  const step1ok = !pProblem && !qProblem && !sameProblem

  const p = BigInt(step1ok ? pN : 2)
  const q = BigInt(step1ok ? qN : 3)
  const n = p * q
  const phi = (p - ONE) * (q - ONE)

  const eN = parseInt10(eIn)
  const e = BigInt(Number.isInteger(eN) ? eN : 0)
  const eGcd = e > ZERO ? bgcd(e, phi) : ZERO
  const eProblem = !Number.isInteger(eN)
    ? 'e ต้องเป็นจำนวนเต็มบวก'
    : e <= ONE || e >= phi
      ? `e ต้องอยู่ระหว่าง 1 ถึง φ(n) = ${fmt(phi)} (ไม่รวมหัวท้าย)`
      : eGcd !== ONE
        ? `ห.ร.ม.(${e}, ${phi}) = ${fmt(eGcd)} ไม่ใช่ 1 จึงหา d ไม่ได้`
        : null
  const eSuggestions = E_CHOICES.filter((x) => BigInt(x) < phi && bgcd(BigInt(x), phi) === ONE)

  const euclid = extendedEuclid(phi, e > ZERO ? e : ONE)
  const d = bmod(euclid.t, phi)
  const edK = (e * d - ONE) / phi

  const msg = parseMessage(mIn)
  const mProblem = !msg ? 'ใส่ตัวเลข หรือตัวอักษร 1 ตัว' : msg.m >= n ? `m ต้องน้อยกว่า n = ${fmt(n)} (ถ้าใหญ่กว่า ผลที่ถอดได้จะเป็น m mod n ไม่ใช่ m)` : null
  const m = msg && !mProblem ? msg.m : ZERO

  const stop = !step1ok ? 1 : eProblem ? 4 : mProblem ? 6 : LAST + 1
  const last = Math.min(LAST, stop)
  const visible = Math.min(shown, last)
  const done = visible >= last

  const enc = stop > 6 ? powTrace(m, e, n, 'e') : null
  const c = enc?.result ?? ZERO
  const dec = stop > 6 ? powTrace(c, d, n, 'd') : null
  const sig = stop > 6 ? powTrace(m, d, n, 'd') : null
  const s = sig?.result ?? ZERO
  const ver = stop > 6 ? powTrace(s, e, n, 'e') : null

  const tPlain = (t: bigint) => (t < ZERO ? `(${fmt(t)})` : fmt(t))
  const pad = (x: string, w: number) => x.padStart(w)
  const w = fmt(phi).length

  return (
    <div className="sim">
      <div className="sim-head">
        <strong>เครื่องคิดเลข RSA ทีละขั้น</strong>
        <span>
          เลือก p, q, e และข้อความ m แล้วกด &ldquo;ขั้นต่อไป&rdquo; ทุกตัวเลขคำนวณจริงในเบราว์เซอร์ แก้ค่าระหว่างทางได้ ผลจะเปลี่ยนตามทันที
          (textbook RSA เพื่อการเรียนรู้เท่านั้น)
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
              aria-pressed={pIn === String(v.p) && qIn === String(v.q) && eIn === String(v.e) && mIn === v.m}
              onClick={() => load(v)}
            >
              {v.label}
            </button>
          ))}
          <button type="button" className="chip" onClick={randomPrimes}>สุ่ม p, q</button>
        </div>
        <div className="sim-row">
          <span className="sim-label">p</span>
          <input className="sim-input" inputMode="numeric" aria-label="prime p" value={pIn} onChange={(ev) => setP(ev.target.value)} />
          <span className="sim-label">q</span>
          <input className="sim-input" inputMode="numeric" aria-label="prime q" value={qIn} onChange={(ev) => setQ(ev.target.value)} />
        </div>
        <div className="sim-row">
          <span className="sim-label">e</span>
          <input className="sim-input" inputMode="numeric" aria-label="public exponent e" value={eIn} onChange={(ev) => setE(ev.target.value)} />
          <span className="sim-label">ข้อความ m</span>
          <input className="sim-input" aria-label="ข้อความ m (ตัวเลข หรือตัวอักษร 1 ตัว)" value={mIn} onChange={(ev) => setM(ev.target.value)} />
          {msg?.char && <span className="sim-label">(&lsquo;{msg.char}&rsquo; = {fmt(msg.m)})</span>}
        </div>
      </div>

      {visible === 0 && (
        <p className="sim-note">
          กด &ldquo;ขั้นต่อไป&rdquo; เพื่อดูทีละขั้น หรือ &ldquo;ทำจนจบ&rdquo; เพื่อดูทั้งหมด ข้อความ m ใส่เป็นตัวเลข หรือตัวอักษร 1 ตัวก็ได้
          (จะใช้รหัสของตัวอักษร เช่น A = 65)
        </p>
      )}

      {visible >= 1 && (
        <Step n={1} title="เลือก prime สองตัว p และ q" who="ลับ">
          <Calc>
            {`p = ${pIn.trim() || '?'}   ${pProblem ? '✗' : 'เป็นจำนวนเฉพาะ ✓'}\n`}
            {`q = ${qIn.trim() || '?'}   ${qProblem ? '✗' : 'เป็นจำนวนเฉพาะ ✓'}`}
          </Calc>
          {[pProblem, qProblem, sameProblem].filter(Boolean).map((x) => (
            <p key={x} className="sim-fail">{x}</p>
          ))}
          {step1ok && <p>ของจริง p และ q ยาวราว 1024 bit ต่อตัว (ประมาณ 309 หลัก) และต้องสุ่มมาอย่างดี</p>}
        </Step>
      )}

      {visible >= 2 && (
        <Step n={2} title="คำนวณ n = p × q" who="public">
          <Calc>{`n = ${fmt(p)} × ${fmt(q)} = ${fmt(n)}`}</Calc>
          <p>n อยู่ใน public key ใครก็เห็นได้ ความปลอดภัยทั้งหมดอยู่ที่ว่าแยก n กลับเป็น p × q ไม่ได้</p>
        </Step>
      )}

      {visible >= 3 && (
        <Step n={3} title="คำนวณ φ(n) = (p − 1) × (q − 1)" who="ลับ">
          <Calc>{`φ(n) = (${fmt(p)} − 1) × (${fmt(q)} − 1) = ${fmt(p - ONE)} × ${fmt(q - ONE)} = ${fmt(phi)}`}</Calc>
          <p>ต้องรู้ p กับ q ถึงจะคำนวณ φ(n) ได้ ใครรู้ φ(n) ก็หา d ได้ในขั้นที่ 5</p>
        </Step>
      )}

      {visible >= 4 && (
        <Step n={4} title="เลือก public exponent e" who="public">
          <Calc>
            {`e = ${eIn.trim() || '?'}\n`}
            {Number.isInteger(eN) && e > ONE && e < phi && `ห.ร.ม.(${e}, ${phi}) = ${fmt(eGcd)}   ${eGcd === ONE ? '✓ ไม่มีตัวประกอบร่วม' : '✗'}`}
          </Calc>
          {eProblem ? (
            <>
              <p className="sim-fail">{eProblem}</p>
              {eSuggestions.length > 0 && (
                <div className="sim-row">
                  <span className="sim-label">ลองใช้</span>
                  {eSuggestions.map((x) => (
                    <button key={x} type="button" className="chip" onClick={() => setE(String(x))}>
                      {x.toLocaleString('en-US')}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p>e ต้องอยู่ระหว่าง 1 ถึง φ(n) และ ห.ร.ม. กับ φ(n) ต้องเป็น 1 ไม่อย่างนั้นจะหา d ไม่ได้ ของจริงนิยมใช้ e = 65,537</p>
          )}
        </Step>
      )}

      {visible >= 5 && (
        <Step n={5} title="หา private exponent d ด้วย Extended Euclidean Algorithm" who="ลับ">
          <p>
            ต้องการ d ที่ทำให้ e × d mod φ(n) = 1 วิธีคือหาร φ(n) ด้วย e ต่อกันไปเรื่อยๆ จนเศษเป็น 1 ระหว่างทางเก็บค่า t ไว้ด้วย
            โดยให้ t ใหม่ = t สองแถวก่อน − ผลหาร × t แถวก่อน (เริ่มจาก t = 0 กับ 1) ค่า t แต่ละแถวมีสมบัติว่า
            เศษ ≡ t × {fmt(e)} (mod {fmt(phi)})
          </p>
          <Calc>
            {euclid.rows
              .slice(0, -1) // the last row (… = 1 × … + 0) only confirms the remainder before it was 1
              .map(
                (r) =>
                  `${pad(fmt(r.a), w)} = ${fmt(r.b)} × ${fmt(r.q)} + ${fmt(r.r)}`.padEnd(w * 2 + 16) +
                  `t = ${fmt(r.t0)} − ${fmt(r.q)} × ${tPlain(r.t1)} = ${fmt(r.t)}\n`
              )}
            {`\nเศษเป็น 1 แล้ว → 1 ≡ ${fmt(euclid.t)} × ${fmt(e)} (mod ${fmt(phi)})\n`}
            {euclid.t < ZERO ? `d = ${fmt(euclid.t)} + ${fmt(phi)} = ${fmt(d)}` : `d = ${fmt(d)}`}
          </Calc>
          <p className="sim-ok">
            ตรวจ: {fmt(e)} × {fmt(d)} = {fmt(e * d)} = {fmt(edK)} × {fmt(phi)} + 1 ✓
          </p>
          <Calc>
            {`Public key  (e, n) = (${e}, ${n})   แจกให้ทุกคน\n`}
            {`Private key (d, n) = (${d}, ${n})   เก็บไว้คนเดียว`}
          </Calc>
        </Step>
      )}

      {visible >= 6 && (
        <Step n={6} title="เข้ารหัส: c = m^e mod n" who="ผู้ส่ง ใช้ public key">
          {mProblem ? (
            <p className="sim-fail">{mProblem}</p>
          ) : (
            enc && (
              <>
                <p>
                  m = {fmt(m)}
                  {msg?.char ? ` (ตัวอักษร '${msg.char}')` : ''} ยกกำลัง {fmt(e)} ตรงๆ จะได้เลขใหญ่มาก จึงใช้ square-and-multiply:
                  ยกกำลังสองซ้ำๆ แล้ว mod ทุกครั้ง จากนั้นคูณเฉพาะตัวที่ตรงกับบิต 1 ของ e
                </p>
                <Calc>{enc.lines.join('\n')}</Calc>
                <p className="sim-ok">ได้ ciphertext c = {fmt(c)}</p>
              </>
            )
          )}
        </Step>
      )}

      {visible >= 7 && dec && (
        <Step n={7} title="ถอดรหัส: m = c^d mod n" who="ผู้รับ ใช้ private key">
          <Calc>{dec.lines.join('\n')}</Calc>
          <p className={dec.result === m ? 'sim-ok' : 'sim-fail'}>
            ได้ {fmt(dec.result)}
            {charOf(dec.result) ? ` ('${charOf(dec.result)}')` : ''} {dec.result === m ? '= ข้อความเดิม ✓' : '≠ ข้อความเดิม'}
          </p>
        </Step>
      )}

      {visible >= 8 && sig && ver && (
        <Step n={8} title="แถม: ลายเซ็นดิจิทัล (กลับด้านกัน)" who="เซ็นด้วย private key">
          <p>เจ้าของ key เซ็นด้วย d แล้วใครก็ตรวจได้ด้วย e ใน public key</p>
          <Calc>
            {`เซ็น:  s = m^d mod n = ${m}^${d} mod ${fmt(n)} = ${fmt(s)}\n`}
            {`ตรวจ:  s^e mod n = ${s}^${e} mod ${fmt(n)} = ${fmt(ver.result)}  ${ver.result === m ? '✓ ตรงกับข้อความ' : '✗'}`}
          </Calc>
          <details>
            <summary>ดูวิธีคำนวณแบบ square-and-multiply</summary>
            <Calc>{`เซ็น (${m}^${d} mod ${fmt(n)}):\n${sig.lines.join('\n')}\n\nตรวจ (${s}^${e} mod ${fmt(n)}):\n${ver.lines.join('\n')}`}</Calc>
          </details>
        </Step>
      )}

      {done && stop > LAST && (
        <p className="sim-note">
          ผู้โจมตีเห็นแค่ e = {fmt(e)}, n = {fmt(n)} และ c = {fmt(c)} ถ้าแยก {fmt(n)} = {fmt(p)} × {fmt(q)} ได้ ก็ทำขั้นที่ 3 ถึง 5 ตามได้ทันทีและได้ d
          กับตัวเลขขนาดนี้คอมพิวเตอร์ทำได้ในพริบตา แต่กับ n ของ RSA-2048 ที่ยาว 617 หลัก ยังไม่มีใครทำได้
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
