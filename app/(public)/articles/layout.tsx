import type { Metadata } from "next"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  title: "All Articles",
  description:
    "Browse all articles on Mango People News. India's financial and business news — markets, economy, policy and more.",
  alternates: {
    canonical: '/articles',
    languages: buildHreflang('/articles', siteUrl),
  },
}

export default function ArticlesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
