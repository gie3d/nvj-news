import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { readYears, readYearStats } from '@/lib/stats'
import { StatsView } from '@/components/StatsView'

interface Props {
  params: Promise<{ year: string }>
}

// Every page is prebuilt from content/posts; unknown years 404.
export const dynamicParams = false

export const generateStaticParams = () => readYears().map((year) => ({ year }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year } = await params
  return { title: `Stats ${year}` }
}

const StatsYearPage = async ({ params }: Props) => {
  const { year } = await params
  const s = readYearStats(year)
  if (!s) notFound()
  return <StatsView s={s} />
}

export default StatsYearPage
