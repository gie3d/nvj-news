import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { readAllPosts, readTopics } from '@/lib/posts'
import { topicSlug } from '@/lib/types'
import { PostList } from '@/components/PostList'

interface Props {
  params: Promise<{ topic: string }>
}

// Every page is prebuilt from content/posts; unknown paths 404 instead of running on the server.
export const dynamicParams = false

export const generateStaticParams = () => readTopics().map((t) => ({ topic: t.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic } = await params
  const t = readTopics().find((x) => x.slug === topic)
  return t ? { title: t.name } : {}
}

const TopicPage = async ({ params }: Props) => {
  const { topic } = await params
  const t = readTopics().find((x) => x.slug === topic)
  if (!t) notFound()
  const posts = readAllPosts().filter((p) => topicSlug(p.topic) === topic)

  return (
    <>
      <div className="dateline">
        <h1>{t.name}</h1>
        <p>{t.count} {t.count === 1 ? 'article' : 'articles'}</p>
      </div>
      <PostList posts={posts} showTopic={false} />
    </>
  )
}

export default TopicPage
