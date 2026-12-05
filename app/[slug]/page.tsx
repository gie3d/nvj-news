import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { readAllPosts, readPost } from '@/lib/posts'
import { renderMarkdown, extractHeadings } from '@/lib/markdown'
import { topicSlug } from '@/lib/types'
import { PostMeta } from '@/components/PostMeta'
import { ArticleWidgets } from '@/components/ArticleWidgets'

interface Props {
  params: Promise<{ slug: string }>
}

// Every page is prebuilt from content/posts; unknown paths 404 instead of running on the server.
export const dynamicParams = false

export const generateStaticParams = () => readAllPosts().map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = readPost(slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, type: 'article', publishedTime: post.date },
  }
}

const ArticlePage = async ({ params }: Props) => {
  const { slug } = await params
  const post = readPost(slug)
  if (!post) notFound()

  const html = renderMarkdown(post.body)
  const headings = extractHeadings(post.body)
  const all = readAllPosts()
  const idx = all.findIndex((p) => p.slug === slug)
  const older = all[idx + 1]

  return (
    <div className="article-grid">
      <article>
        <nav className="crumbs">
          <Link href="/">Latest</Link> / <Link href={`/topic/${topicSlug(post.topic)}`}>{post.topic}</Link>
        </nav>
        <header className="article-head">
          <div className="kicker">{post.topic}</div>
          <h1>{post.title}</h1>
          {post.excerpt && <p className="dek">{post.excerpt}</p>}
          <PostMeta post={post} longDate />
          {post.tags.length > 0 && (
            <ul className="post-tags" aria-label="Tags">
              {post.tags.map((t) => (
                <li key={t}>
                  <Link href={`/?tag=${encodeURIComponent(t)}`} className="chip">#{t}</Link>
                </li>
              ))}
            </ul>
          )}
          {post.aiWritten && (
            <p className="disclosure">
              This article was researched and summarised by AI from the sources it links to. Quotes and figures should be
              checked against those sources.
            </p>
          )}
        </header>
        <div className="md" dangerouslySetInnerHTML={{ __html: html }} />
        {html.includes('data-widget=') && <ArticleWidgets key={slug} />}
        {older && (
          <Link href={`/${older.slug}`} className="card next">
            <small>Previous article</small>
            <strong>{older.title}</strong>
          </Link>
        )}
      </article>

      {headings.length > 2 && (
        <aside className="toc">
          <h4>In this article</h4>
          <ol>
            {headings.map((h) => (
              <li key={h.id} className={`l${h.level}`}>
                <a href={`#${h.id}`}>{h.text.replace(/\*\*|`/g, '')}</a>
              </li>
            ))}
          </ol>
        </aside>
      )}
    </div>
  )
}

export default ArticlePage
