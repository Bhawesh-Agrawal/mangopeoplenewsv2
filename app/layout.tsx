import type { Metadata } from "next"
import { Suspense } from "react"
import { cookies } from "next/headers"
import { Barlow_Condensed, DM_Sans, Faustina } from "next/font/google"
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { ThemeProvider } from "@/lib/theme/ThemeProvider"
import { AuthProvider } from "@/lib/auth/AuthContext"
import { CategoriesProvider } from "@/lib/categories/CategoriesProvider"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import GAPageview from "@/components/ui/GAPageview"
import "./globals.css"

const barlowCondensed = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
})

const dmSans = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
})

const faustina = Faustina({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["italic", "normal"],
})

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  title: {
    default: "Mango People News — News for Every Indian",
    template: "%s — Mango People News",
  },
  description:
    "India's financial and business news platform. Markets, economy, policy and more. News for Every Indian.",
  keywords:
    "India news, financial news, business news, markets, economy, stock market, Indian economy",
  metadataBase: new URL(siteUrl),
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    type: "website",
    siteName: "Mango People News",
    title: "Mango People News — News for Every Indian",
    description:
      "India's financial and business news platform. Markets, economy, policy and more. News for Every Indian.",
    url: siteUrl,
    locale: "en_IN",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Mango People News — News for Every Indian",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@mangopeoplenews",
    title: "Mango People News — News for Every Indian",
    description:
      "India's financial and business news platform. Markets, economy, policy and more. News for Every Indian.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: '/',
  },
  other: {
    'publisher': 'Mango People News',
  },
}

const themeInitScript = `
(function(){try{var t=document.cookie.match(/(?:^|;\\s*)mpn_theme=([^;]*)/)?.[1]||(window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}})()
`

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  let initialTheme: "light" | "dark" | undefined
  try {
    const cookieStore = await cookies()
    const saved = cookieStore.get("mpn_theme")?.value
    if (saved === "light" || saved === "dark") initialTheme = saved
  } catch {}

  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${dmSans.variable} ${faustina.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-K0H4C45SLB" />
        <script suppressHydrationWarning dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-K0H4C45SLB')`,
        }} />
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9442958982270576" crossOrigin="anonymous" />
        <script async type="application/javascript" src="https://news.google.com/swg/js/v1/swg-basic.js" />
        <script suppressHydrationWarning dangerouslySetInnerHTML={{
          __html: `(self.SWG_BASIC=self.SWG_BASIC||[]).push(function(b){b.init({type:"NewsArticle",isPartOfType:["Product"],isPartOfProductId:"CAowsrbGDA:openaccess",clientOptions:{theme:"light",lang:"en"}})})`,
        }} />
        <script suppressHydrationWarning type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "NewsMediaOrganization",
            name: "Mango People News",
            alternateName: "MPN",
            url: siteUrl,
            logo: { "@type": "ImageObject", url: `${siteUrl}/logo.png` },
            sameAs: [
              "https://www.instagram.com/mangopeoplenews/",
              "https://x.com/MangoPeopleNews",
              "https://www.facebook.com/share/1ZrPGRV4Xu/",
            ],
            description: "India's financial and business news platform. News for Every Indian.",
          }),
        }} />
        <script suppressHydrationWarning type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Mango People News",
            url: siteUrl,
            potentialAction: {
              "@type": "SearchAction",
              target: { "@type": "EntryPoint", urlTemplate: `${siteUrl}/search?q={search_term_string}` },
              "query-input": "required name=search_term_string",
            },
          }),
        }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider initialTheme={initialTheme}>
          <AuthProvider>
            <CategoriesProvider>
              {children}
            </CategoriesProvider>
          </AuthProvider>
        </ThemeProvider>
        <Suspense fallback={null}>
          <GAPageview />
        </Suspense>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
