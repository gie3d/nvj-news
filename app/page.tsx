import { Suspense } from 'react'
import { readAllPosts, toSummary } from '@/lib/posts'
import { SITE } from '@/lib/site'
import { HomeFeed } from '@/components/HomeFeed'
import { NewsCard } from '@/components/NewsCard'

const HomePage = () => {
  const posts = readAllPosts().map(toSummary)
  const lead = posts[0]

  return (
    <>
      <h1 className="sr-only">{SITE.name}</h1>

      {!lead && <div className="card empty">No articles yet.</div>}

      {lead && (
        // Filters live in the URL; the fallback is the unfiltered grid for the static HTML.
        <Suspense
          fallback={
            <div className="news-grid">
              {posts.map((p, i) => <NewsCard key={p.slug} post={p} featured={i === 0} />)}
            </div>
          }
        >
          <HomeFeed posts={posts} />
        </Suspense>
      )}
    </>
  )
}

export default HomePage
