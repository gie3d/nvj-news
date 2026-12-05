import type { Metadata } from 'next'
import { Geist, Geist_Mono, Chakra_Petch } from 'next/font/google'
import { SiteHeader } from '@/components/SiteHeader'
import { GoogleAnalytics } from '@/components/GoogleAnalytics'
import { SITE } from '@/lib/site'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })
const thaiSans = Chakra_Petch({
  variable: '--font-thai',
  subsets: ['thai'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
})

export const metadata: Metadata = {
  title: { default: SITE.name, template: `%s · ${SITE.name}` },
  description: SITE.description,
  openGraph: { title: SITE.name, description: SITE.description, type: 'website' },
}

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${thaiSans.variable}`}>
    <body>
      <SiteHeader />
      <main className="wrap">{children}</main>
      <footer className="site-foot">
        <div className="wrap">
          {SITE.name} · Summaries compiled from cited sources. Check the originals before relying on any detail.
        </div>
      </footer>
      <GoogleAnalytics />
    </body>
  </html>
)

export default RootLayout
