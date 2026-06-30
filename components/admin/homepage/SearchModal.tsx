"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import Image from "next/image"
import { Search, Loader2 } from "lucide-react"
import { cloudinaryCropUrl } from "@/lib/utils"
import { applyCropStyle } from "@/lib/crop"
import { searchArticles, type SearchArticle } from "@/lib/api/adminHome"

export default function SearchModal({ open, onClose, onSelect }: {
  open: boolean; onClose: () => void; onSelect: (article: SearchArticle) => void
}) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchArticle[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => { if (open) { setQuery(""); setResults([]); setTimeout(() => inputRef.current?.focus(), 100) } }, [open])

  const doSearch = useCallback(async (q: string) => {
    if (q.length < 2) { setResults([]); return }
    setLoading(true)
    try { const res = await searchArticles(q); setResults(res.data) }
    catch { setResults([]) }
    finally { setLoading(false) }
  }, [])

  const handleChange = (val: string) => {
    setQuery(val); clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => doSearch(val), 300)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 p-4"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }} onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }} onClick={e => e.stopPropagation()}>
        <div className="p-4">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
            <Search size={14} style={{ color: "var(--text-muted)" }} />
            <input ref={inputRef} value={query} onChange={e => handleChange(e.target.value)} placeholder="Search articles by title\u2026"
              className="flex-1 bg-transparent outline-none text-sm" style={{ color: "var(--text-primary)" }} />
            {loading && <Loader2 size={13} className="animate-spin" style={{ color: "var(--text-muted)" }} />}
          </div>
        </div>
        <div className="max-h-80 overflow-y-auto px-4 pb-4 space-y-1.5">
          {results.length === 0 && query.length >= 2 && !loading && (
            <p className="text-sm py-4 text-center" style={{ color: "var(--text-muted)" }}>No articles found</p>
          )}
          {results.map(article => (
            <button key={article.id} onClick={() => onSelect(article)}
              className="flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl transition-colors hover:bg-[var(--bg-subtle)]" style={{ border: "1px solid var(--border)" }}>
              <div className="w-14 h-8 rounded flex-shrink-0 overflow-hidden"
                style={{ ...applyCropStyle(article.cover_crop ?? null).container, aspectRatio: "16/9" }}>
                {article.cover_image ? (
                  <Image src={cloudinaryCropUrl(article.cover_image, article.cover_crop ?? null, 112, 63)} alt=""
                    className="w-full h-full object-cover" style={applyCropStyle(article.cover_crop ?? null).img}
                    width={56} height={32} unoptimized sizes="56px" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[8px] font-bold" style={{ background: "var(--bg-subtle)", color: "var(--text-muted)" }}>No img</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{article.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: article.category_color + "20", color: article.category_color }}>{article.category_name}</span>
                  {article.published_at && <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>{new Date(article.published_at).toLocaleDateString()}</span>}
                </div>
              </div>
              <span className="text-xs font-semibold flex-shrink-0" style={{ color: "var(--accent)" }}>Select</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
