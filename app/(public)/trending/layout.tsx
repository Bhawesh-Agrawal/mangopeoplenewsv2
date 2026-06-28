import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Trending Stories",
  description:
    "Discover the most-read stories on Mango People News right now. Trending business, markets, and financial news in India.",
  alternates: {
    canonical: '/trending',
  },
}

export default function TrendingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
