import Link from "next/link"
import { apiFetch } from "@/lib/api/server"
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

export default async function UserProfilePage({ params }: PageProps) {
  const { userId } = await params

  // Fetch author profile details
  const profileRes = await apiFetch<UserProfile>(`/home/profiles/${userId}`, { revalidate })
  const profile = profileRes.success && profileRes.data ? profileRes.data : null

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

  // Fetch author's written articles
  const articlesRes = await apiFetch<Article[]>(`/home/profiles/${userId}/articles`, { revalidate })
  const articles = articlesRes.success && articlesRes.data ? articlesRes.data : []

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
    "url": `https://www.mangopeoplenews.com/user/${profile.id}`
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
        joinedDate={joinedDate}
      />
    </>
  )
}
