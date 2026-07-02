import type { Metadata } from "next"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Mango People News — India's financial and business news platform built by students for the aam aadmi. Cross-verified, trustworthy, actually useful.",
  alternates: {
    canonical: '/about',
    languages: buildHreflang('/about', siteUrl),
  },
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
