import { MATURITY, type PostSummary } from '@/lib/types'
import { fmtDate } from '@/lib/format'

interface Props {
  post: PostSummary
  longDate?: boolean
  showDate?: boolean
}

export const PostMeta = ({ post, longDate = false, showDate = true }: Props) => (
  <div className="meta">
    {showDate && (
      <>
        <time className="num" dateTime={post.date}>{fmtDate(post.date, longDate)}</time>
        <span className="dot" aria-hidden />
      </>
    )}
    <span>{post.minutes} min read</span>
    <span className="tag status" data-m={post.maturity} title={MATURITY[post.maturity]?.desc}>
      {MATURITY[post.maturity]?.label ?? post.maturity}
    </span>
    {post.aiWritten && <span className="tag ai" title="Researched and summarised by AI">AI-compiled</span>}
  </div>
)
