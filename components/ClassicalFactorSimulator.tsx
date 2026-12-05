'use client'

import { useMemo, useState, type ReactNode } from 'react'
import type { WidgetProps } from './ArticleWidgets'
import { Step, fmt, gcd, modPow } from './ShorSimulator'

// Factoring on a normal computer, step by step: trial division, or Shor's period-finding idea done by
// counting one x at a time. Shows how many steps each takes, which is what the quantum part avoids.

type Method = 'trial' | 'period'

const PRESETS = [15, 21, 3233, 10403]
const MAX_N = 1_000_000
const HEAD = 12 // rows shown before eliding the middle of a long trace
const TAIL = 3

const defaultA = (N: number) => (N === 3233 ? 3 : N === 15 ? 7 : 2)

// Shows every revealed row while short; once long, the first HEAD and last TAIL with a gap note between.
const Rows = ({ count, render }: { count: number; render: (i: number) => ReactNode }) => {
  const idx = count <= HEAD + TAIL ? [...Array(count).keys()] : [...Array(HEAD).keys(), -1, ...[...Array(TAIL).keys()].map((k) => count - TAIL + k)]
  return (
    <pre className="sim-math">
      {idx.map((i, j) => (
        <span key={j}>
          {i === -1 ? `… (ข้ามไป ${fmt(count - HEAD - TAIL)} บรรทัด)` : render(i)}
          {'\n'}
        </span>
      ))}
    </pre>
  )
}

