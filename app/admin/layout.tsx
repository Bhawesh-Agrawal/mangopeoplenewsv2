import type { Metadata } from "next"
import AdminLayout from "@/components/layout/AdminLayout"

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>
}
