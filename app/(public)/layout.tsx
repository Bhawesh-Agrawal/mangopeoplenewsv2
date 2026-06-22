"use client"

import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"

export default function PublicLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 animate-fade-in" key={pathname}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
