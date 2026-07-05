"use client"

import { useState, useRef, useCallback, type ReactElement } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  Edit2, Check, X, Camera, LogOut,
  ChevronRight, Bookmark, TrendingUp,
  Shield, Mail, Clock, User,
  LayoutDashboard,
} from "lucide-react"
import { useAuth } from "@/lib/auth/AuthContext"

const AVATAR_STYLES = [
  "avataaars", "bottts", "pixel-art", "fun-emoji",
  "lorelei", "micah", "notionists", "rings",
]

function getDiceBearUrl(style: string, seed: string): string {
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}&size=120`
}

const ROLE_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  reader:      { label: "Reader",      color: "var(--text-muted)",  bg: "var(--bg-subtle)"      },
  author:      { label: "Author",      color: "#2563eb",            bg: "rgba(37,99,235,0.08)"  },
  editor:      { label: "Editor",      color: "#7c3aed",            bg: "rgba(124,58,237,0.08)" },
  super_admin: { label: "Super Admin", color: "var(--accent)",      bg: "var(--accent-light)"   },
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

export default function AccountPage() {
  const { user, isLoggedIn, logout, refresh } = useAuth()
  const router = useRouter()

  const [editingName,    setEditingName]    = useState(false)
  const [editingBio,     setEditingBio]     = useState(false)
  const [editingSocial,  setEditingSocial]  = useState(false)
  const [nameValue,      setNameValue]      = useState(user?.full_name ?? "")
  const [bioValue,       setBioValue]       = useState(user?.bio ?? "")
  const [instagramValue, setInstagramValue] = useState(user?.instagram_profile ?? "")
  const [twitterValue,   setTwitterValue]   = useState(user?.twitter_profile ?? "")
  const [linkedinValue,  setLinkedinValue]  = useState(user?.linkedin_profile ?? "")
  const [saving,         setSaving]         = useState(false)
  const [saveError,      setSaveError]      = useState("")
  const [saveSuccess,    setSaveSuccess]    = useState("")

  const [showAvatarPicker, setShowAvatarPicker] = useState(false)
  const [avatarUploading,  setAvatarUploading]  = useState(false)
  const [avatarError,      setAvatarError]      = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const roleConfig = ROLE_CONFIG[user?.role ?? "reader"]
  const initial    = user?.full_name?.charAt(0)?.toUpperCase() ?? "?"

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IN", {
        year: "numeric", month: "long", day: "numeric",
      })
    : null

  if (!isLoggedIn || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center" style={{ background: "var(--bg)" }}>
        <p className="text-4xl">{"👤"}</p>
        <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
          Sign in to view your account
        </h1>
        <Link href="/login" className="btn-accent mt-2">Sign in</Link>
      </div>
    )
  }

  const saveProfile = async (fields: Record<string, string>) => {
    setSaving(true)
    setSaveError("")
    try {
      const res = await fetch("/api/backend/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      })
      if (!res.ok) {
        const json = await res.json()
        throw new Error(json.message ?? "Could not save. Try again.")
      }
      await refresh()
      setSaveSuccess("Saved")
      setTimeout(() => setSaveSuccess(""), 3000)
      setEditingName(false)
      setEditingBio(false)
      setEditingSocial(false)
    } catch (err: any) {
      setSaveError(err.message ?? "Could not save. Try again.")
    } finally {
      setSaving(false)
    }
  }

  const uploadFile = useCallback(async (file: File) => {
    setAvatarUploading(true)
    setAvatarError("")
    setShowAvatarPicker(false)
    try {
      const form = new FormData()
      form.append("avatar", file)
      const res = await fetch("/api/backend/auth/me/avatar", {
        method: "POST",
        body: form,
      })
      if (!res.ok) {
        const json = await res.json()
        throw new Error(json.message ?? "Upload failed. Please try again.")
      }
      await refresh()
    } catch (err: any) {
      setAvatarError(err.message ?? "Upload failed. Please try again.")
    } finally {
      setAvatarUploading(false)
    }
  }, [refresh])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadFile(file)
    e.target.value = ""
  }, [uploadFile])

  const handlePresetAvatar = useCallback(async (url: string) => {
    setAvatarUploading(true)
    setAvatarError("")
    setShowAvatarPicker(false)
    try {
      const res = await fetch("/api/backend/auth/me/avatar-url", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar_url: url }),
      })
      if (!res.ok) {
        const json = await res.json()
        throw new Error(json.message ?? "Could not set avatar.")
      }
      await refresh()
    } catch (err: any) {
      setAvatarError(err.message ?? "Could not set avatar.")
    } finally {
      setAvatarUploading(false)
    }
  }, [refresh])

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <div className="mx-auto w-full px-4 sm:px-6 py-6 sm:py-8" style={{ maxWidth: "680px" }}>

        <div className="flex items-center justify-between mb-5">
          <h1 className="text-lg font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            My Account
          </h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-70"
            style={{ background: "rgba(185,28,28,0.06)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.12)" }}
          >
            <LogOut size={12} /> Sign out
          </button>
        </div>

        <div className="rounded-2xl p-4 sm:p-6 mb-4" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-3 sm:gap-5 mb-5">
            <div className="relative flex-shrink-0">
              <div
                className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl overflow-hidden flex items-center justify-center text-xl sm:text-2xl font-bold"
                style={{ background: "var(--accent-light)", color: "var(--accent)" }}
              >
                {avatarUploading ? (
                  <div className="animate-spin w-5 h-5 rounded-full" style={{ border: "2px solid var(--border)", borderTop: "2px solid var(--accent)" }} />
                ) : user.avatar_url ? (
                  <Image
                    src={user.avatar_url}
                    alt=""
                    className="w-full h-full object-cover"
                    width={80} height={80} unoptimized sizes="80px"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none" }}
                  />
                ) : (
                  initial
                )}
              </div>
              <button
                onClick={() => setShowAvatarPicker(v => !v)}
                className="absolute -bottom-1 -right-1 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center transition-opacity hover:opacity-80"
                style={{ background: "var(--accent)", color: "#fff" }}
                aria-label="Change profile photo"
              >
                <Camera size={11} />
              </button>
            </div>

            <div className="flex-1 min-w-0">
              {editingName ? (
                <div className="space-y-2">
                  <input
                    value={nameValue}
                    onChange={e => setNameValue(e.target.value)}
                    className="w-full text-base font-bold outline-none rounded-xl px-3 py-2"
                    style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
                    autoFocus
                    onKeyDown={e => {
                      if (e.key === "Enter") saveProfile({ full_name: nameValue })
                      if (e.key === "Escape") { setEditingName(false); setNameValue(user.full_name ?? "") }
                    }}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => saveProfile({ full_name: nameValue })}
                      disabled={saving}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                      style={{ background: "var(--accent)", color: "#fff" }}
                    >
                      <Check size={12} />{saving ? "Saving\u2026" : "Save"}
                    </button>
                    <button
                      onClick={() => { setEditingName(false); setNameValue(user.full_name ?? "") }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs"
                      style={{ background: "var(--bg-subtle)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
                    >
                      <X size={12} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 min-w-0">
                  <h2 className="text-base sm:text-xl font-bold truncate" style={{ color: "var(--text-primary)" }}>
                    {user.full_name}
                  </h2>
                  <button
                    onClick={() => setEditingName(true)}
                    className="flex-shrink-0 p-1.5 rounded-lg transition-colors hover:bg-[var(--bg-subtle)]"
                    style={{ color: "var(--text-muted)" }}
                    aria-label="Edit name"
                  >
                    <Edit2 size={12} />
                  </button>
                </div>
              )}

              {saveSuccess && (
                <p className="text-xs mt-0.5" style={{ color: "#16a34a" }}>{"\u2713"} {saveSuccess}</p>
              )}
              {saveError && (
                <p className="text-xs mt-0.5" style={{ color: "var(--breaking)" }}>{saveError}</p>
              )}

              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold"
                  style={{ background: roleConfig.bg, color: roleConfig.color }}
                >
                  <Shield size={10} />
                  {roleConfig.label}
                </span>
                {!user.email_verified && (
                  <span className="text-xs px-2 py-0.5 rounded-lg font-semibold" style={{ background: "rgba(185,28,28,0.08)", color: "var(--breaking)" }}>
                    Unverified
                  </span>
                )}
              </div>
            </div>
          </div>

          {avatarError && (
            <p className="text-xs mb-3 -mt-2" style={{ color: "var(--breaking)" }}>{avatarError}</p>
          )}

          {showAvatarPicker && (
            <div className="rounded-xl p-3 sm:p-4 mb-4" style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-2.5" style={{ color: "var(--text-muted)" }}>
                Upload a photo
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-opacity hover:opacity-80 mb-4"
                style={{ background: "var(--accent)", color: "#fff" }}
              >
                <Camera size={13} /> Choose from device
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />

              <p className="text-xs font-semibold uppercase tracking-wider mb-2.5" style={{ color: "var(--text-muted)" }}>
                Or choose a preset
              </p>
              <div className="grid grid-cols-4 gap-2">
                {AVATAR_STYLES.map(style => {
                  const url = getDiceBearUrl(style, user.email)
                  return (
                    <button
                      key={style}
                      onClick={() => handlePresetAvatar(url)}
                      disabled={avatarUploading}
                      className="rounded-xl overflow-hidden aspect-square transition-transform hover:scale-105 active:scale-95 disabled:opacity-50"
                      style={{ border: "2px solid var(--border)" }}
                      title={style}
                    >
                      <Image src={url} alt={style} className="w-full h-full" width={80} height={80} unoptimized sizes="80px" />
                    </button>
                  )
                })}
              </div>

              <button
                onClick={() => setShowAvatarPicker(false)}
                className="mt-3 text-xs transition-opacity hover:opacity-60"
                style={{ color: "var(--text-muted)" }}
              >
                Cancel
              </button>
            </div>
          )}

          <div className="mb-4">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Bio
              </span>
              {!editingBio && (
                <button
                  onClick={() => setEditingBio(true)}
                  className="p-1.5 rounded-lg transition-colors hover:bg-[var(--bg-subtle)]"
                  style={{ color: "var(--text-muted)" }}
                  aria-label="Edit bio"
                >
                  <Edit2 size={11} />
                </button>
              )}
            </div>

            {editingBio ? (
              <div className="space-y-2">
                <textarea
                  value={bioValue}
                  onChange={e => setBioValue(e.target.value)}
                  placeholder="Tell readers a little about yourself\u2026"
                  rows={3}
                  maxLength={500}
                  className="w-full text-sm outline-none rounded-xl px-3 py-2.5 resize-none"
                  style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
                  autoFocus
                />
                <div className="flex items-center justify-between">
                  <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {bioValue.length}/500
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => saveProfile({ bio: bioValue })}
                      disabled={saving}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                      style={{ background: "var(--accent)", color: "#fff" }}
                    >
                      <Check size={11} />{saving ? "Saving\u2026" : "Save"}
                    </button>
                    <button
                      onClick={() => { setEditingBio(false); setBioValue(user.bio ?? "") }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs"
                      style={{ background: "var(--bg-subtle)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
                    >
                      <X size={11} /> Cancel
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p
                className="text-sm leading-relaxed cursor-pointer"
                style={{ color: user.bio ? "var(--text-secondary)" : "var(--text-muted)" }}
                onClick={() => setEditingBio(true)}
              >
                {user.bio || "Tap to add a bio\u2026"}
              </p>
            )}
          </div>

          <div className="mb-4 mt-4">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Social Profiles (Optional)
              </span>
              {!editingSocial && (
                <button
                  onClick={() => setEditingSocial(true)}
                  className="p-1.5 rounded-lg transition-colors hover:bg-[var(--bg-subtle)]"
                  style={{ color: "var(--text-muted)" }}
                  aria-label="Edit social profiles"
                >
                  <Edit2 size={11} />
                </button>
              )}
            </div>

            {editingSocial ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>
                    <InstagramIcon size={12} /> Instagram
                  </label>
                  <input
                    type="url"
                    value={instagramValue}
                    onChange={e => setInstagramValue(e.target.value)}
                    placeholder="https://instagram.com/username"
                    className="w-full text-sm outline-none rounded-xl px-3 py-2"
                    style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
                  />
                </div>

                <div>
                  <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>
                    <TwitterIcon size={12} /> Twitter / X
                  </label>
                  <input
                    type="url"
                    value={twitterValue}
                    onChange={e => setTwitterValue(e.target.value)}
                    placeholder="https://twitter.com/username"
                    className="w-full text-sm outline-none rounded-xl px-3 py-2"
                    style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
                  />
                </div>

                <div>
                  <label className="text-xs font-medium block mb-1" style={{ color: "var(--text-muted)" }}>
                    <LinkedinIcon size={12} /> LinkedIn
                  </label>
                  <input
                    type="url"
                    value={linkedinValue}
                    onChange={e => setLinkedinValue(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full text-sm outline-none rounded-xl px-3 py-2"
                    style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => saveProfile({
                      instagram_profile: instagramValue,
                      twitter_profile: twitterValue,
                      linkedin_profile: linkedinValue,
                    })}
                    disabled={saving}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                    style={{ background: "var(--accent)", color: "#fff" }}
                  >
                    <Check size={11} />{saving ? "Saving\u2026" : "Save"}
                  </button>
                  <button
                    onClick={() => {
                      setEditingSocial(false)
                      setInstagramValue(user?.instagram_profile ?? "")
                      setTwitterValue(user?.twitter_profile ?? "")
                      setLinkedinValue(user?.linkedin_profile ?? "")
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs"
                    style={{ background: "var(--bg-subtle)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
                  >
                    <X size={11} /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5 text-sm">
                {instagramValue ? (
                  <p style={{ color: "var(--text-secondary)" }}>
                    <InstagramIcon size={12} />
                    {" "}
                    <a href={instagramValue} target="_blank" rel="noopener noreferrer" className="hover:opacity-70 truncate">
                      {instagramValue}
                    </a>
                  </p>
                ) : null}
                {twitterValue ? (
                  <p style={{ color: "var(--text-secondary)" }}>
                    <TwitterIcon size={12} />
                    {" "}
                    <a href={twitterValue} target="_blank" rel="noopener noreferrer" className="hover:opacity-70 truncate">
                      {twitterValue}
                    </a>
                  </p>
                ) : null}
                {linkedinValue ? (
                  <p style={{ color: "var(--text-secondary)" }}>
                    <LinkedinIcon size={12} />
                    {" "}
                    <a href={linkedinValue} target="_blank" rel="noopener noreferrer" className="hover:opacity-70 truncate">
                      {linkedinValue}
                    </a>
                  </p>
                ) : null}
                {!instagramValue && !twitterValue && !linkedinValue && (
                  <p style={{ color: "var(--text-muted)" }}>Tap to add social profiles\u2026</p>
                )}
              </div>
            )}
          </div>

          <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
            <InfoRow icon={Mail}  label="Email"        value={user.email} />
            <InfoRow icon={User}  label="Auth"         value={
              user.auth_provider === "google"       ? "Google"
              : user.auth_provider === "magic_link" ? "Magic link"
              : "Email & password"
            } />
            {joinedDate && (
              <InfoRow icon={Clock} label="Joined" value={joinedDate} />
            )}
          </div>
        </div>

        <div className="rounded-2xl overflow-hidden mb-4" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div className="px-4 py-2.5" style={{ borderBottom: "1px solid var(--border)" }}>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Quick access
            </p>
          </div>
          <QuickLink
            href="/saved"
            icon={Bookmark}
            label="Saved articles"
            description="Your bookmarked stories"
          />
          <QuickLink
            href="/trending"
            icon={TrendingUp}
            label="Trending"
            description="Most-read right now"
          />
          {["author", "editor", "super_admin"].includes(user.role) && (
            <QuickLink
              href="/admin"
              icon={LayoutDashboard}
              label="Dashboard"
              description="Manage content"
              accent
            />
          )}
        </div>

        <div className="hidden sm:block rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--text-muted)" }}>
            Account
          </p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold transition-opacity hover:opacity-80"
            style={{ background: "rgba(185,28,28,0.06)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.15)" }}
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>

      </div>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }: {
  icon:  React.ElementType
  label: string
  value: string
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-4 px-4 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
      <div className="flex items-center gap-2 sm:w-28 flex-shrink-0">
        <Icon size={13} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
          {label}
        </span>
      </div>
      <span className="text-sm font-medium pl-5 sm:pl-0" style={{ color: "var(--text-primary)", wordBreak: "break-all" }}>
        {value}
      </span>
    </div>
  )
}

function QuickLink({
  href, icon: Icon, label, description, accent = false,
}: {
  href:         string
  icon:         React.ElementType
  label:        string
  description:  string
  accent?:      boolean
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--bg-subtle)]"
      style={{ borderBottom: "1px solid var(--border)" }}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{
          background: accent ? "var(--accent-light)" : "var(--bg-subtle)",
          color:      accent ? "var(--accent)"        : "var(--text-muted)",
        }}
      >
        <Icon size={15} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-tight" style={{ color: "var(--text-primary)" }}>
          {label}
        </p>
        <p className="text-xs mt-0.5 leading-tight" style={{ color: "var(--text-muted)" }}>
          {description}
        </p>
      </div>
      <ChevronRight size={15} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
    </Link>
  )
}
