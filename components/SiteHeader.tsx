import Link from 'next/link'
import { SITE } from '@/lib/site'

export const SiteHeader = () => (
  <header className="site-head">
    <div className="wrap">
      <Link href="/" className="brand">
        <i aria-hidden />
        {SITE.name}
      </Link>
      <nav className="site-nav" aria-label="Site">
        <Link href="/stats">Stats</Link>
      </nav>
    </div>
  </header>
)
