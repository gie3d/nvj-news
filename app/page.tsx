import { Suspense } from 'react'
import { readAllPosts, toSummary } from '@/lib/posts'
import { SITE } from '@/lib/site'
import { HomeFeed } from '@/components/HomeFeed'
import { NewsTable } from '@/components/NewsTable'

const HomePage = () => {
  const posts = readAllPosts().map(toSummary)
  const lead = posts[0]

  return (
    <>
      <h1 className="sr-only">{SITE.name}</h1>

      {!lead && <div className="card empty">No articles yet.</div>}

      {lead && (
        // Filters live in the URL; the fallback is the unfiltered table for the static HTML.
        <Suspense
          fallback={<NewsTable posts={posts} />}
        >
          <HomeFeed posts={posts} />
        </Suspense>
      )}
    </>
  )
}

export default HomePage
