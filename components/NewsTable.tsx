import Link from 'next/link'
import { MATURITY, topicSlug, type PostSummary } from '@/lib/types'
import { fmtDate } from '@/lib/format'

// The home page's article list: one row per post, newest first (the order it is given).
export const NewsTable = ({ posts }: { posts: PostSummary[] }) => (
  <div className="news-table-wrap">
    <table className="news-table">
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">Article</th>
          <th scope="col" className="col-topic">Category</th>
          <th scope="col" className="col-status">Status</th>
          <th scope="col" className="col-read">Read</th>
        </tr>
      </thead>
      <tbody>
        {posts.map((p) => (
          <tr key={p.slug}>
            <td className="col-date">
              <time className="num" dateTime={p.date}>{fmtDate(p.date)}</time>
            </td>
            <td className="col-title">
              <Link href={`/${p.slug}`}>{p.title}</Link>
              {p.excerpt && <p>{p.excerpt}</p>}
            </td>
            <td className="col-topic">
              <Link href={`/topic/${topicSlug(p.topic)}`} className="kicker">{p.topic}</Link>
            </td>
            <td className="col-status">
              <span className="tag status" data-m={p.maturity} title={MATURITY[p.maturity]?.desc}>
                {MATURITY[p.maturity]?.label ?? p.maturity}
              </span>
            </td>
            <td className="col-read num">{p.minutes} min</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
