"use client"

import { useEffect, useState } from "react"
import { Mail, Users, Send } from "lucide-react"
import { useAdmin } from "@/lib/admin/AdminContext"
import { timeAgo } from "@/lib/utils"

export default function AdminNewsletterPage() {
  const { subscribers, subscribersTotal, subscribersLoading, campaigns, campaignsLoading, fetchSubscribers, fetchCampaigns, sendCampaign } = useAdmin()

  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")
  const [preview, setPreview] = useState("")
  const [sending, setSending] = useState(false)
  const [sendSuccess, setSendSuccess] = useState(false)
  const [sendError, setSendError] = useState("")
  const [activeTab, setActiveTab] = useState<"compose" | "history" | "subscribers">("compose")

  useEffect(() => { fetchSubscribers(); fetchCampaigns() }, [])

  const handleSend = async () => {
    if (!subject.trim() || !body.trim()) { setSendError("Subject and body are required."); return }
    setSending(true); setSendError("")
    try {
      await sendCampaign({ subject: subject.trim(), body: body.trim(), preview_text: preview.trim() || undefined })
      setSendSuccess(true); setSubject(""); setBody(""); setPreview("")
      setTimeout(() => setSendSuccess(false), 4000)
    } catch (err: any) { setSendError(err?.message ?? "Failed to send campaign.") }
    finally { setSending(false) }
  }

  return (
    <div className="space-y-6" style={{ maxWidth: "1024px" }}>
      <div className="flex items-center gap-3 mb-2">
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Newsletter</h1>
        <span className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
          {subscribersTotal} subscribers
        </span>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-xl w-fit" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
        {(["compose", "history", "subscribers"] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className="px-4 py-2 rounded-lg text-xs font-semibold capitalize transition-all"
            style={{ background: activeTab === tab ? "var(--text-primary)" : "transparent", color: activeTab === tab ? "var(--bg)" : "var(--text-muted)" }}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "compose" && (
        <div className="rounded-2xl p-6 space-y-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: "var(--text-muted)" }}>Subject line *</label>
            <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Your newsletter subject\u2026"
              className="w-full text-sm outline-none rounded-xl px-4 py-3" style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: "var(--text-muted)" }}>Preview text</label>
            <input value={preview} onChange={e => setPreview(e.target.value)} placeholder="Short preview shown in email clients\u2026"
              className="w-full text-sm outline-none rounded-xl px-4 py-3" style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: "var(--text-muted)" }}>Email body * (HTML supported)</label>
            <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Write your newsletter content here\u2026" rows={12}
              className="w-full text-sm outline-none rounded-xl px-4 py-3 resize-none font-mono" style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
          </div>
          {sendError && <p className="text-sm" style={{ color: "var(--breaking)" }}>{sendError}</p>}
          {sendSuccess && <p className="text-sm" style={{ color: "#16a34a" }}>{"\u2713"} Campaign sent to {subscribersTotal} subscribers.</p>}
          <div className="flex items-center gap-3">
            <button onClick={handleSend} disabled={sending}
              className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
              style={{ background: "var(--accent)", color: "#fff" }}>
              <Send size={15} />{sending ? "Sending\u2026" : `Send to ${subscribersTotal} subscribers`}
            </button>
          </div>
        </div>
      )}

      {activeTab === "history" && (
        <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)", background: "var(--bg-surface)" }}>
          {campaignsLoading ? (
            <div className="p-4 space-y-3">{[1, 2, 3].map(n => <div key={n} className="skeleton h-12 rounded animate-pulse" />)}</div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-12"><Mail size={28} className="mx-auto mb-3 opacity-30" /><p className="text-sm" style={{ color: "var(--text-muted)" }}>No campaigns sent yet.</p></div>
          ) : campaigns.map((c, i) => (
            <div key={c.id} className="flex items-center gap-4 px-5 py-4" style={{ borderBottom: i < campaigns.length - 1 ? "1px solid var(--border)" : "none" }}>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{c.subject}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{c.sent_count} recipients {"\u00B7"} {c.sent_at ? timeAgo(c.sent_at) : "Pending"}</p>
              </div>
              <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold capitalize"
                style={{ background: c.status === "sent" ? "rgba(22,163,74,0.08)" : "var(--bg-subtle)", color: c.status === "sent" ? "#16a34a" : "var(--text-muted)" }}>
                {c.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === "subscribers" && (
        <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)", background: "var(--bg-surface)" }}>
          {subscribersLoading ? (
            <div className="p-4 space-y-3">{[1, 2, 3, 4, 5].map(n => <div key={n} className="skeleton h-10 rounded animate-pulse" />)}</div>
          ) : subscribers.length === 0 ? (
            <div className="text-center py-12"><Users size={28} className="mx-auto mb-3 opacity-30" /><p className="text-sm" style={{ color: "var(--text-muted)" }}>No subscribers yet.</p></div>
          ) : subscribers.map((s, i) => (
            <div key={s.id} className="flex items-center gap-4 px-5 py-3.5" style={{ borderBottom: i < subscribers.length - 1 ? "1px solid var(--border)" : "none" }}>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{s.full_name ?? s.email}</p>
                {s.full_name && <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{s.email}</p>}
              </div>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{timeAgo(s.created_at)}</span>
              <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold"
                style={{ background: s.is_active && s.is_confirmed ? "rgba(22,163,74,0.08)" : "var(--bg-subtle)", color: s.is_active && s.is_confirmed ? "#16a34a" : "var(--text-muted)" }}>
                {s.is_active && s.is_confirmed ? "active" : s.is_confirmed ? "pending" : "inactive"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
