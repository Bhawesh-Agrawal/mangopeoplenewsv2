import type { Metadata } from "next"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  title: "Trending Stories",
  description:
    "Discover the most-read stories on Mango People News right now. Trending business, markets, and financial news in India.",
  alternates: {
    canonical: '/trending',
    languages: buildHreflang('/trending', siteUrl),
  },
}

export default function TrendingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
