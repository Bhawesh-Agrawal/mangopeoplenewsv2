"use client"

import { usePathname } from "next/navigation"
import dynamic from "next/dynamic"
import type { ReactNode } from "react"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"

const EngagementModal = dynamic(
  () => import("@/components/ui/EngagementModal"),
  { ssr: false },
)

export default function PublicLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  const isStories = pathname === "/mango-bites"

  return (
    <div className={`flex flex-col min-h-screen ${isStories ? "" : "no-global-scroll"}`}>
      <Navbar />
      <main className={`flex-1 animate-fade-in ${isStories ? "" : "pb-16 md:pb-0"}`} key={pathname}>
        {children}
      </main>
      {!isStories && <Footer />}
      <EngagementModal />
    </div>
  )
}
