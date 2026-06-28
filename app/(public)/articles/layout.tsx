import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "All Articles",
  description:
    "Browse all articles on Mango People News. India's financial and business news — markets, economy, policy and more.",
  alternates: {
    canonical: '/articles',
  },
}

export default function ArticlesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
