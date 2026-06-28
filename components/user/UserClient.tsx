"use client"

import Link from "next/link"
import { Clock, Eye } from "lucide-react"
import { cloudinaryCropUrl, timeAgo, formatCount } from "@/lib/utils"
import { applyCropStyle } from "@/lib/crop"
import type { Article } from "@/lib/types"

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

function InstagramIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  )
}

function TwitterIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  )
}

function LinkedinIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

interface UserClientProps {
  profile: UserProfile
  articles: Article[]
  joinedDate: string
}

export default function UserClient({ profile, articles, joinedDate }: UserClientProps) {
  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <div className="page-container py-8">
        <div className="rounded-2xl p-6 sm:p-8 mb-8" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
            <div className="flex-shrink-0">
              <div
                className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden flex items-center justify-center text-3xl sm:text-4xl font-bold"
                style={{ background: "var(--accent-light)", color: "var(--accent)" }}
              >
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                ) : (
                  profile.full_name?.charAt(0)?.toUpperCase() ?? "?"
                )}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="font-display font-black leading-tight tracking-tight mb-1"
                style={{ fontSize: "clamp(24px, 5vw, 32px)", color: "var(--text-primary)" }}>
                {profile.full_name}
              </h1>

              {profile.display_name && (
                <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>
                  @{profile.display_name}
                </p>
              )}

              {profile.bio && (
                <p className="text-sm leading-relaxed mb-4 max-w-2xl" style={{ color: "var(--text-secondary)" }}>
                  {profile.bio}
                </p>
              )}

              <div className="flex flex-wrap gap-3 items-center">
                <span className="text-xs px-2.5 py-1.5 rounded-lg font-semibold" style={{ background: "var(--accent-light)", color: "var(--accent-text)" }}>
                  Joined {joinedDate}
                </span>
                {articles.length > 0 && (
                  <span className="text-xs px-2.5 py-1.5 rounded-lg" style={{ background: "var(--bg-subtle)", color: "var(--text-muted)" }}>
                    {articles.length} article{articles.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </div>
          </div>

          {(profile.instagram_profile || profile.twitter_profile || profile.linkedin_profile) && (
            <div className="mt-6 pt-6" style={{ borderTop: "1px solid var(--border)" }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
                Follow
              </p>
              <div className="flex flex-wrap gap-2">
                {profile.instagram_profile && (
                  <a
                    href={profile.instagram_profile}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Instagram"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-80"
                    style={{ background: "rgba(224,57,151,0.08)", color: "#E03993" }}
                  >
                    <InstagramIcon size={12} /> Instagram
                  </a>
                )}
                {profile.twitter_profile && (
                  <a
                    href={profile.twitter_profile}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Twitter"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-80"
                    style={{ background: "rgba(0,0,0,0.08)", color: "var(--text-primary)" }}
                  >
                    <TwitterIcon size={12} /> Twitter
                  </a>
                )}
                {profile.linkedin_profile && (
                  <a
                    href={profile.linkedin_profile}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="LinkedIn"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:opacity-80"
                    style={{ background: "rgba(0,119,181,0.08)", color: "#0077B5" }}
                  >
                    <LinkedinIcon size={12} /> LinkedIn
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-5xl mb-4">{"📰"}</p>
            <h2 className="font-display font-bold text-display-sm mb-2" style={{ color: "var(--text-primary)" }}>
              No articles yet
            </h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              This author hasn't published any articles yet.
            </p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="section-label mb-0">Articles by {profile.full_name}</h2>
            </div>

            <div className="space-y-0 divide-y divide-[var(--border-muted)]">
              {articles.map((article) => (
                <Link
                  key={article.id}
                  href={`/article/${article.slug}`}
                  className="flex flex-col sm:flex-row gap-4 py-5 group transition-colors duration-150 hover:bg-[var(--bg-surface)]"
                >
                  <div className="flex-1 min-w-0">
                    {article.is_breaking && (
                      <span className="breaking-strip mb-2 inline-block">● Breaking</span>
                    )}
                    <h3
                      className="font-display font-semibold leading-tight tracking-tight text-lg transition-colors duration-150 group-hover:text-[var(--accent)]"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {article.title}
                    </h3>
                    {article.subtitle && (
                      <p className="text-sm leading-relaxed mt-2 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
                        {article.subtitle}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 mt-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      <span>{article.category_name}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        {timeAgo(article.published_at)}
                      </span>
                      <span>·</span>
                      <span>{article.reading_time} min read</span>
                      {article.view_count > 500 && (
                        <>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Eye size={10} />
                            {formatCount(article.view_count)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {article.cover_image && (
                    <div className="hidden sm:block flex-shrink-0 rounded-lg overflow-hidden"
                      style={{ ...applyCropStyle(article.cover_crop ?? null).container, width: "140px", aspectRatio: "16/9" }}>
                      <img
                        src={cloudinaryCropUrl(article.cover_image, article.cover_crop ?? null, 280, 157.5)}
                        alt=""
                        className="w-full h-full object-cover"
                        style={applyCropStyle(article.cover_crop ?? null).img}
                        loading="lazy"
                        width={280}
                        height={157.5}
                      />
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
