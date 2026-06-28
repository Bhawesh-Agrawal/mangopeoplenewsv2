import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Newsletter",
  description:
    "Subscribe to the Mango People News daily newsletter. Get India's top business and financial news delivered to your inbox every morning.",
  alternates: {
    canonical: '/newsletter',
  },
}

export default function NewsletterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
