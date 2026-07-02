import type { Metadata } from "next"
import Link from "next/link"
import { apiFetch } from "@/lib/api/server"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"
import type { Article } from "@/lib/types"
import UserClient from "@/components/user/UserClient"

export const revalidate = 60

interface PageProps {
  params: Promise<{ userId: string }>
}

interface UserProfile {
  id: string
  full_name: string
  display_name: string
  avatar_url: string
  bio: string
  email: string
  instagram_profile: string
  twitter_profile: string
  linkedin_profile: string
  created_at: string
  role: string
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

async function getProfileData(userId: string) {
  const res = await apiFetch<UserProfile>(`/home/profiles/${userId}`, { revalidate })
  return res.success && res.data ? res.data : null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { userId } = await params
  const profile = await getProfileData(userId)
  if (!profile) return { title: "Profile Not Found" }

  const roleLabel = profile.role === "author" ? "Author" : profile.role === "editor" ? "Editor" : "Writer"
  const siteUrl = getSiteUrl()

  return {
    title: `${profile.full_name} — ${roleLabel}`,
    description: profile.bio || `${profile.full_name} is a ${roleLabel.toLowerCase()} at Mango People News.`,
    alternates: {
      canonical: `/user/${userId}`,
      languages: buildHreflang(`/user/${userId}`, siteUrl),
    },
  }
}

export default async function UserProfilePage({ params }: PageProps) {
  const { userId } = await params

  const profile = await getProfileData(userId)

  if (!profile) {
    return (
      <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
        <div className="page-container py-12">
          <div className="text-center">
            <p className="text-5xl mb-4">{"👤"}</p>
            <h1 className="font-display font-black text-display-sm mb-2" style={{ color: "var(--text-primary)" }}>
              Profile not found
            </h1>
            <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
              This user profile is not available
            </p>
            <Link href="/" className="btn-accent inline-block">Back to homepage</Link>
          </div>
        </div>
      </div>
    )
  }

  // Fetch author's written articles (paginated)
  // Backend returns { success, data: Article[], pagination } but apiFetch types it as ApiResponse
  const rawRes = await apiFetch<Article[]>(
    `/home/profiles/${userId}/articles?page=1&limit=20`,
    { revalidate }
  )
  const articles = rawRes.data ?? []
  const pagination: Pagination = (rawRes as any).pagination ?? { page: 1, limit: 20, total: 0, totalPages: 0, hasNextPage: false, hasPrevPage: false }

  const joinedDate = new Date(profile.created_at).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
  })

  // JSON-LD Person schema for Google News / search engine E-E-A-T indexability
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": profile.full_name,
    "description": profile.bio || undefined,
    "image": profile.avatar_url || undefined,
    "jobTitle": profile.role === "author" ? "Author" : profile.role === "editor" ? "Editor" : "Writer",
    "sameAs": [
      profile.twitter_profile,
      profile.instagram_profile,
      profile.linkedin_profile
    ].filter(Boolean),
    "url": `${getSiteUrl()}/user/${profile.id}`
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <UserClient
        profile={profile}
        articles={articles}
        pagination={pagination}
        joinedDate={joinedDate}
      />
    </>
  )
}
