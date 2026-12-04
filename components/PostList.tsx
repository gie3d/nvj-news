import Link from 'next/link'
import type { PostSummary } from '@/lib/types'
import { fmtDate } from '@/lib/format'
import { PostMeta } from './PostMeta'

export const PostList = ({ posts, showTopic = true }: { posts: PostSummary[]; showTopic?: boolean }) => (
  <ul className="list">
    {posts.map((p) => (
      <li key={p.slug} className="row">
        <time className="num" dateTime={p.date}>{fmtDate(p.date)}</time>
        <div>
          {showTopic && <div className="kicker">{p.topic}</div>}
          <Link href={`/${p.slug}`}>
            <h3>{p.title}</h3>
            {p.excerpt && <p>{p.excerpt}</p>}
          </Link>
          <PostMeta post={p} showDate={false} />
        </div>
      </li>
    ))}
  </ul>
)
