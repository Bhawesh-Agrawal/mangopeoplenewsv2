import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { Mail, Phone, ArrowRight } from "lucide-react"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  title: "Our Team",
  description:
    "Meet the team behind Mango People News — students building India's clearest business and financial news platform.",
  alternates: {
    canonical: '/team',
    languages: buildHreflang('/team', siteUrl),
  },
}

const team = [
  {
    name: "Nikuj Kumar Jhanwar",
    role: "Founder & Chief Editor",
    email: "nikunjkumarjhawar@gmail.com",
    phone: "08595250602",
    linkedin: "https://www.linkedin.com/in/nikunjj-jhawar",
    photo: "team/nikunj.jpeg",
    initials: "NK",
  },
  {
    name: "Yashank Rathi",
    role: "Financial Content & Discovery Lead",
    email: "yashankrathi25@gmail.com",
    phone: "9650891869",
    linkedin: "https://www.linkedin.com/in/yashank-rathi",
    photo: "team/yashank.png",
    initials: "YR",
  },
  {
    name: "Bhawesh Agrawal",
    role: "Web Operations Analyst",
    email: "owner@bhaweshagrawal.com.np",
    phone: "9851633632",
    linkedin: "https://www.linkedin.com/in/bhawesh-agrawal/",
    photo: "team/bhawesh.png",
    initials: "BA",
  },
]

function MemberCard({ member }: { member: (typeof team)[0] }) {
  return (
    <div className="flex flex-col">
      <div className="w-full mb-6 overflow-hidden" style={{ aspectRatio: "3 / 4", background: "var(--bg-subtle)" }}>
        {member.photo ? (
          <Image src={member.photo} alt={member.name}
            className="w-full h-full"
            style={{ display: "block", objectFit: "cover", objectPosition: "top center" }}
            width={400} height={533} unoptimized sizes="(max-width: 640px) 100vw, 33vw" />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-display font-black select-none"
            style={{ color: "var(--accent)", fontSize: "48px" }}>
            {member.initials}
          </div>
        )}
      </div>

      <h3 className="font-display font-black mb-1"
        style={{ fontSize: "20px", lineHeight: "1.3", letterSpacing: "-0.01em", color: "var(--text-primary)" }}>
        {member.name}
      </h3>

      <p className="mb-5" style={{ fontSize: "13px", color: "var(--accent)", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>
        {member.role}
      </p>

      <ul className="space-y-2.5">
        <li>
          <a href={`mailto:${member.email}`}
            className="flex items-center gap-2.5 hover:opacity-60 transition-opacity"
            style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            <Mail size={13} style={{ color: "var(--accent)", flexShrink: 0 }} />
            {member.email}
          </a>
        </li>
        <li>
          <a href={`tel:${member.phone}`}
            className="flex items-center gap-2.5 hover:opacity-60 transition-opacity"
            style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            <Phone size={13} style={{ color: "var(--accent)", flexShrink: 0 }} />
            {member.phone}
          </a>
        </li>
        <li>
          <a href={member.linkedin} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2.5 hover:opacity-60 transition-opacity"
            style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" style={{ color: "var(--accent)", flexShrink: 0 }}>
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            LinkedIn
          </a>
        </li>
      </ul>
    </div>
  )
}

export default function TeamPage() {
  return (
    <main className="w-full max-w-6xl mx-auto px-8 md:px-16 py-16 md:py-24">
      <div className="mb-16">
        <span className="block mb-4" style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--accent)" }}>
          The Team
        </span>
        <h1 className="font-display font-black mb-5" style={{ fontSize: "clamp(36px, 5vw, 60px)", lineHeight: "1.1", letterSpacing: "-0.02em", color: "var(--text-primary)" }}>
          The people behind{" "}<span style={{ color: "var(--accent)" }}>Mango People.</span>
        </h1>
        <p style={{ fontSize: "17px", lineHeight: "1.7", color: "var(--text-secondary)", maxWidth: "52ch" }}>
          A small team of students building the news platform they always wanted to read — honest, clear, and written for the aam aadmi.
        </p>
      </div>

      <div className="mb-16" style={{ height: "1px", background: "var(--border)" }} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-12 lg:gap-16 mb-20">
        {team.map(member => (
          <MemberCard key={member.name} member={member} />
        ))}
      </div>

      <div className="pt-10 flex flex-wrap gap-3" style={{ borderTop: "1px solid var(--border)" }}>
        <Link href="/contact" className="btn-accent text-sm h-10 px-5 inline-flex items-center gap-2">
          Get in touch <ArrowRight size={14} />
        </Link>
        <Link href="/about" className="btn-ghost text-sm h-10 px-5 inline-flex items-center gap-2">
          About us
        </Link>
      </div>
    </main>
  )
}
