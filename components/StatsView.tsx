import Link from 'next/link'
import { MONTHS_SHORT, type YearStats } from '@/lib/stats'

/** How many tags the heatmap shows; the ranked list above covers the rest. */
const HEATMAP_ROWS = 20
const TOP_TAGS = 10

/** 0 = empty, 1..4 = sequential steps of the brand orange, relative to the busiest cell. */
const level = (count: number, max: number) => (count === 0 || max === 0 ? 0 : Math.min(4, Math.ceil((count / max) * 4)))

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const feedLink = (params: Record<string, string>) => `/?${new URLSearchParams(params).toString()}`

export const StatsView = ({ s }: { s: YearStats }) => {
  const topTags = s.tags.slice(0, TOP_TAGS)
  const heatTags = s.tags.slice(0, HEATMAP_ROWS)
  const maxTag = topTags[0]?.count ?? 0
  const newTags = s.tags.filter((t) => t.isNew).length

  return (
    <div className="stats">
      <div className="dateline">
        <h1>Stats · {s.year}</h1>
        <p>{plural(s.allTime.articles, 'article')} since {s.allTime.firstYear}</p>
      </div>

      {s.years.length > 1 && (
        <nav className="chips stats-years" aria-label="Year">
          {s.years.map((y) => (
            <Link key={y} href={`/stats/${y}`} className="chip" aria-current={y === s.year ? 'page' : undefined}>
              {y}
            </Link>
          ))}
        </nav>
      )}

      <h2 className="section-label">Overview</h2>
      <div className="stat-tiles">
        <div className="card stat-tile">
          <span>Articles</span>
          <strong>{s.articles}</strong>
          <small>published in {s.year}</small>
        </div>
        <div className="card stat-tile">
          <span>Reading time</span>
          <strong>{s.minutes}<em> min</em></strong>
          <small>across all articles</small>
        </div>
        <div className="card stat-tile">
          <span>Tags</span>
          <strong>{s.tags.length}</strong>
          <small>{s.years.length > 1 ? `${newTags} new this year` : 'distinct tags used'}</small>
        </div>
        <div className="card stat-tile">
          <span>Busiest month</span>
          <strong>{s.busiest ? MONTHS_SHORT[s.busiest.month] : '–'}</strong>
          <small>{s.busiest ? plural(s.busiest.count, 'article') : 'no articles'}</small>
        </div>
      </div>

      <div className="stats-pair">
        <div>
          <h3 className="side-title">By status</h3>
          <ul className="stat-list">
            {s.status.map((x) => (
              <li key={x.maturity}>
                <span className="tag status" data-m={x.maturity}>{x.label}</span>
                <span className="num">{x.count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="side-title">By topic</h3>
          <ul className="stat-list">
            {s.topics.map((t) => (
              <li key={t.slug}>
                <Link href={`/topic/${t.slug}`}>{t.name}</Link>
                <span className="num">{t.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h2 className="section-label">Top tags in {s.year}</h2>
      {topTags.length === 0 ? (
        <div className="card empty">No tagged articles this year.</div>
      ) : (
        <ol className="tag-bars">
          {topTags.map((t) => (
            <li key={t.tag}>
              <Link href={feedLink({ tag: t.tag, year: s.year })} title={`${t.tag}: ${plural(t.count, 'article')} in ${s.year}`}>
                <span className="tag-bars-name">
                  {t.tag}
                  {t.isNew && s.years.length > 1 && <em className="new">new</em>}
                </span>
                <span className="tag-bars-track">
                  <i style={{ width: `${(t.count / maxTag) * 100}%` }} />
                </span>
                <span className="num">{t.count}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}

      <h2 className="section-label">Tags month by month</h2>
      {heatTags.length > 0 && (
        <>
          <div className="heat-scroll">
            <table className="heat">
              <caption className="sr-only">Articles per tag per month in {s.year}</caption>
              <thead>
                <tr>
                  <th scope="col"><span className="sr-only">Tag</span></th>
                  {MONTHS_SHORT.map((m) => <th key={m} scope="col">{m}</th>)}
                  <th scope="col">Total</th>
                </tr>
              </thead>
              <tbody>
                {heatTags.map((t) => (
                  <tr key={t.tag}>
                    <th scope="row">
                      <Link href={feedLink({ tag: t.tag, year: s.year })}>{t.tag}</Link>
                    </th>
                    {t.months.map((n, i) => {
                      const label = `${t.tag} · ${MONTHS_SHORT[i]} ${s.year}: ${plural(n, 'article')}`
                      return (
                        <td key={i} data-l={level(n, s.maxCell)}>
                          {n > 0 ? (
                            <Link
                              href={feedLink({ tag: t.tag, year: s.year, month: String(i + 1).padStart(2, '0') })}
                              title={label}
                              aria-label={label}
                            >
                              {n}
                            </Link>
                          ) : (
                            <span title={label} aria-label={label} />
                          )}
                        </td>
                      )
                    })}
                    <td className="heat-total num">{t.count}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">All articles</th>
                  {s.months.map((n, i) => <td key={i} className="heat-total num">{n || ''}</td>)}
                  <td className="heat-total num">{s.articles}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="heat-legend" aria-hidden>
            <span>Fewer</span>
            {[1, 2, 3, 4].map((l) => <i key={l} data-l={l} />)}
            <span>More articles</span>
            {s.tags.length > HEATMAP_ROWS && <span className="heat-note">Top {HEATMAP_ROWS} of {s.tags.length} tags</span>}
          </div>
        </>
      )}
    </div>
  )
}
