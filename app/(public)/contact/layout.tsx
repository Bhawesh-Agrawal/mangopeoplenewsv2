import type { Metadata } from "next"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the Mango People News team. Send us news tips, correction requests, advertising inquiries, or general feedback.",
  alternates: {
    canonical: '/contact',
    languages: buildHreflang('/contact', siteUrl),
  },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
