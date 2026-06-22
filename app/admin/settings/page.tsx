"use client"

import { useState, useEffect } from "react"
import { useAdmin, type SiteSettings } from "@/lib/admin/AdminContext"

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: "var(--text-muted)" }}>{title}</p>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-semibold block mb-1.5" style={{ color: "var(--text-secondary)" }}>{label}</label>
      {children}
    </div>
  )
}

function Toggle({ label, description, value, onChange, danger = false }: {
  label: string; description: string; value: boolean; onChange: (v: boolean) => void; danger?: boolean
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium" style={{ color: danger ? "var(--breaking)" : "var(--text-primary)" }}>{label}</p>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{description}</p>
      </div>
      <button onClick={() => onChange(!value)} className="flex-shrink-0 relative w-11 h-6 rounded-full transition-all duration-200"
        style={{ background: value ? (danger ? "var(--breaking)" : "var(--accent)") : "var(--border)" }}
        role="switch" aria-checked={value}>
        <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200"
          style={{ transform: value ? "translateX(20px)" : "translateX(0)" }} />
      </button>
    </div>
  )
}

export default function AdminSettingsPage() {
  const { settings, settingsLoading, settingsError, fetchSettings, updateSettings } = useAdmin()

  const [form, setForm] = useState<Partial<SiteSettings>>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveErr, setSaveErr] = useState("")

  useEffect(() => { fetchSettings() }, [])
  useEffect(() => { if (settings) setForm(settings) }, [settings])

  const handleSave = async () => {
    setSaving(true); setSaveErr("")
    try { await updateSettings(form); setSaved(true); setTimeout(() => setSaved(false), 3000) }
    catch (err: any) { setSaveErr(err?.message ?? "Save failed.") }
    finally { setSaving(false) }
  }

  const set = (key: keyof SiteSettings, value: any) => setForm(prev => ({ ...prev, [key]: value }))

  if (settingsLoading) {
    return <div className="space-y-4 max-w-2xl animate-pulse">{[1, 2, 3, 4].map(n => <div key={n} className="skeleton h-12 rounded-xl" />)}</div>
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Settings</h1>

      {settingsError && (
        <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "rgba(185,28,28,0.06)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.15)" }}>
          {settingsError}
        </div>
      )}

      <div className="rounded-2xl p-6 space-y-6" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
        <Section title="Site identity">
          <Field label="Site name">
            <input value={form.site_name ?? ""} onChange={e => set("site_name", e.target.value)}
              className="w-full text-sm outline-none rounded-xl px-4 py-2.5" style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
          </Field>
          <Field label="Tagline">
            <input value={form.site_tagline ?? ""} onChange={e => set("site_tagline", e.target.value)}
              className="w-full text-sm outline-none rounded-xl px-4 py-2.5" style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
          </Field>
          <Field label="Contact email">
            <input value={form.site_email ?? ""} onChange={e => set("site_email", e.target.value)}
              className="w-full text-sm outline-none rounded-xl px-4 py-2.5" style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
          </Field>
        </Section>

        <div style={{ height: "1px", background: "var(--border)" }} />

        <Section title="Features">
          <Toggle label="Allow new registrations" description="Let users sign up for new accounts" value={form.allow_registration ?? true} onChange={v => set("allow_registration", v)} />
          <Toggle label="Allow comments" description="Let readers comment on articles" value={form.allow_comments ?? true} onChange={v => set("allow_comments", v)} />
          <Toggle label="Comment moderation" description="Hold new comments for review before publishing" value={form.require_moderation ?? false} onChange={v => set("require_moderation", v)} />
        </Section>

        <div style={{ height: "1px", background: "var(--border)" }} />

        <Section title="Danger zone">
          <Toggle label="Maintenance mode" description="Show a maintenance page to all visitors" value={form.maintenance_mode ?? false} onChange={v => set("maintenance_mode", v)} danger />
        </Section>

        {saveErr && <p className="text-sm" style={{ color: "var(--breaking)" }}>{saveErr}</p>}
        {saved && <p className="text-sm" style={{ color: "#16a34a" }}>{"\u2713"} Settings saved.</p>}

        <button onClick={handleSave} disabled={saving}
          className="px-6 py-3 rounded-xl text-sm font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
          style={{ background: "var(--accent)", color: "#fff" }}>
          {saving ? "Saving\u2026" : "Save settings"}
        </button>
      </div>
    </div>
  )
}
