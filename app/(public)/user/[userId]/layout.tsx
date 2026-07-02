import type { Metadata } from "next"
import { apiFetch } from "@/lib/api/server"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"

interface ProfileData {
  id: string
  full_name: string
  display_name: string
  avatar_url: string
  bio: string
  role: string
}

export async function generateMetadata(
  { params }: { params: Promise<{ userId: string }> },
): Promise<Metadata> {
  const { userId } = await params
  try {
    const res = await apiFetch<ProfileData>(`/home/profiles/${userId}`, { revalidate: 600 })
    if (!res.success || !res.data) return { title: "Author Not Found" }
    const profile = res.data
    const name = profile.display_name || profile.full_name
    const description = profile.bio || `Articles by ${name} on Mango People News.`
    const ogImage = profile.avatar_url || "/logo.png"
    const siteUrl = getSiteUrl()

    return {
      title: `${name} — Author`,
      description,
      openGraph: {
        title: `${name} — Mango People News`,
        description,
        url: `${siteUrl}/user/${userId}`,
        images: [{ url: ogImage, width: 400, height: 400 }],
      },
      twitter: {
        card: "summary_large_image",
        title: `${name} — Mango People News`,
        description,
        images: [ogImage],
      },
      robots: { index: true, follow: true },
      alternates: {
        canonical: `/user/${userId}`,
        languages: buildHreflang(`/user/${userId}`, siteUrl),
      },
    }
  } catch {
    return { title: "Author Not Found" }
  }
}

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
