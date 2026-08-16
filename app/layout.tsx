import type { Metadata } from "next"
import Script from "next/script"
import { Suspense } from "react"
import { cookies } from "next/headers"
import { Space_Grotesk, Plus_Jakarta_Sans } from "next/font/google"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { ThemeProvider } from "@/lib/theme/ThemeProvider"
import { AuthProvider } from "@/lib/auth/AuthContext"
import { CategoriesProvider } from "@/lib/categories/CategoriesProvider"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"
import GAPageview from "@/components/ui/GAPageview"
import AnalyticsProviders from "@/components/ui/AnalyticsProviders"
import "./globals.css"

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
})

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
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
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.png", sizes: "48x48", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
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
    languages: buildHreflang('/', siteUrl),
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
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-NS3LRH8V"
          strategy="beforeInteractive"
        />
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
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-LSXMN8C3HF" />
        <script suppressHydrationWarning dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-LSXMN8C3HF')`,
        }} />
      </head>
      <body className="min-h-full flex flex-col">
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NS3LRH8V"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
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
        <AnalyticsProviders />
      </body>
    </html>
  )
}