export const ClassicalFactorSimulator = ({ attrs }: WidgetProps) => {
  const [N, setN] = useState(Number(attrs.n) || 15)
  const [method, setMethod] = useState<Method>(attrs.method === 'period' ? 'period' : 'trial')
  const [a, setA] = useState(defaultA(Number(attrs.n) || 15))
  const [shown, setShown] = useState(0)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')

  // Trial division: try 2, 3, 4, … up to √N.
  const limit = Math.floor(Math.sqrt(N))
  const tries = useMemo(() => {
    const out: number[] = []
    for (let d = 2; d <= limit; d++) {
      out.push(d)
      if (N % d === 0) break
    }
    return out
  }, [N, limit])
  const divisor = tries.length && N % tries[tries.length - 1] === 0 ? tries[tries.length - 1] : null

  // Period finding by counting: a^1, a^2, … mod N until it returns to 1.
  const g = gcd(a, N)
  const powers = useMemo(() => {
    if (method !== 'period' || g !== 1) return []
    const out: number[] = []
    let v = 1
    for (let x = 1; x <= N; x++) {
      v = (v * a) % N
      out.push(v)
      if (v === 1) break
    }
    return out
  }, [method, g, a, N])
  const r = powers.length
  const half = r % 2 === 0 && r > 0 ? modPow(a, r / 2, N) : null
  const p = half != null ? gcd(half - 1, N) : null
  const q = half != null ? gcd(half + 1, N) : null
  const nontrivial = p != null && q != null && p !== 1 && p !== N && q !== 1 && q !== N

  // Units revealed one per "next": trial = each try + result; period = gcd + each power + result.
  const total = method === 'trial' ? tries.length + 1 : g !== 1 ? 1 : 1 + r + 1
  const done = shown >= total

  const reset = (next?: { N?: number; method?: Method; a?: number }) => {
    if (next?.N !== undefined) setN(next.N)
    if (next?.method) setMethod(next.method)
    setA(next?.a ?? (next?.N !== undefined ? defaultA(next.N) : a))
    setShown(0)
    setError('')
  }
  const setCustom = () => {
    const n = Number(draft.replace(/,/g, ''))
    if (!Number.isInteger(n) || n < 4 || n > MAX_N) {
      setError(`ใส่จำนวนเต็มตั้งแต่ 4 ถึง ${fmt(MAX_N)}`)
      return
    }
    reset({ N: n })
  }
  const setCustomA = (v: string) => {
    const n = Number(v)
    if (Number.isInteger(n) && n >= 2 && n < N) reset({ a: n })
  }

  const trialRows = Math.min(shown, tries.length)
  const periodRows = Math.max(0, Math.min(shown - 1, r))
  const smallN = N <= 40

  return (
    <div className="sim">
      <div className="sim-head">
        <strong>ตัวจำลองแยกตัวประกอบด้วยคอมพิวเตอร์ธรรมดา</strong>
        <span>ไม่มี quantum เลย ทุกขั้นคือการคำนวณธรรมดา ดูว่าแต่ละวิธีต้องใช้กี่ขั้น แล้วลองเพิ่มขนาด N</span>
      </div>

      <div className="sim-controls">
        <div className="sim-row">
          <span className="sim-label">วิธี</span>
          <button type="button" className="chip" aria-pressed={method === 'trial'} onClick={() => reset({ method: 'trial' })}>
            ลองหารทีละตัว
          </button>
          <button type="button" className="chip" aria-pressed={method === 'period'} onClick={() => reset({ method: 'period' })}>
            หาคาบแบบนับทีละค่า (ไอเดียของ Shor)
          </button>
        </div>
        <div className="sim-row">
          <span className="sim-label">N</span>
          {PRESETS.map((n) => (
            <button key={n} type="button" className="chip" aria-pressed={N === n} onClick={() => reset({ N: n })}>
              {fmt(n)}
            </button>
          ))}
          <input
            className="sim-input"
            inputMode="numeric"
            placeholder="ใส่ N เอง"
            aria-label="ใส่ N เอง"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setCustom()}
          />
          <button type="button" className="chip" onClick={setCustom}>ใช้ N นี้</button>
          {error && <span className="sim-fail">{error}</span>}
        </div>
        {method === 'period' && (
          <div className="sim-row">
            <span className="sim-label">เลขสุ่ม a</span>
            {smallN ? (
              Array.from({ length: N - 2 }, (_, i) => i + 2).map((x) => (
                <button key={x} type="button" className="chip" aria-pressed={a === x} onClick={() => reset({ a: x })}>
                  {x}
                </button>
              ))
            ) : (
              <input
                key={`${N}-${a}`}
                className="sim-input"
                inputMode="numeric"
                aria-label="เลขสุ่ม a"
                defaultValue={a}
                onBlur={(e) => setCustomA(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && setCustomA(e.currentTarget.value)}
              />
            )}
            <button type="button" className="chip" onClick={() => reset({ a: 2 + Math.floor(Math.random() * (N - 2)) })}>
              สุ่มให้
            </button>
          </div>
        )}
      </div>

      {shown === 0 && (
        <p className="sim-note">
          จะแยก N = {fmt(N)}
          {method === 'trial' ? ' ด้วยการลองหาร' : ` ด้วยการหาคาบของ ${a}^x mod ${fmt(N)}`} กด &ldquo;ขั้นต่อไป&rdquo; เพื่อดูทีละขั้น
          หรือ &ldquo;ทำจนจบ&rdquo; เพื่อดูผลทั้งหมด
        </p>
      )}

      {method === 'trial' && shown >= 1 && (
        <Step n={1} title={`ลองหาร ${fmt(N)} ด้วย 2, 3, 4, … ไปเรื่อยๆ`}>
          <p>ลองแค่ถึง √{fmt(N)} ≈ {fmt(limit)} ก็พอ เพราะถ้า N = p × q ตัวที่เล็กกว่าจะไม่เกิน √N</p>
          <Rows
            count={trialRows}
            render={(i) => {
              const d = tries[i]
              return `${fmt(N)} ÷ ${fmt(d)} = ${fmt(Math.floor(N / d))} เศษ ${fmt(N % d)} ${N % d === 0 ? '✓' : '✗'}`
            }}
          />
        </Step>
      )}

      {method === 'trial' && done && (
        <Step n={2} title="ผลลัพธ์">
          {divisor ? (
            <p className="sim-ok">
              เจอแล้ว! {fmt(N)} = {fmt(divisor)} × {fmt(N / divisor)} หลังลองหาร {fmt(tries.length)} ครั้ง
            </p>
          ) : (
            <p>ลองหาร {fmt(tries.length)} ครั้งจนถึง √N แล้วไม่มีตัวไหนลงตัว แปลว่า {fmt(N)} เป็นจำนวนเฉพาะ</p>
          )}
        </Step>
      )}

      {method === 'period' && shown >= 1 && (
        <Step n={1} title="เช็กว่าโชคดีหรือเปล่า">
          <pre className="sim-math">gcd({fmt(a)}, {fmt(N)}) = {fmt(g)}</pre>
          {g !== 1 ? (
            <p className="sim-ok">
              โชคดี! {fmt(a)} มีตัวประกอบร่วมกับ {fmt(N)} อยู่แล้ว ได้ {fmt(N)} = {fmt(g)} × {fmt(N / g)}
            </p>
          ) : (
            <p>ไม่มีตัวประกอบร่วม ต้องไปหาคาบ</p>
          )}
        </Step>
      )}

      {method === 'period' && g === 1 && shown >= 2 && (
        <Step n={2} title={`หาคาบโดยคำนวณ ${fmt(a)}^x mod ${fmt(N)} ทีละ x`}>
          <p>
            คอมพิวเตอร์ธรรมดาไม่มี QFT จึงต้องคำนวณทีละค่า (เอาค่าก่อนหน้าคูณ {fmt(a)} แล้ว mod {fmt(N)}) จนกว่าจะวนกลับมาเป็น 1
            ขั้นนี้คือขั้นที่ quantum computer ทำแทนได้
          </p>
          <Rows count={periodRows} render={(i) => `${fmt(a)}^${i + 1} mod ${fmt(N)} = ${fmt(powers[i])}${powers[i] === 1 ? '   ← กลับมาเป็น 1' : ''}`} />
          {periodRows === r && <p className="sim-ok">ได้คาบ r = {fmt(r)} หลังคำนวณ {fmt(r)} ครั้ง</p>}
        </Step>
      )}

      {method === 'period' && g === 1 && done && (
        <Step n={3} title="เอาคาบมาคำนวณตัวประกอบ">
          {r % 2 === 1 ? (
            <p className="sim-fail">คาบ r = {fmt(r)} เป็นเลขคี่ แบ่งครึ่งไม่ได้ ต้องเลือก a ใหม่</p>
          ) : !nontrivial ? (
            <>
              <pre className="sim-math">
                {`${fmt(a)}^${fmt(r / 2)} mod ${fmt(N)} = ${fmt(half as number)}\n`}
                {`gcd(${fmt(half as number)} − 1, ${fmt(N)}) = ${fmt(p as number)}\n`}
                {`gcd(${fmt(half as number)} + 1, ${fmt(N)}) = ${fmt(q as number)}`}
              </pre>
              <p className="sim-fail">
                {half === N - 1 ? `ได้ ${fmt(half as number)} ≡ −1 ตัวประกอบไม่กระจาย` : 'ไม่ได้ตัวประกอบใหม่'} ต้องเลือก a ใหม่
                {p === 1 && q === N && half !== N - 1 && ` (ถ้า ${fmt(N)} เป็นจำนวนเฉพาะ จะไม่มีวันสำเร็จ)`}
              </p>
            </>
          ) : (
            <>
              <pre className="sim-math">
                {`${fmt(a)}^${fmt(r / 2)} mod ${fmt(N)} = ${fmt(half as number)}\n`}
                {`gcd(${fmt(half as number)} − 1, ${fmt(N)}) = ${fmt(p as number)}\n`}
                {`gcd(${fmt(half as number)} + 1, ${fmt(N)}) = ${fmt(q as number)}`}
              </pre>
              <p className="sim-ok">
                สำเร็จ! {fmt(N)} = {fmt(p as number)} × {fmt(q as number)} หลังคำนวณหาคาบ {fmt(r)} ครั้ง
              </p>
            </>
          )}
        </Step>
      )}

      {done && (
        <p className="sim-note">
          {method === 'trial'
            ? `จำนวนครั้งที่ต้องลองโตตาม √N: N ยาว 4 หลักลองไม่เกินราว 100 ครั้ง แต่ N ของ RSA-2048 ยาว 617 หลัก ต้องลองราว 2^1024 ครั้ง ทำไม่ได้แม้ใช้คอมพิวเตอร์ทั้งโลก`
            : `จำนวนครั้งเท่ากับคาบ r ซึ่งใหญ่ได้เกือบเท่า N ลองเทียบ N = 15 กับ 10,403 ดู กับ RSA-2048 คาบอาจเป็นตัวเลขยาวหลายร้อยหลัก ซึ่งแย่กว่าการลองหารเสียอีก นี่คือเหตุผลที่ไอเดียของ Shor ต้องใช้ quantum computer มาหาคาบ`}
        </p>
      )}

      <div className="sim-actions">
        {!done && (
          <>
            <button type="button" className="sim-btn primary" onClick={() => setShown(shown + 1)}>ขั้นต่อไป →</button>
            <button type="button" className="sim-btn" onClick={() => setShown(total)}>ทำจนจบ</button>
          </>
        )}
        {shown > 0 && <button type="button" className="sim-btn" onClick={() => reset()}>เริ่มใหม่</button>}
      </div>
    </div>
  )
}
