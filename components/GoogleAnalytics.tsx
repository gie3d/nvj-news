import Script from 'next/script'

// Google Analytics 4. Loads only when NEXT_PUBLIC_GA_ID (e.g. G-XXXXXXXXXX) is set at build time, so local dev
// and preview builds without the variable send nothing. Client-side navigations are counted by GA4's enhanced
// measurement ("page changes based on browser history events"), which is on by default for web streams.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID

export const GoogleAnalytics = () =>
  GA_ID ? (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  ) : null
