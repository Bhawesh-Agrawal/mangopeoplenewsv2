import type { Metadata } from "next"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  title: "Newsletter",
  description:
    "Subscribe to the Mango People News daily newsletter. Get India's top business and financial news delivered to your inbox every morning.",
  alternates: {
    canonical: '/newsletter',
    languages: buildHreflang('/newsletter', siteUrl),
  },
}

export default function NewsletterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
