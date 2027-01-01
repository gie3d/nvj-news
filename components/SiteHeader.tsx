import Link from 'next/link'
import { SITE } from '@/lib/site'
import { HeaderTitle } from './HeaderTitle'
import { HeaderSection } from './HeaderSection'
import { RefreshButton } from './RefreshButton'

export const SiteHeader = () => (
  <header className="site-head">
    <div className="wrap">
      <div className="head-left">
        <Link href="/" className="brand">
          <i aria-hidden />
          {SITE.name}
        </Link>
        <HeaderTitle />
      </div>
      <nav className="site-nav" aria-label="Site">
        <Link href="/stats">Stats</Link>
        <RefreshButton />
      </nav>
    </div>
    <HeaderSection />
  </header>
)
