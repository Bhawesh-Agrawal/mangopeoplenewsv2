"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useCategories } from "@/lib/categories/CategoriesProvider"

const LINKS: Record<string, { label: string; href: string; external?: boolean }[]> = {
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Our Team", href: "/team" },
    { label: "Contact", href: "/contact" },
    { label: "Advertise", href: "/advertise" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Use", href: "/terms" },
    { label: "Disclaimer", href: "/disclaimer" },
    { label: "Sitemap", href: "/sitemap.xml" },
  ],
}

export default function Footer() {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle")
  const [message, setMessage] = useState("")

  const { categories, loading: categoriesLoading } = useCategories()

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setStatus("loading")
    try {
      const res = await fetch("/api/backend/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify({ email, source: "footer" }),
      })
      const json = await res.json()
      setStatus("done")
      setMessage(json.message)
      setEmail("")
    } catch {
      setStatus("error")
      setMessage("Something went wrong. Please try again.")
    }
  }

  return (
    <footer style={{ background: "var(--bg-surface)", borderTop: "1px solid var(--border)" }}>
      <div className="py-10" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="page-container">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <p className="section-label">Newsletter</p>
            <h2 className="font-display text-3xl md:text-4xl font-black tracking-tight leading-tight" style={{ color: "var(--text-primary)" }}>
              STAY AHEAD OF THE MARKET
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Get India's top business, markets and economy stories delivered to your inbox every morning.
            </p>

            {status === "done" ? (
              <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
                style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                ✓ {message || "Check your email to confirm!"}
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto w-full px-4 sm:px-0">
                <label htmlFor="footer-email" className="sr-only">Email address for newsletter</label>
                <input id="footer-email" type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="Your email address" required
                  className="w-full px-4 h-11 rounded-xl text-sm outline-none transition-all duration-200"
                  style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
                  onFocus={e => { e.currentTarget.style.borderColor = "var(--accent)" }}
                  onBlur={e => { e.currentTarget.style.borderColor = "var(--border)" }} />
                <button type="submit" disabled={status === "loading"}
                  className="btn-accent w-full sm:w-auto h-11 px-6 text-sm flex-shrink-0 disabled:opacity-60">
                  {status === "loading" ? "Joining…" : "Subscribe"}
                </button>
              </form>
            )}

            {status === "error" && <p className="text-xs" style={{ color: "var(--breaking)" }}>{message}</p>}
            <p className="text-xs" style={{ color: "var(--text-faint)" }}>No spam. Unsubscribe anytime.</p>
          </div>
        </div>
      </div>

      <div className="py-10">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1 space-y-3">
              <Link href="/" className="flex items-center gap-3">
                <span className="relative block h-9 w-9">
                  <Image src="/logo.png" alt="" fill sizes="72px" className="object-contain" />
                </span>
                <div className="leading-none">
                  <div className="font-display text-lg font-black tracking-tight leading-none" style={{ color: "var(--text-primary)" }}>
                    MANGO PEOPLE
                  </div>
                  <div className="text-[9px] font-bold tracking-[0.14em] uppercase mt-0.5" style={{ color: "var(--accent)" }}>
                    News for Every Indian
                  </div>
                </div>
              </Link>
              <p className="text-xs leading-relaxed max-w-xs" style={{ color: "var(--text-secondary)" }}>
                Trusted business and financial news for India's 1.4 billion people. Clear, fast, unbiased.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="section-label">Coverage</h3>
              <ul className="space-y-2">
                {categoriesLoading
                  ? Array(5).fill(null).map((_, i) => (
                      <li key={i}><div className="skeleton h-3 w-24 rounded" /></li>
                    ))
                  : categories.map(cat => (
                      <li key={cat.id}>
                        <Link href={`/category/${cat.slug}`}
                          className="text-xs transition-colors duration-150 hover:text-[var(--accent)]"
                          style={{ color: "var(--text-secondary)" }}>
                          {cat.name}
                        </Link>
                      </li>
                    ))}
              </ul>
            </div>

            {Object.entries(LINKS).map(([heading, links]) => (
              <div key={heading} className="space-y-3">
                <h3 className="section-label">{heading}</h3>
                <ul className="space-y-2">
                  {links.map(link => (
                    <li key={link.label}>
                      {link.external ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer"
                          className="text-xs transition-colors duration-150 hover:text-[var(--accent)]"
                          style={{ color: "var(--text-secondary)" }}>
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href}
                          className="text-xs transition-colors duration-150 hover:text-[var(--accent)]"
                          style={{ color: "var(--text-secondary)" }}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

        </div>
      </div>
      <div style={{ borderTop: "1px solid var(--border)" }}>
        <div className="page-container">
          <div className="h-12 flex items-center justify-between">
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              © {new Date().getFullYear()} Mango People News. All rights reserved.
            </p>
            <p className="text-xs hidden sm:block" style={{ color: "var(--text-faint)" }}>
              Market data delayed by at least 15 min. Not investment advice.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
