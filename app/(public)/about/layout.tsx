import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Mango People News — India's financial and business news platform built by students for the aam aadmi. Cross-verified, trustworthy, actually useful.",
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
