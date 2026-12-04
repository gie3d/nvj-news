import Link from 'next/link'
import type { PostSummary } from '@/lib/types'
import { fmtDate } from '@/lib/format'
import { PostMeta } from './PostMeta'

export const NewsCard = ({ post, featured = false }: { post: PostSummary; featured?: boolean }) => (
  <Link href={`/${post.slug}`} className={`card news-card${featured ? ' featured' : ''}`}>
    <div className="news-card-top">
      <span className="kicker">{post.topic}</span>
      <time className="num" dateTime={post.date}>{fmtDate(post.date)}</time>
    </div>
    <h2>{post.title}</h2>
    {post.excerpt && <p>{post.excerpt}</p>}
    <PostMeta post={post} showDate={false} />
  </Link>
)
