import type { Metadata } from 'next'
import { readYears, readYearStats } from '@/lib/stats'
import { StatsView } from '@/components/StatsView'

export const metadata: Metadata = { title: 'Stats' }

/** The latest year with articles; other years live at /stats/<year>. */
const StatsPage = () => {
  const latest = readYears()[0]
  const s = latest ? readYearStats(latest) : null
  if (!s) return <div className="card empty">No articles yet.</div>
  return <StatsView s={s} />
}

export default StatsPage
