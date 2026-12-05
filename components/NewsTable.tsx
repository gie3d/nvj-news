import Link from 'next/link'
import { MATURITY, topicSlug, type PostSummary } from '@/lib/types'

// The home page's article list: a light two-column table (date | article), newest first (the order it is given).
// Column headers are kept for screen readers only.

const day = (iso: string) => Number(iso.slice(8, 10))
const month = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { month: 'short' })
const year = (iso: string) => iso.slice(0, 4)

export const NewsTable = ({ posts }: { posts: PostSummary[] }) => {
  const thisYear = posts[0]?.date.slice(0, 4)
  return (
    <div className="news-box">
      <table className="news-table">
        <thead className="sr-only">
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Article</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((p) => (
            <tr key={p.slug}>
              <td className="col-date">
                <time dateTime={p.date}>
                  <span className="d">{day(p.date)}</span>
                  <span className="m">
                    {month(p.date)}
                    {year(p.date) !== thisYear && ` ${year(p.date)}`}
                  </span>
                </time>
              </td>
              <td className="col-title">
                <Link href={`/${p.slug}`} className="t">{p.title}</Link>
                {p.excerpt && <p>{p.excerpt}</p>}
                <div className="row-meta">
                  <Link href={`/topic/${topicSlug(p.topic)}`} className="topic">{p.topic}</Link>
                  <span>{p.minutes} min read</span>
                  <span className="status" data-m={p.maturity} title={MATURITY[p.maturity]?.desc}>
                    {(MATURITY[p.maturity]?.label ?? p.maturity).toLowerCase()}
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
