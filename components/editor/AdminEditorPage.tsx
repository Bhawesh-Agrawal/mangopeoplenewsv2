"use client"

import {
  useState, useEffect, useRef, useCallback, useReducer,
} from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  useEditor, EditorContent, type Editor,
} from "@tiptap/react"
import { useFocusTrap } from "@/hooks/useFocusTrap"
import StarterKit           from "@tiptap/starter-kit"
import ImageExtension       from "@tiptap/extension-image"
import Placeholder          from "@tiptap/extension-placeholder"
import CharacterCount       from "@tiptap/extension-character-count"
import ArticleMentionExtension, { setPreselectedText } from "./mentionNode"
import ExternalLinkExtension, { setExternalLinkPreselectedText } from "./externalLinkNode"
import LinkExtension        from "@tiptap/extension-link"
import ContentEmbedNode, { type ContentEmbedAttrs } from "./ContentEmbedNode"
import ContentEmbedSuggestion from "./ContentEmbedSuggestion"
import ContentEmbedPickerModal from "./ContentEmbedPickerModal"

import {
  Bold, Italic, UnderlineIcon, Heading2, Heading3,
  Quote, List, ListOrdered, Link as LinkIcon, ExternalLink, Search,
  ImageIcon, Minus, Undo, Redo, Lock, Unlock,
  ChevronDown, ChevronUp, Upload, X, Save,
  Globe, AlertTriangle, Loader2, Eye, Trash2,
  ArrowLeft, Zap, Star, RefreshCw, ShieldAlert, CheckCircle2,
  Clock, Archive, Unlink, Film, Video, Play, Link2,
} from "lucide-react"

import { useAuth } from "@/lib/auth/AuthContext"

import CoverImageEditor, { DEFAULT_CROP, type CoverCrop } from "@/components/editor/CoverImageEditor"

import {
  uploadVideoFile,
  uploadThumbnailFile,
  createVideoArticle,
  updateVideoArticle,
} from "@/lib/api/videos"

import {
  detectVideoProvider,
  getVideoThumbnail,
  formatDuration,
  convertToEmbedUrl,
  isIframeProvider,
} from "@/lib/videoUtils"

import type { VideoProvider } from "@/lib/videoUtils"

interface Category { id: string; name: string; slug: string; color: string }

interface ArticleForm {
  title:            string
  subtitle:         string
  slug:             string
  body:             string
  excerpt:          string
  category_id:      string
  cover_image:      string
  cover_crop:       CoverCrop
  status:           "draft" | "published" | "archived" | "review"
  is_featured:      boolean
  is_breaking:      boolean
  meta_title:       string
  meta_description: string
  tag_ids:          string[]
}

interface VideoForm extends ArticleForm {
  video_type:       "uploaded" | "embedded" | ""
  video_url:        string
  video_public_id:  string
  video_provider:   string
  video_duration:   number
  linked_article_id: string
}

type EditorMode = "article" | "video"

type Action =
  | { type: "SET_FIELD"; field: keyof VideoForm; value: any }
  | { type: "LOAD"; payload: Partial<VideoForm> }
  | { type: "RESET_DIRTY" }

interface State {
  form:  VideoForm
  dirty: boolean
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

const INITIAL_FORM: VideoForm = {
  title: "", subtitle: "", slug: "", body: "", excerpt: "",
  category_id: "", cover_image: "",
  cover_crop: { ...DEFAULT_CROP },
  status: "draft", is_featured: false, is_breaking: false,
  meta_title: "", meta_description: "", tag_ids: [],
  video_type: "", video_url: "", video_public_id: "",
  video_provider: "", video_duration: 0,
  linked_article_id: "",
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_FIELD":
      return { form: { ...state.form, [action.field]: action.value }, dirty: true }
    case "LOAD":
      return { form: { ...INITIAL_FORM, ...action.payload }, dirty: false }
    case "RESET_DIRTY":
      return { ...state, dirty: false }
    default:
      return state
  }
}

async function apiFetch<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/backend${input}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const err = new Error(body?.message ?? `Request failed: ${res.status}`) as Error & { status: number; data: unknown }
    err.status = res.status
    err.data = body
    throw err
  }
  return res.json()
}

function ToolBtn({
  onClick, active = false, disabled = false, title, children,
}: {
  onClick:   () => void
  active?:   boolean
  disabled?: boolean
  title:     string
  children:  React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="p-1.5 rounded-lg transition-all disabled:opacity-30"
      style={{
        background: active ? "var(--accent-light)" : "transparent",
        color:      active ? "var(--accent)"        : "var(--text-secondary)",
      }}
    >
      {children}
    </button>
  )
}

function Toolbar({
  editor,
  onImageUpload,
  imageUploading,
  onEmbedClick,
}: {
  editor:         Editor
  onImageUpload:  (file: File) => Promise<void>
  imageUploading: boolean
  onEmbedClick:   () => void
}) {
  const imgInputRef = useRef<HTMLInputElement>(null)

  const setLink = () => {
    const prev = editor.getAttributes("link").href ?? ""
    const url  = window.prompt("Enter URL", prev)
    if (url === null) return
    if (url === "") { editor.chain().focus().extendMarkRange("link").unsetLink().run(); return }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run()
  }

  const sep = (
    <span
      className="w-px h-5 mx-0.5 flex-shrink-0"
      style={{ background: "var(--border)" }}
    />
  )

  return (
    <div
      className="flex flex-wrap items-center gap-0.5 px-3 py-2 rounded-xl mb-3"
      style={{
        background: "var(--bg-subtle)",
        border:     "1px solid var(--border)",
        position:   "sticky",
        top:        "4rem",
        zIndex:     10,
      }}
    >
      <ToolBtn onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo"><Undo size={14} /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo"><Redo size={14} /></ToolBtn>
      {sep}
      <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()}      active={editor.isActive("bold")}      title="Bold"><Bold size={14} /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()}    active={editor.isActive("italic")}    title="Italic"><Italic size={14} /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Underline"><UnderlineIcon size={14} /></ToolBtn>
      {sep}
      <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} title="Heading 2"><Heading2 size={14} /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })} title="Heading 3"><Heading3 size={14} /></ToolBtn>
      {sep}
      <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()}  active={editor.isActive("blockquote")}  title="Blockquote"><Quote size={14} /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()}  active={editor.isActive("bulletList")}  title="Bullet list"><List size={14} /></ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Ordered list"><ListOrdered size={14} /></ToolBtn>
      {sep}
      <ToolBtn onClick={setLink} active={editor.isActive("link")} title="Link"><LinkIcon size={14} /></ToolBtn>
      {editor.isActive("link") && (
        <ToolBtn onClick={() => editor.chain().focus().unsetMark("link").run()} title="Unlink"><Unlink size={14} /></ToolBtn>
      )}
      <ToolBtn
        onClick={() => {
          const { from, to } = editor.state.selection
          const selectedText = from !== to
            ? editor.state.doc.textBetween(from, to)
            : ""
          if (selectedText) setPreselectedText(selectedText)
          editor.chain().focus().insertContent("@").run()
        }}
        title="Link to article"
      >
        <LinkIcon size={14} style={{ color: "#10b981" }} />
      </ToolBtn>
      <ToolBtn
        onClick={() => {
          const { from, to } = editor.state.selection
          const selectedText = from !== to
            ? editor.state.doc.textBetween(from, to)
            : ""
          if (selectedText) setExternalLinkPreselectedText(selectedText)
          editor.chain().focus().insertContent("*").run()
        }}
        title="External link (nofollow)"
      >
        <ExternalLink size={14} style={{ color: "#6366f1" }} />
      </ToolBtn>
      <ToolBtn
        onClick={() => !imageUploading && imgInputRef.current?.click()}
        disabled={imageUploading}
        title={imageUploading ? "Uploading image…" : "Upload image to article"}
      >
        {imageUploading
          ? <Loader2 size={14} className="animate-spin" />
          : <ImageIcon size={14} />
        }
      </ToolBtn>
      <ToolBtn onClick={onEmbedClick} title="Embed video or story (/embed)">
        <Film size={14} style={{ color: "#8b5cf6" }} />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal rule"><Minus size={14} /></ToolBtn>
      <input
        ref={imgInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={async e => {
          const f = e.target.files?.[0]
          if (f) await onImageUpload(f)
          e.target.value = ""
        }}
      />
    </div>
  )
}

function ReviewReadOnlyView({
  form,
  onBack,
}: {
  form:   VideoForm
  onBack: () => void
}) {
  const coverCrop = { ...DEFAULT_CROP, ...(form.cover_crop ?? {}) }

  return (
    <div style={{ color: "var(--text-primary)" }}>
      <button
        onClick={onBack}
        className="flex items-center gap-2 mb-5 text-sm font-medium transition-opacity hover:opacity-70"
        style={{ color: "var(--text-muted)" }}
      >
        <ArrowLeft size={15} /> Back to editor
      </button>

      <div
        className="flex items-start gap-3 px-4 py-3.5 rounded-xl mb-6 text-sm"
        style={{
          background: "rgba(217,119,6,0.08)",
          border:     "1px solid rgba(217,119,6,0.22)",
          color:      "#92400e",
        }}
      >
        <Clock size={16} className="flex-shrink-0 mt-0.5" style={{ color: "#d97706" }} />
        <div>
          <p className="font-semibold" style={{ color: "#d97706" }}>
            {form.video_type ? "Video article" : "Article"} is under review
          </p>
          <p className="text-xs mt-0.5 leading-relaxed">
            This content has been submitted and is awaiting editor approval.
            Editing is locked until a decision is made. You&apos;ll be able to edit
            again if changes are requested.
          </p>
        </div>
      </div>

      <div
        className="rounded-2xl p-6 sm:p-8 max-w-3xl"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          {form.is_breaking && (
            <span
              className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md"
              style={{ background: "var(--breaking)", color: "#fff" }}
            >Breaking</span>
          )}
          {form.is_featured && (
            <span
              className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md"
              style={{ background: "var(--accent-light)", color: "var(--accent)" }}
            >Featured</span>
          )}
          {form.video_type && (
            <span
              className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md"
              style={{ background: "rgba(99,102,241,0.12)", color: "#6366f1" }}
            >Video</span>
          )}
          <span
            className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md"
            style={{ background: "rgba(217,119,6,0.10)", color: "#d97706" }}
          >
            In Review
          </span>
        </div>

        {form.video_type === "uploaded" && form.video_url && (
          <div className="mb-6 rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
            <video
              src={form.video_url}
              controls
              className="w-full h-full object-cover"
              poster={form.cover_image || undefined}
            />
          </div>
        )}

        {form.video_type === "embedded" && form.video_url && (
          <div className="mb-6 rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
            <iframe
              src={form.video_url}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        {form.cover_image && !form.video_type && (
          <div
            className="rounded-xl overflow-hidden mb-6"
            style={{ aspectRatio: "16/9" }}
          >
            <img
              src={form.cover_image}
              alt="Cover"
              width={1280}
              height={720}
              style={{
                width:           "100%",
                height:          "100%",
                objectFit:       "cover",
                objectPosition:  `${coverCrop.x}% ${coverCrop.y}%`,
                transform:       `scale(${coverCrop.zoom})`,
                transformOrigin: `${coverCrop.x}% ${coverCrop.y}%`,
              }}
            />
          </div>
        )}

        <h1
          className="text-2xl sm:text-3xl font-black leading-tight mb-2"
          style={{ color: "var(--text-primary)" }}
        >
          {form.title || <span style={{ opacity: 0.3 }}>Untitled</span>}
        </h1>

        {form.subtitle && (
          <p className="text-base mb-5" style={{ color: "var(--text-secondary)" }}>
            {form.subtitle}
          </p>
        )}

        {form.excerpt && (
          <p
            className="text-sm leading-relaxed mb-6 px-4 py-3 rounded-xl italic"
            style={{
              color:      "var(--text-secondary)",
              background: "var(--bg-subtle)",
              borderLeft: "3px solid var(--accent)",
            }}
          >
            {form.excerpt}
          </p>
        )}

        <div className="prose prose-sm max-w-none" style={{ color: "var(--text-primary)" }}>
          <style>{`
            .prose h2 { font-size: 1.4rem; font-weight: 800; margin: 1.5em 0 0.5em; color: var(--text-primary); }
            .prose h3 { font-size: 1.1rem; font-weight: 700; margin: 1.2em 0 0.4em; color: var(--text-primary); }
            .prose blockquote { border-left: 3px solid var(--accent); padding-left: 1rem; margin: 1.2em 0; color: var(--text-secondary); font-style: italic; }
            .prose a { color: var(--accent); text-decoration: underline; }
            .prose a.mention-article { color: var(--accent); background: var(--accent-light); padding: 1px 6px; border-radius: 4px; text-decoration: underline; text-underline-offset: 2px; font-weight: 500; }
            .prose a.external-link { color: var(--accent); text-decoration: underline; text-underline-offset: 2px; font-weight: 500; }
            .prose ul { padding-left: 1.5rem; margin: 0.8em 0; list-style: disc; }
            .prose ol { padding-left: 1.5rem; margin: 0.8em 0; list-style: decimal; }
            .prose li { display: list-item; margin: 0.3em 0; }
            .prose hr { border-color: var(--border); margin: 1.5em 0; }
            .prose img { max-width: 100%; border-radius: 10px; margin: 1em 0; }
            .prose code { background: var(--bg-subtle); padding: 0.1em 0.4em; border-radius: 4px; font-size: 0.85em; }
            .prose pre { background: var(--bg-subtle); padding: 1em; border-radius: 8px; overflow-x: auto; }
            .prose p { margin: 0.8em 0; line-height: 1.75; font-size: 15px; }
          `}</style>
          <div dangerouslySetInnerHTML={{ __html: form.body }} />
        </div>
      </div>
    </div>
  )
}

interface AdminEditorPageProps {
  id?: string
}

export default function AdminEditorPage({ id }: AdminEditorPageProps) {
  const router = useRouter()
  const { user } = useAuth()

  const activeId = id && id !== "new" ? id : undefined
  const isNew        = !activeId
  const isEditorPlus = user?.role === "editor" || user?.role === "super_admin"
  const isAuthor     = user?.role === "author"
  const canDelete    = !isNew

  const [{ form, dirty }, dispatch] = useReducer(reducer, { form: INITIAL_FORM, dirty: false })
  const formCoverCrop = { ...DEFAULT_CROP, ...(form.cover_crop ?? {}) }

  const [mode,              setMode]              = useState<EditorMode>("article")
  const [loadingArticle,    setLoadingArticle]    = useState(!isNew)
  const [loadError,         setLoadError]         = useState("")
  const [saving,            setSaving]            = useState(false)
  const [saveStatus,        setSaveStatus]        = useState<"idle" | "saving" | "saved" | "error">("idle")
  const [saveError,         setSaveError]         = useState("")

  const [categories,        setCategories]        = useState<Category[]>([])
  const [coverUploading,    setCoverUploading]    = useState(false)
  const [coverError,        setCoverError]        = useState("")
  const [coverWarning,      setCoverWarning]      = useState("")
  const [imageUploading,    setImageUploading]    = useState(false)
  const [imageError,        setImageError]        = useState("")

  const [slugLocked,        setSlugLocked]        = useState(!isNew)
  const [seoOpen,           setSeoOpen]           = useState(false)
  const [dangerOpen,        setDangerOpen]        = useState(false)
  const [deleting,          setDeleting]          = useState(false)
  const [deleteError,       setDeleteError]       = useState("")
  const [dragOver,          setDragOver]          = useState(false)
  const [editorDragOver,    setEditorDragOver]    = useState(false)
  const [validationErrors,  setValidationErrors]  = useState<string[]>([])

  const [videoUploading,    setVideoUploading]    = useState(false)
  const [videoProgress,     setVideoProgress]     = useState(0)
  const [videoError,        setVideoError]        = useState("")
  const [thumbnailUploading, setThumbnailUploading] = useState(false)
  const [thumbnailError,    setThumbnailError]    = useState("")

  const [embedPickerOpen,   setEmbedPickerOpen]   = useState(false)
  const [embedSuggestionOpen, setEmbedSuggestionOpen] = useState(false)
  const [embedPickerItem,   setEmbedPickerItem]   = useState<any>(null)
  const [replaceNodePos,    setReplaceNodePos]    = useState<number | null>(null)

  const [articleSearchQuery, setArticleSearchQuery] = useState("")
  const [articleSearchResults, setArticleSearchResults] = useState<any[]>([])
  const [articleSearchLoading, setArticleSearchLoading] = useState(false)
  const [linkedVideos, setLinkedVideos] = useState<any[]>([])

  const coverInputRef       = useRef<HTMLInputElement>(null)
  const videoInputRef       = useRef<HTMLInputElement>(null)
  const thumbnailInputRef   = useRef<HTMLInputElement>(null)
  const articleId           = useRef<string | null>(activeId ?? null)
  const saveInFlight        = useRef(false)
  const formRef             = useRef<VideoForm>(form)
  const dirtyRef            = useRef(dirty)
  const publishModalRef     = useRef<HTMLDivElement>(null)
  const publishTriggerRef   = useRef<HTMLButtonElement>(null)

  useEffect(() => { formRef.current  = form  }, [form])
  useEffect(() => { dirtyRef.current = dirty }, [dirty])

  useEffect(() => {
    if (validationErrors.length > 0) setValidationErrors([])
  }, [form])

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return
      e.preventDefault()
      e.returnValue = ""
    }
    window.addEventListener("beforeunload", handler)
    return () => window.removeEventListener("beforeunload", handler)
  }, [])

  useEffect(() => {
    const handler = (e: CustomEvent) => {
      setReplaceNodePos(e.detail?.pos ?? null)
      setEmbedPickerItem(null)
      setEmbedSuggestionOpen(true)
    }
    window.addEventListener("embed:replace", handler as EventListener)
    return () => window.removeEventListener("embed:replace", handler as EventListener)
  }, [])

  const articleSearchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (!articleSearchQuery.trim()) {
      setArticleSearchResults([])
      return
    }
    if (articleSearchTimeout.current) clearTimeout(articleSearchTimeout.current)
    articleSearchTimeout.current = setTimeout(async () => {
      setArticleSearchLoading(true)
      try {
        const res = await apiFetch<any>(`/articles?search=${encodeURIComponent(articleSearchQuery)}&limit=8`)
        setArticleSearchResults(res?.data ?? [])
      } catch {
        setArticleSearchResults([])
      } finally {
        setArticleSearchLoading(false)
      }
    }, 300)
    return () => { if (articleSearchTimeout.current) clearTimeout(articleSearchTimeout.current) }
  }, [articleSearchQuery])

  useEffect(() => {
    if (mode !== "article" || !activeId || isNew) {
      setLinkedVideos([])
      return
    }
    apiFetch<any>(`/articles/${activeId}/linked-videos`)
      .then(res => setLinkedVideos(res?.data ?? []))
      .catch(() => setLinkedVideos([]))
  }, [mode, activeId, isNew])

  const safeNavigate = useCallback((to: string) => {
    if (dirtyRef.current && !window.confirm("You have unsaved changes. Leave anyway?")) return
    router.push(to)
  }, [router])

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      LinkExtension.extend({
        addKeyboardShortcuts() {
          return {
            Escape: () => {
              if (this.editor.isActive("link")) {
                this.editor.chain().focus().unsetMark("link").run()
                return true
              }
              return false
            },
            "Mod-Shift-u": () => {
              if (this.editor.isActive("link")) {
                this.editor.chain().focus().unsetMark("link").run()
                return true
              }
              return false
            },
          }
        },
      }).configure({
        openOnClick: false,
      }),
      ImageExtension,
      ArticleMentionExtension,
      ExternalLinkExtension,
      ContentEmbedNode,
      Placeholder.configure({ placeholder: "Start writing your article…" }),
      CharacterCount,
    ],
    content: "",
    onUpdate: ({ editor }) => {
      dispatch({ type: "SET_FIELD", field: "body", value: editor.getHTML() })

      const { state } = editor
      const { from } = state.selection
      const textBefore = state.doc.textBetween(Math.max(0, from - 7), from, "\n")
      if (textBefore === "/embed") {
        const deleteFrom = from - 7
        editor.chain().focus().deleteRange({ from: deleteFrom, to: from }).run()
        setEmbedSuggestionOpen(true)
      }
    },
  })

  useEffect(() => {
    apiFetch("/categories")
      .then((r: any) => setCategories(r?.data ?? []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (isNew) return
    setLoadingArticle(true)

    const loadArticle = (a: any) => {
      const isVideo = !!(a.video_type && a.video_url)
      if (isVideo) setMode("video")
      dispatch({
        type: "LOAD",
        payload: {
          title:            a.title            ?? "",
          subtitle:         a.subtitle         ?? "",
          slug:             a.slug             ?? "",
          body:             a.body             ?? "",
          excerpt:          a.excerpt          ?? "",
          category_id:      a.category_id      ?? "",
          cover_image:      a.cover_image      ?? "",
          cover_crop:       a.cover_crop && typeof a.cover_crop === "object"
            ? { ...DEFAULT_CROP, ...a.cover_crop }
            : { ...DEFAULT_CROP },
          status:           a.status           ?? "draft",
          is_featured:      a.is_featured      ?? false,
          is_breaking:      a.is_breaking      ?? false,
          meta_title:       a.meta_title       ?? "",
          meta_description: a.meta_description ?? "",
          tag_ids:          a.tag_ids          ?? [],
          video_type:       a.video_type       ?? "",
          video_url:        a.video_url        ?? "",
          video_public_id:  a.video_public_id  ?? "",
          video_provider:   a.video_provider   ?? "",
          video_duration:   a.video_duration   ?? 0,
          linked_article_id: a.linked_article_id ?? "",
        },
      })
      editor?.commands.setContent(a.body ?? "")
    }

    apiFetch(`/articles/admin/${activeId}`)
      .then((r: any) => {
        loadArticle(r?.data ?? r)
      })
      .catch(async (articleErr: any) => {
        if (articleErr?.status === 404) {
          try {
            const r: any = await apiFetch(`/videos/admin/${activeId}`)
            loadArticle(r?.data ?? r)
            return
          } catch (videoErr: any) {
            setLoadError(
              videoErr?.status === 403
                ? "You don't have permission to edit this video."
                : "Article or video not found."
            )
            return
          }
        }
        setLoadError(
          articleErr?.status === 403
            ? "You don't have permission to edit this article."
            : articleErr?.message ?? "Failed to load article."
        )
      })
      .finally(() => setLoadingArticle(false))
  }, [activeId, isNew, editor])

  const bodyInitialised = useRef(false)
  useEffect(() => {
    if (bodyInitialised.current) return
    if (form.body && editor) {
      setTimeout(() => {
        if (!editor.isDestroyed) {
          editor.commands.setContent(form.body)
        }
      }, 0)
      bodyInitialised.current = true
    }
  }, [form.body, editor])

  const lsKey = `mpn_draft_${isNew ? "new" : (activeId ?? "new")}`
  const [showDraftBanner, setShowDraftBanner] = useState(false)
  const [localDraft,      setLocalDraft]      = useState<VideoForm | null>(null)

  useEffect(() => {
    if (!isNew) return
    try {
      const raw = localStorage.getItem(lsKey)
      if (!raw) return
      const saved: VideoForm = JSON.parse(raw)
      if (saved.title || saved.body) { setLocalDraft(saved); setShowDraftBanner(true) }
    } catch {}
  }, [lsKey, isNew])

  const restoreLocalDraft = () => {
    if (!localDraft) return
    dispatch({ type: "LOAD", payload: localDraft })
    editor?.commands.setContent(localDraft.body || "")
    if (localDraft.video_type) setMode("video")
    setShowDraftBanner(false)
    setLocalDraft(null)
  }

  const dismissLocalDraft = () => {
    localStorage.removeItem(lsKey)
    setShowDraftBanner(false)
    setLocalDraft(null)
  }

  const clearLocalDraft = useCallback(() => {
    try { localStorage.removeItem(lsKey) } catch {}
  }, [lsKey])

  useEffect(() => {
    const timer = setInterval(async () => {
      if (!dirtyRef.current)    return
      if (saveInFlight.current) return
      if (formRef.current.status === "review") return

      try { localStorage.setItem(lsKey, JSON.stringify(formRef.current)) } catch {}
      if (!articleId.current) return

      saveInFlight.current = true
      try {
        const formData = { ...formRef.current }
        const formStatus = ["published", "archived"].includes(formData.status) ? formData.status : "draft"
        
        if (formData.video_type === "uploaded" || formData.video_type === "embedded") {
          const videoData: Record<string, any> = { ...formData, status: formStatus }
          if (!videoData.video_duration) delete videoData.video_duration
          await updateVideoArticle(articleId.current, videoData)
        } else {
          await apiFetch(`/articles/${articleId.current}`, {
            method: "PUT",
            body: JSON.stringify({
              ...formData,
              status: formStatus,
            }),
          })
        }
        dispatch({ type: "RESET_DIRTY" })
        clearLocalDraft()
        setSaveStatus("saved")
        setTimeout(() => setSaveStatus("idle"), 3000)
      } catch {
      } finally {
        saveInFlight.current = false
      }
    }, 15_000)
    return () => clearInterval(timer)
  }, [lsKey, clearLocalDraft])

  const handleTitleChange = (val: string) => {
    dispatch({ type: "SET_FIELD", field: "title", value: val })
    if (!slugLocked) {
      dispatch({ type: "SET_FIELD", field: "slug", value: generateSlug(val) })
    }
  }

  const validateForPublish = useCallback((): string[] => {
    const errors: string[] = []
    if (!form.title.trim())        errors.push("Title is required.")
    if (form.title.length > 200)   errors.push("Title must be under 200 characters.")
    if (!form.slug.trim())         errors.push("URL slug is required.")
    if (!form.category_id)         errors.push("Category must be selected.")
    if (mode === "video") {
      if (!form.video_url)         errors.push("Video URL is required.")
      if (!form.video_type)        errors.push("Video type (upload or embed) must be selected.")
    } else {
      if (!form.cover_image)       errors.push("Cover image must be uploaded.")
      if (!editor || editor.getText().trim().length === 0)
                                      errors.push("Article body content is required.")
    }
    return errors
  }, [form, editor, mode])

  const doSave = useCallback(async (statusOverride?: "draft" | "published" | "archived") => {
    if (saveInFlight.current) return
    saveInFlight.current = true
    setSaving(true)
    setSaveStatus("saving")
    setSaveError("")

    const payload = { ...form, status: statusOverride ?? form.status }

    try {
      if (mode === "video") {
        if (isNew && !articleId.current) {
          const createPayload: Record<string, any> = {
            title:            payload.title,
            body:             payload.body,
            category_id:      payload.category_id,
            video_type:       payload.video_type as "uploaded" | "embedded",
            video_url:        payload.video_url,
            video_public_id:  payload.video_public_id || undefined,
            video_provider:   payload.video_provider || undefined,
            cover_image:      payload.cover_image || undefined,
            status:           payload.status,
            tag_ids:          payload.tag_ids,
            linked_article_id: payload.linked_article_id || undefined,
          }
          if (payload.video_duration > 0) createPayload.video_duration = Math.round(Number(payload.video_duration))
          const res: any = await createVideoArticle(createPayload as any)
          const newId = res?.data?.id ?? res?.id
          if (newId) {
            articleId.current = newId
            dispatch({ type: "RESET_DIRTY" })
            clearLocalDraft()
            setSaveStatus("saved")
            if (res?.data?.status === "review") {
              router.push("/admin/videos")
              return
            }
            router.push(`/admin/videos/${newId}`)
          }
        } else {
          const updatePayload: Record<string, any> = {
            title:            payload.title,
            body:             payload.body,
            category_id:      payload.category_id,
            video_type:       payload.video_type as "uploaded" | "embedded",
            video_url:        payload.video_url,
            video_public_id:  payload.video_public_id || undefined,
            video_provider:   payload.video_provider || undefined,
            cover_image:      payload.cover_image || undefined,
            status:           payload.status,
            tag_ids:          payload.tag_ids,
            linked_article_id: payload.linked_article_id || null,
          }
          if (payload.video_duration > 0) updatePayload.video_duration = Math.round(Number(payload.video_duration))
          await updateVideoArticle(articleId.current!, updatePayload as any)
          dispatch({ type: "RESET_DIRTY" })
          clearLocalDraft()
          setSaveStatus("saved")
        }
      } else {
        if (isNew && !articleId.current) {
          const res: any = await apiFetch("/articles", {
            method: "POST",
            body: JSON.stringify(payload),
          })
          const newId = res?.data?.id ?? res?.id
          if (newId) {
            articleId.current = newId
            dispatch({ type: "RESET_DIRTY" })
            clearLocalDraft()
            setSaveStatus("saved")
            if (res?.data?.status === "review") {
              router.push("/admin/editor?submitted=review")
              return
            }
            router.push(`/admin/editor/${newId}`)
          }
        } else {
          await apiFetch(`/articles/${articleId.current}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          })
          dispatch({ type: "RESET_DIRTY" })
          clearLocalDraft()
          setSaveStatus("saved")
        }
      }
      setTimeout(() => setSaveStatus("idle"), 3000)
    } catch (e: any) {
      setSaveStatus("error")
      setSaveError(
        e?.status === 403
          ? "You don't have permission to update this article."
          : e?.message ?? "Save failed. Please try again."
      )
    } finally {
      setSaving(false)
      saveInFlight.current = false
    }
  }, [form, isNew, router, clearLocalDraft, mode])

  const [serverStatus,     setServerStatus]    = useState<string>("")
  const [showPublishModal, setShowPublishModal] = useState(false)
  const [publishIntent,    setPublishIntent]   = useState<"publish" | "update" | "submit" | "archive">("publish")
  const [archiveSuccess,   setArchiveSuccess]  = useState(false)

  useFocusTrap(showPublishModal, publishModalRef, publishTriggerRef)

  const serverStatusSet = useRef(false)
  useEffect(() => {
    if (!isNew && form.status && !serverStatusSet.current) {
      setServerStatus(form.status)
      serverStatusSet.current = true
    }
  }, [form.status, isNew])

  const isAlreadyPublished = serverStatus === "published"

  const requestPublish = () => {
    if (form.status === "archived") {
      setPublishIntent("archive")
      setShowPublishModal(true)
    } else if (isAuthor) {
      setPublishIntent("submit")
      setShowPublishModal(true)
    } else {
      setPublishIntent(isAlreadyPublished ? "update" : "publish")
      setShowPublishModal(true)
    }
  }

  const confirmPublish = async () => {
    if (publishIntent !== "archive") {
      const errors = validateForPublish()
      if (errors.length > 0) {
        setValidationErrors(errors)
        return
      }
    }
    setShowPublishModal(false)
    setValidationErrors([])
    if (publishIntent === "archive") {
      await doSave("archived")
      setArchiveSuccess(true)
      setTimeout(() => setArchiveSuccess(false), 5000)
    } else {
      doSave("published")
    }
  }

  async function checkImageAspectRatio(file: File): Promise<string> {
    try {
      const img  = new Image()
      const url  = URL.createObjectURL(file)
      const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
        img.onload  = () => resolve({ w: img.naturalWidth, h: img.naturalHeight })
        img.onerror = reject
        img.src     = url
      })
      URL.revokeObjectURL(url)
      const ratio  = dims.w / dims.h
      const target = 16 / 9
      if (Math.abs(ratio - target) > 0.15) {
        return `Image has a ${ratio.toFixed(2)}:1 aspect ratio (recommended: 16:9 ≈ 1.78:1). It will be cropped to 16:9.`
      }
    } catch {}
    return ""
  }

  const uploadCover = useCallback(async (file: File) => {
    if (file.size > 5 * 1024 * 1024) { setCoverError("Cover image must be under 5 MB."); return }
    setCoverUploading(true)
    setCoverError("")
    setCoverWarning("")
    const warning = await checkImageAspectRatio(file)
    if (warning) setCoverWarning(warning)
    try {
      const fd = new FormData()
      fd.append("cover_image", file)
      const res: any = await fetch("/api/backend/uploads/cover", {
        method: "POST",
        body: fd,
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.message ?? "Upload failed.")
      const coverUrl: string = json?.data?.url ?? ""
      if (!coverUrl) throw new Error("Upload succeeded but no URL was returned.")
      dispatch({ type: "SET_FIELD", field: "cover_image", value: coverUrl })
      dispatch({ type: "SET_FIELD", field: "cover_crop",  value: { ...DEFAULT_CROP } })
    } catch (e: any) {
      setCoverError(e?.message ?? "Upload failed.")
    } finally {
      setCoverUploading(false)
    }
  }, [])

  const uploadInlineImage = useCallback(async (file: File) => {
    if (file.size > 10 * 1024 * 1024) { setImageError("Inline image must be under 10 MB."); return }
    if (!editor) return
    setImageUploading(true)
    setImageError("")
    try {
      const fd = new FormData()
      fd.append("cover_image", file)
      const res: any = await fetch("/api/backend/uploads/cover", {
        method: "POST",
        body: fd,
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.message ?? "Upload failed.")
      const imageUrl: string = json?.data?.url ?? ""
      if (!imageUrl) throw new Error("Upload succeeded but no URL was returned.")
      editor.chain().focus().setImage({ src: imageUrl }).run()
    } catch (e: any) {
      setImageError(e?.message ?? "Image upload failed.")
    } finally {
      setImageUploading(false)
    }
  }, [editor])

  const handleEmbedSelect = useCallback((item: any) => {
    setEmbedSuggestionOpen(false)
    setEmbedPickerItem(item)
    setEmbedPickerOpen(true)
  }, [])

  const handleEmbedDisplaySelect = useCallback((display: "inline" | "card" | "large") => {
    if (!editor || !embedPickerItem) return
    const item = embedPickerItem
    const isVideo = item.embedType === "video"

    let thumbnail = ""
    if (isVideo) {
      thumbnail = item.cover_image || (item.video_url ? getVideoThumbnail(item.video_url, item.video_provider) : "") || ""
    } else {
      thumbnail = item.hero_image_url || ""
    }

    const attrs: ContentEmbedAttrs = {
      embedType: item.embedType,
      contentId: item.id,
      slug: item.slug,
      display,
      title: item.title,
      thumbnail,
      videoUrl: isVideo ? (item.video_url || "") : "",
      videoType: isVideo ? (item.video_type || "") : "",
      videoProvider: isVideo ? (item.video_provider || "") : "",
      duration: isVideo ? (item.video_duration || 0) : 0,
      category: item.category_name || "",
      categoryColor: item.category_color || "",
      author: item.author_name || "",
      publishedAt: item.published_at || "",
    }

    if (replaceNodePos !== null) {
      editor
        .chain()
        .focus()
        .command(({ tr }) => {
          const node = tr.doc.nodeAt(replaceNodePos!)
          if (node && node.type.name === "contentEmbed") {
            tr.setNodeMarkup(replaceNodePos!, undefined, attrs)
          }
          return true
        })
        .run()
    } else {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "contentEmbed",
          attrs,
        })
        .insertContent({ type: "paragraph" })
        .run()
    }

    setReplaceNodePos(null)
    setEmbedPickerOpen(false)
    setEmbedPickerItem(null)
  }, [editor, embedPickerItem, replaceNodePos])

  const handleVideoFileUpload = useCallback(async (file: File) => {
    if (!file.type.match(/^video\/(mp4|webm|mov)$/)) {
      setVideoError("Only MP4, WebM, and MOV files are supported.")
      return
    }
    if (file.size > 500 * 1024 * 1024) {
      setVideoError("Video file must be under 500 MB.")
      return
    }
    setVideoUploading(true)
    setVideoProgress(0)
    setVideoError("")
    try {
      const res = await uploadVideoFile(file, (pct) => setVideoProgress(pct))
      const data = res?.data
      if (!data?.url) throw new Error("Upload succeeded but no URL was returned.")
      dispatch({ type: "SET_FIELD", field: "video_url",       value: data.url })
      dispatch({ type: "SET_FIELD", field: "video_public_id", value: data.public_id ?? "" })
      dispatch({ type: "SET_FIELD", field: "video_duration",  value: data.duration ?? 0 })
      dispatch({ type: "SET_FIELD", field: "video_provider",  value: "uploaded" })
      dispatch({ type: "SET_FIELD", field: "video_type",      value: "uploaded" })
    } catch (e: any) {
      setVideoError(e?.message ?? "Video upload failed.")
    } finally {
      setVideoUploading(false)
    }
  }, [])

  const handleThumbnailUpload = useCallback(async (file: File) => {
    if (file.size > 5 * 1024 * 1024) { setThumbnailError("Thumbnail must be under 5 MB."); return }
    setThumbnailUploading(true)
    setThumbnailError("")
    try {
      const res = await uploadThumbnailFile(file)
      const url = res?.data?.url ?? ""
      if (!url) throw new Error("Upload succeeded but no URL was returned.")
      dispatch({ type: "SET_FIELD", field: "cover_image", value: url })
      dispatch({ type: "SET_FIELD", field: "cover_crop",  value: { ...DEFAULT_CROP } })
    } catch (e: any) {
      setThumbnailError(e?.message ?? "Thumbnail upload failed.")
    } finally {
      setThumbnailUploading(false)
    }
  }, [])

  const handleEmbedUrlChange = useCallback((url: string) => {
    if (url.trim()) {
      const provider = detectVideoProvider(url)
      const embedUrl = convertToEmbedUrl(url)
      dispatch({ type: "SET_FIELD", field: "video_url",      value: embedUrl })
      dispatch({ type: "SET_FIELD", field: "video_provider",  value: provider })
      dispatch({ type: "SET_FIELD", field: "video_type",      value: "embedded" })
      const thumb = getVideoThumbnail(url, provider)
      if (thumb && !form.cover_image) {
        dispatch({ type: "SET_FIELD", field: "cover_image", value: thumb })
      }
    } else {
      dispatch({ type: "SET_FIELD", field: "video_url",      value: "" })
      dispatch({ type: "SET_FIELD", field: "video_provider", value: "" })
      dispatch({ type: "SET_FIELD", field: "video_type",     value: "" })
    }
  }, [form.cover_image])

  const handleDelete = async () => {
    if (!articleId.current) return
    setDeleting(true)
    setDeleteError("")
    try {
      if (mode === "video") {
        const { deleteVideoArticle } = await import("@/lib/api/videos")
        await deleteVideoArticle(articleId.current)
      } else {
        await apiFetch(`/articles/${articleId.current}`, { method: "DELETE" })
      }
      router.push("/admin/editor")
    } catch (e: any) {
      setDeleteError(
        e?.status === 403
          ? "You can only delete your own articles."
          : e?.message ?? "Delete failed."
      )
    } finally {
      setDeleting(false)
    }
  }

  if (loadingArticle) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={24} className="animate-spin" style={{ color: "var(--accent)" }} />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <AlertTriangle size={28} style={{ color: "var(--breaking)" }} />
        <p className="text-sm font-medium" style={{ color: "var(--breaking)" }}>{loadError}</p>
        <button
          onClick={() => router.push("/admin/editor")}
          className="text-sm font-medium transition-opacity hover:opacity-70"
          style={{ color: "var(--text-muted)" }}
        >
          ← Back to editor
        </button>
      </div>
    )
  }

  if (isAuthor && form.status === "review") {
    return (
      <ReviewReadOnlyView
        form={form}
        onBack={() => router.push("/admin/editor")}
      />
    )
  }

  const saveLabel = saveStatus === "saving" ? "Saving…"
    : saveStatus === "saved"  ? "✓ Saved"
    : saveStatus === "error"  ? "⚠ Error"
    : dirty                   ? "Unsaved changes"
    : ""

  const saveLabelColor = saveStatus === "saved"  ? "#16a34a"
    : saveStatus === "error" ? "var(--breaking)"
    : "var(--text-muted)"

  const publishBtnLabel = isAuthor
    ? "Submit for Review"
    : form.status === "archived"
      ? "Archive"
      : isAlreadyPublished
        ? "Update Live"
        : "Publish"

  const publishBtnIcon = saving
    ? <Loader2 size={14} className="animate-spin" />
    : isAuthor
      ? <Globe size={14} />
      : form.status === "archived"
        ? <Archive size={14} />
        : isAlreadyPublished
          ? <RefreshCw size={14} />
          : <Globe size={14} />

  const publishBtnBg = isAuthor
    ? "#d97706"
    : form.status === "archived"
      ? "var(--breaking)"
      : isAlreadyPublished
        ? "#16a34a"
        : "var(--accent)"

  const detectedProvider: VideoProvider | "" = form.video_url
    ? detectVideoProvider(form.video_url)
    : ""

  const providerBadgeColor: Record<string, string> = {
    youtube:     "#ff0000",
    vimeo:       "#1ab7ea",
    dailymotion: "#0066dc",
    instagram:   "#e1306c",
    facebook:    "#1877f2",
    tiktok:      "#010101",
    twitch:      "#9146ff",
    rumble:      "#85c742",
    x:           "#000000",
    other:       "#6b7280",
  }

  return (
    <div style={{ color: "var(--text-primary)" }}>
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap overflow-hidden">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => safeNavigate("/admin/editor")}
            className="flex-shrink-0 p-2 rounded-xl transition-colors hover:bg-[var(--bg-subtle)]"
            style={{ color: "var(--text-muted)" }}
            title="Back to editor"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="min-w-0">
            <span className="text-base font-bold truncate" style={{ color: "var(--text-primary)" }}>
              {isNew ? `New ${mode === "video" ? "Video" : "Article"}` : (form.title || `Edit ${mode === "video" ? "Video" : "Article"}`)}
            </span>
            {saveLabel && (
              <p className="text-xs mt-0.5" style={{ color: saveLabelColor }}>{saveLabel}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {!isNew && form.slug && form.status === "published" && (
            <Link
              href={mode === "video" ? `/video/${form.slug}` : `/article/${form.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--text-muted)", border: "1px solid var(--border)" }}
            >
              <Eye size={12} />
              View live
            </Link>
          )}
          <button
            onClick={() => doSave(form.status === "archived" ? "archived" : form.status === "published" ? "published" : "draft")}
            disabled={saving || !dirty}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium disabled:opacity-40 transition-opacity hover:opacity-80"
            style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}
          >
            <Save size={14} />
            <span className="hidden sm:inline">{form.status === "archived" ? "Save Archived" : form.status === "published" ? "Save Published" : "Save Draft"}</span>
          </button>
          <button
            ref={publishTriggerRef}
            onClick={requestPublish}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 transition-opacity hover:opacity-85"
            style={{ background: publishBtnBg, color: "#fff" }}
          >
            {publishBtnIcon}
            {publishBtnLabel}
          </button>
        </div>
      </div>

      {showDraftBanner && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl mb-4"
          style={{ background: "var(--accent-light)", border: "1px solid var(--accent)" }}
        >
          <div className="flex items-center gap-2 text-sm font-medium" style={{ color: "var(--accent)" }}>
            <Save size={14} /> A locally saved draft was found. Restore it?
          </div>
          <div className="flex gap-2">
            <button
              onClick={restoreLocalDraft}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-80"
              style={{ background: "var(--accent)", color: "#fff" }}
            >Restore</button>
            <button
              onClick={dismissLocalDraft}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ border: "1px solid var(--border)", color: "var(--text-muted)" }}
            >Discard</button>
          </div>
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3 rounded-xl mb-4 text-sm"
          style={{ background: "rgba(185,28,28,0.07)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.12)" }}
        >
          <AlertTriangle size={14} /> {saveError}
        </div>
      )}

      {archiveSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 p-3 rounded-xl mb-4 text-sm font-medium"
          style={{ background: "rgba(22,163,74,0.08)", color: "#166534", border: "1px solid rgba(22,163,74,0.2)" }}
        >
          <CheckCircle2 size={14} /> Article archived successfully. It is no longer visible on the public site.
        </div>
      )}

      {isAuthor && (
        <div
          className="flex items-start gap-3 px-4 py-3 rounded-xl mb-5 text-sm"
          style={{ background: "rgba(217,119,6,0.07)", border: "1px solid rgba(217,119,6,0.18)", color: "#92400e" }}
        >
          <span className="mt-0.5 text-base">ℹ️</span>
          <p className="leading-relaxed">
            Clicking <strong>Submit for Review</strong> will send this {mode === "video" ? "video article" : "article"} to an editor.
            It will go live once approved. You won&apos;t be able to edit it while it&apos;s under review.
          </p>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <div className="flex-1 min-w-0 space-y-4">
          <div
            className="rounded-2xl p-4 sm:p-6"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center gap-2 mb-4">
              <button
                type="button"
                onClick={() => setMode("article")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={{
                  background: mode === "article" ? "var(--accent)" : "transparent",
                  color:      mode === "article" ? "#fff" : "var(--text-muted)",
                  border:     mode === "article" ? "none" : "1px solid var(--border)",
                }}
              >
                <Film size={12} /> Article
              </button>
              <button
                type="button"
                onClick={() => setMode("video")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={{
                  background: mode === "video" ? "var(--accent)" : "transparent",
                  color:      mode === "video" ? "#fff" : "var(--text-muted)",
                  border:     mode === "video" ? "none" : "1px solid var(--border)",
                }}
              >
                <Video size={12} /> Video
              </button>
            </div>

            <textarea
              value={form.title}
              onChange={e => handleTitleChange(e.target.value)}
              placeholder={mode === "video" ? "Video headline…" : "Article headline…"}
              rows={2}
              aria-label={mode === "video" ? "Video headline" : "Article headline"}
              className="w-full bg-transparent outline-none resize-none text-2xl sm:text-3xl font-black leading-tight"
              style={{ color: "var(--text-primary)" }}
            />
            <input
              value={form.subtitle}
              onChange={e => dispatch({ type: "SET_FIELD", field: "subtitle", value: e.target.value })}
              placeholder="Subtitle (optional)…"
              aria-label="Subtitle"
              className="w-full bg-transparent outline-none text-base mt-2"
              style={{ color: "var(--text-secondary)" }}
            />
            <div
              className="flex items-center gap-2 mt-4 px-3 py-2 rounded-xl"
              style={{ background: "var(--bg)", border: "1px solid var(--border)" }}
            >
              <span className="text-xs flex-shrink-0" style={{ color: "var(--text-muted)" }}>{mode === "video" ? "/video/" : "/article/"}</span>
              <input
                value={form.slug}
                onChange={e => dispatch({ type: "SET_FIELD", field: "slug", value: e.target.value })}
                disabled={slugLocked}
                placeholder="url-slug"
                aria-label="URL slug"
                className="flex-1 bg-transparent outline-none text-xs font-mono"
                style={{ color: slugLocked ? "var(--text-muted)" : "var(--text-primary)", opacity: slugLocked ? 0.6 : 1 }}
              />
              <button
                type="button"
                onClick={() => setSlugLocked(v => !v)}
                className="flex-shrink-0 p-1 rounded transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ color: "var(--text-muted)" }}
                title={slugLocked ? "Unlock slug" : "Lock slug"}
              >
                {slugLocked ? <Lock size={12} /> : <Unlock size={12} />}
              </button>
            </div>
          </div>

          {mode === "video" && (
            <div
              className="rounded-2xl p-4 sm:p-5"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
                Video Source
              </p>

              <div className="flex items-center gap-3 mb-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="video_type"
                    value="uploaded"
                    checked={form.video_type === "uploaded"}
                    onChange={() => {
                      dispatch({ type: "SET_FIELD", field: "video_type", value: "uploaded" })
                      dispatch({ type: "SET_FIELD", field: "video_url", value: "" })
                      dispatch({ type: "SET_FIELD", field: "video_public_id", value: "" })
                      dispatch({ type: "SET_FIELD", field: "video_provider", value: "uploaded" })
                      dispatch({ type: "SET_FIELD", field: "video_duration", value: 0 })
                    }}
                    className="accent-[var(--accent)]"
                  />
                  <Upload size={13} style={{ color: "var(--text-muted)" }} />
                  <span className="text-sm" style={{ color: "var(--text-primary)" }}>Upload Video</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="video_type"
                    value="embedded"
                    checked={form.video_type === "embedded"}
                    onChange={() => {
                      dispatch({ type: "SET_FIELD", field: "video_type", value: "embedded" })
                      dispatch({ type: "SET_FIELD", field: "video_url", value: "" })
                      dispatch({ type: "SET_FIELD", field: "video_public_id", value: "" })
                      dispatch({ type: "SET_FIELD", field: "video_provider", value: "" })
                      dispatch({ type: "SET_FIELD", field: "video_duration", value: 0 })
                    }}
                    className="accent-[var(--accent)]"
                  />
                  <Link2 size={13} style={{ color: "var(--text-muted)" }} />
                  <span className="text-sm" style={{ color: "var(--text-primary)" }}>Embed from URL</span>
                </label>
              </div>

              {form.video_type === "uploaded" && (
                <div className="space-y-3">
                  {videoError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 p-2.5 rounded-xl text-xs"
                      style={{ background: "rgba(185,28,28,0.07)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.12)" }}
                    >
                      <AlertTriangle size={12} /> {videoError}
                      <button type="button" className="ml-auto" onClick={() => setVideoError("")} style={{ color: "var(--breaking)" }}>
                        <X size={12} />
                      </button>
                    </div>
                  )}

                  {form.video_url && !videoUploading ? (
                    <div className="rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                      <video
                        src={form.video_url}
                        controls
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      onDragOver={e => { e.preventDefault(); e.stopPropagation() }}
                      onDrop={async e => {
                        e.preventDefault()
                        e.stopPropagation()
                        const file = e.dataTransfer.files?.[0]
                        if (file) await handleVideoFileUpload(file)
                      }}
                      onClick={() => !videoUploading && videoInputRef.current?.click()}
                      className="flex flex-col items-center justify-center gap-2 rounded-xl cursor-pointer transition-all"
                      style={{
                        border:     "2px dashed var(--border)",
                        background: "var(--bg)",
                        aspectRatio: "16 / 9",
                        width:      "100%",
                      }}
                    >
                      {videoUploading ? (
                        <>
                          <Loader2 size={20} className="animate-spin" style={{ color: "var(--accent)" }} />
                          <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                            Uploading… {videoProgress}%
                          </p>
                          <div className="w-48 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--bg-subtle)" }}>
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${videoProgress}%`, background: "var(--accent)" }}
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          <Video size={20} style={{ color: "var(--text-muted)" }} />
                          <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>
                            Drag & drop or click to upload
                          </p>
                          <p className="text-[11px]" style={{ color: "var(--text-muted)", opacity: 0.6 }}>
                            MP4, WebM, MOV · Max 500 MB
                          </p>
                        </>
                      )}
                    </div>
                  )}

                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={async e => {
                      const f = e.target.files?.[0]
                      if (f) await handleVideoFileUpload(f)
                      e.target.value = ""
                    }}
                  />

                  {form.video_url && !videoUploading && (
                    <div className="space-y-3">
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                        {form.video_duration > 0 && `Duration: ${formatDuration(form.video_duration)}`}
                      </p>

                      <div>
                        <p className="text-xs font-semibold mb-1.5" style={{ color: "var(--text-muted)" }}>
                          Custom Thumbnail (optional)
                        </p>
                        {form.cover_image ? (
                          <div className="relative">
                            <div className="w-full rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                              <img
                                src={form.cover_image}
                                alt="Thumbnail preview"
                                width={1280}
                                height={720}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <button
                              onClick={() => {
                                dispatch({ type: "SET_FIELD", field: "cover_image", value: "" })
                                dispatch({ type: "SET_FIELD", field: "cover_crop",  value: { ...DEFAULT_CROP } })
                              }}
                              className="absolute top-2 right-2 w-6 h-6 rounded-lg flex items-center justify-center transition-opacity hover:opacity-80"
                              style={{ background: "rgba(0,0,0,0.55)", color: "#fff" }}
                              title="Remove thumbnail"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ) : (
                          <div
                            onClick={() => !thumbnailUploading && thumbnailInputRef.current?.click()}
                            className="flex flex-col items-center justify-center gap-1.5 rounded-xl cursor-pointer py-4"
                            style={{ border: "2px dashed var(--border)", background: "var(--bg)" }}
                          >
                            {thumbnailUploading ? (
                              <Loader2 size={16} className="animate-spin" style={{ color: "var(--accent)" }} />
                            ) : (
                              <>
                                <Upload size={16} style={{ color: "var(--text-muted)" }} />
                                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                                  Upload custom thumbnail
                                </p>
                              </>
                            )}
                          </div>
                        )}
                        {thumbnailError && (
                          <p className="text-xs mt-1" style={{ color: "var(--breaking)" }}>{thumbnailError}</p>
                        )}
                        <input
                          ref={thumbnailInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={async e => {
                            const f = e.target.files?.[0]
                            if (f) await handleThumbnailUpload(f)
                            e.target.value = ""
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {form.video_type === "embedded" && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl"
                      style={{ background: "var(--bg)", border: "1px solid var(--border)" }}
                    >
                      <Link2 size={13} style={{ color: "var(--text-muted)" }} />
                      <input
                        value={form.video_url}
                        onChange={e => handleEmbedUrlChange(e.target.value)}
                        placeholder="Paste YouTube, TikTok, Vimeo, Instagram, Facebook, X, Twitch, Rumble URL…"
                        className="flex-1 bg-transparent outline-none text-sm"
                        style={{ color: "var(--text-primary)" }}
                      />
                      {form.video_url && (
                        <button
                          type="button"
                          onClick={() => handleEmbedUrlChange("")}
                          className="p-0.5 rounded transition-colors hover:bg-[var(--bg-subtle)]"
                          style={{ color: "var(--text-muted)" }}
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>
                    {detectedProvider && detectedProvider !== "other" && (
                      <span
                        className="text-[10px] font-bold uppercase px-2 py-1 rounded-md flex-shrink-0"
                        style={{
                          background: `${providerBadgeColor[detectedProvider] ?? "#6b7280"}18`,
                          color:      providerBadgeColor[detectedProvider] ?? "#6b7280",
                        }}
                      >
                        {detectedProvider}
                      </span>
                    )}
                  </div>

                  {form.video_url && form.video_type === "embedded" && (
                    isIframeProvider(detectedProvider) ? (
                      <div className="rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                        <iframe
                          src={form.video_url}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <div
                        className="flex flex-col items-center justify-center gap-2 rounded-xl py-6"
                        style={{ border: "2px dashed var(--border)", background: "var(--bg)" }}
                      >
                        <Link2 size={20} style={{ color: "var(--text-muted)" }} />
                        <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                          {detectedProvider === "instagram" && "Instagram embed will render on the public page"}
                          {detectedProvider === "facebook" && "Facebook embed will render on the public page"}
                          {detectedProvider === "x" && "X/Twitter embed will render on the public page"}
                          {!["instagram", "facebook", "x"].includes(detectedProvider) && "Embed will render on the public page"}
                        </p>
                        <a
                          href={form.video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors hover:bg-[var(--bg-subtle)]"
                          style={{ color: "var(--accent)", border: "1px solid var(--border)" }}
                        >
                          Open original ↗
                        </a>
                      </div>
                    )
                  )}

                  {form.video_url && getVideoThumbnail(form.video_url, detectedProvider) && !form.cover_image && (
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      Thumbnail auto-extracted from {detectedProvider}. Upload a custom one below to override.
                    </p>
                  )}

                  {form.video_url && form.video_type === "embedded" && (
                    <div>
                      <p className="text-xs font-semibold mb-1.5" style={{ color: "var(--text-muted)" }}>
                        Custom Thumbnail (optional)
                      </p>
                      {form.cover_image ? (
                        <div className="relative">
                          <div className="w-full rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                            <img
                              src={form.cover_image}
                              alt="Thumbnail preview"
                              width={1280}
                              height={720}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button
                            onClick={() => {
                              dispatch({ type: "SET_FIELD", field: "cover_image", value: "" })
                              dispatch({ type: "SET_FIELD", field: "cover_crop",  value: { ...DEFAULT_CROP } })
                            }}
                            className="absolute top-2 right-2 w-6 h-6 rounded-lg flex items-center justify-center transition-opacity hover:opacity-80"
                            style={{ background: "rgba(0,0,0,0.55)", color: "#fff" }}
                            title="Remove thumbnail"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => !thumbnailUploading && thumbnailInputRef.current?.click()}
                          className="flex flex-col items-center justify-center gap-1.5 rounded-xl cursor-pointer py-4"
                          style={{ border: "2px dashed var(--border)", background: "var(--bg)" }}
                        >
                          {thumbnailUploading ? (
                            <Loader2 size={16} className="animate-spin" style={{ color: "var(--accent)" }} />
                          ) : (
                            <>
                              <Upload size={16} style={{ color: "var(--text-muted)" }} />
                              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                                Upload custom thumbnail
                              </p>
                            </>
                          )}
                        </div>
                      )}
                      {thumbnailError && (
                        <p className="text-xs mt-1" style={{ color: "var(--breaking)" }}>{thumbnailError}</p>
                      )}
                      <input
                        ref={thumbnailInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={async e => {
                          const f = e.target.files?.[0]
                          if (f) await handleThumbnailUpload(f)
                          e.target.value = ""
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div
            className="rounded-2xl p-4 sm:p-5"
            style={{
              background: "var(--bg-surface)",
              border:     `1px solid ${editorDragOver ? "var(--accent)" : "var(--border)"}`,
              transition: "border-color 0.15s",
            }}
            onDragOver={e => {
              if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setEditorDragOver(true) }
            }}
            onDragLeave={e => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setEditorDragOver(false)
            }}
            onDrop={async e => {
              const file = e.dataTransfer.files?.[0]
              if (file && file.type.startsWith("image/")) {
                e.preventDefault()
                setEditorDragOver(false)
                await uploadInlineImage(file)
              } else {
                setEditorDragOver(false)
              }
            }}
          >
            {editor && (
              <Toolbar editor={editor} onImageUpload={uploadInlineImage} imageUploading={imageUploading} onEmbedClick={() => setEmbedSuggestionOpen(true)} />
            )}

            {imageError && (
              <div
                role="alert"
                className="flex items-center gap-2 p-2.5 rounded-xl mb-3 text-xs"
                style={{ background: "rgba(185,28,28,0.07)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.12)" }}
              >
                <AlertTriangle size={12} /> {imageError}
                <button type="button" className="ml-auto" onClick={() => setImageError("")} style={{ color: "var(--breaking)" }}>
                  <X size={12} />
                </button>
              </div>
            )}

            {editorDragOver && (
              <div
                className="flex flex-col items-center justify-center gap-2 rounded-xl py-6 mb-3"
                style={{ background: "var(--accent-light)", border: "2px dashed var(--accent)" }}
              >
                <Upload size={20} style={{ color: "var(--accent)" }} />
                <p className="text-sm font-semibold" style={{ color: "var(--accent)" }}>Drop image to upload & insert</p>
              </div>
            )}

            <div className="prose prose-sm max-w-none min-h-[400px] outline-none" style={{ color: "var(--text-primary)" }}>
              <style>{`
                .ProseMirror { min-height: 400px; outline: none; color: var(--text-primary); line-height: 1.75; font-size: 15px; }
                .ProseMirror p.is-editor-empty:first-child::before { color: var(--text-muted); content: attr(data-placeholder); float: left; height: 0; pointer-events: none; }
                .ProseMirror h2 { font-size: 1.4rem; font-weight: 800; margin: 1.5em 0 0.5em; color: var(--text-primary); }
                .ProseMirror h3 { font-size: 1.1rem; font-weight: 700; margin: 1.2em 0 0.4em; color: var(--text-primary); }
                .ProseMirror blockquote { border-left: 3px solid var(--accent); padding-left: 1rem; margin: 1.2em 0; color: var(--text-secondary); font-style: italic; }
                .ProseMirror a { color: var(--accent); text-decoration: underline; }
                .ProseMirror a.mention-article { color: var(--accent); background: var(--accent-light); padding: 1px 6px; border-radius: 4px; text-decoration: underline; text-underline-offset: 2px; text-decoration-thickness: 1px; font-weight: 500; cursor: pointer; transition: background 0.15s; }
                .ProseMirror a.mention-article:hover { background: var(--accent); color: #fff; }
                .ProseMirror a.external-link { color: var(--accent); text-decoration: underline; text-underline-offset: 2px; font-weight: 500; }
                .ProseMirror ul { padding-left: 1.5rem; margin: 0.8em 0; list-style: disc; }
                .ProseMirror ol { padding-left: 1.5rem; margin: 0.8em 0; list-style: decimal; }
                .ProseMirror li { display: list-item; margin: 0.3em 0; color: var(--text-primary); }
                .ProseMirror hr { border-color: var(--border); margin: 1.5em 0; }
                .ProseMirror img { max-width: 100%; border-radius: 10px; margin: 1em 0; }
                .ProseMirror code { background: var(--bg-subtle); padding: 0.1em 0.4em; border-radius: 4px; font-size: 0.85em; }
                .ProseMirror pre { background: var(--bg-subtle); padding: 1em; border-radius: 8px; overflow-x: auto; }
                .ProseMirror .content-embed-block { margin: 12px 0; }
              `}</style>
              <EditorContent editor={editor} />

              {embedSuggestionOpen && (
                <div
                  style={{
                    position: "fixed",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    zIndex: 9998,
                  }}
                >
                  <ContentEmbedSuggestion
                    onSelect={handleEmbedSelect}
                    onClose={() => { setEmbedSuggestionOpen(false); setReplaceNodePos(null) }}
                  />
                </div>
              )}

              {embedPickerOpen && embedPickerItem && (
                <ContentEmbedPickerModal
                  item={embedPickerItem}
                  onSelect={handleEmbedDisplaySelect}
                  onClose={() => { setEmbedPickerOpen(false); setEmbedPickerItem(null); setReplaceNodePos(null) }}
                />
              )}
            </div>

            {editor && (
              <div className="flex justify-end mt-3">
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {editor.storage.characterCount.characters().toLocaleString()} characters
                </span>
              </div>
            )}
          </div>

          <div
            className="rounded-2xl p-4 sm:p-5"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Excerpt
              </label>
              <span className="text-xs" style={{ color: form.excerpt.length > 270 ? "var(--breaking)" : "var(--text-muted)" }}>
                {form.excerpt.length}/300
              </span>
            </div>
            <textarea
              value={form.excerpt}
              onChange={e => dispatch({ type: "SET_FIELD", field: "excerpt", value: e.target.value })}
              placeholder="Brief summary shown in article cards (auto-generated if left empty)…"
              rows={3}
              maxLength={300}
              className="w-full bg-transparent outline-none text-sm resize-none"
              style={{ color: "var(--text-secondary)" }}
            />
          </div>
        </div>

        <div className="w-full lg:w-80 xl:w-96 flex-shrink-0 space-y-4">
          {mode === "video" && form.video_url && (
            <div
              className="rounded-2xl p-4"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
                Video Preview
              </p>
              {form.video_type === "uploaded" ? (
                <div className="rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                  <video
                    src={form.video_url}
                    controls
                    className="w-full h-full object-cover"
                    poster={form.cover_image || undefined}
                  />
                </div>
              ) : isIframeProvider(detectedProvider) ? (
                <div className="rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                  <iframe
                    src={form.video_url}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div
                  className="flex flex-col items-center justify-center gap-2 rounded-xl py-6"
                  style={{ border: "2px dashed var(--border)", background: "var(--bg)" }}
                >
                  <Link2 size={16} style={{ color: "var(--text-muted)" }} />
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    Preview available on public page
                  </p>
                </div>
              )}
              {form.video_duration > 0 && (
                <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
                  Duration: {formatDuration(form.video_duration)}
                </p>
              )}
            </div>
          )}

          <div
            className="rounded-2xl p-4"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
              {isAuthor ? "Submission" : "Publish"}
            </p>

            {!isAuthor && (
              <label className="block mb-3">
                <span className="text-xs mb-1 block" style={{ color: "var(--text-muted)" }}>Status</span>
                <select
                  value={form.status}
                  onChange={e => dispatch({ type: "SET_FIELD", field: "status", value: e.target.value as VideoForm["status"] })}
                  className="w-full px-3 py-2 rounded-xl text-sm font-medium outline-none cursor-pointer"
                  style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
            )}

            {isAuthor && (
              <div className="mb-3 px-3 py-2 rounded-xl flex items-center gap-2"
                style={{ background: "var(--bg)", border: "1px solid var(--border)" }}
              >
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>Status</span>
                <span
                  className="ml-auto text-xs font-semibold px-2.5 py-0.5 rounded-lg capitalize"
                  style={{
                    background: form.status === "draft" ? "var(--bg-subtle)" : "rgba(217,119,6,0.10)",
                    color:      form.status === "draft" ? "var(--text-secondary)" : "#d97706",
                  }}
                >
                  {form.status === "draft" ? "Draft" : form.status}
                </span>
              </div>
            )}

            {isEditorPlus && (
              <div className="space-y-2.5 mb-4">
                <Toggle
                  label="Featured" icon={<Star size={13} />}
                  checked={form.is_featured}
                  onChange={v => dispatch({ type: "SET_FIELD", field: "is_featured", value: v })}
                />
                <Toggle
                  label="Breaking news" icon={<Zap size={13} />}
                  checked={form.is_breaking}
                  onChange={v => dispatch({ type: "SET_FIELD", field: "is_breaking", value: v })}
                />
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => doSave(form.status === "archived" ? "archived" : form.status === "published" ? "published" : "draft")}
                disabled={saving || !dirty}
                className="flex-1 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 transition-opacity hover:opacity-80"
                style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}
              >
                {saving && saveStatus === "saving" ? "Saving…" : form.status === "archived" ? "Save Archived" : form.status === "published" ? "Save Published" : "Save Draft"}
              </button>
              <button
                onClick={requestPublish}
                disabled={saving}
                className="flex-1 py-2 rounded-xl text-xs font-semibold disabled:opacity-50 transition-opacity hover:opacity-85"
                style={{ background: publishBtnBg, color: "#fff" }}
              >
                {saving ? "…" : isAuthor ? "Submit" : form.status === "archived" ? "Archive" : isAlreadyPublished ? "Update" : "Publish"}
              </button>
            </div>
          </div>

          <div
            className="rounded-2xl p-4"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
              Category
            </p>
            <select
              value={form.category_id}
              onChange={e => dispatch({ type: "SET_FIELD", field: "category_id", value: e.target.value })}
              className="w-full px-3 py-2 rounded-xl text-sm outline-none cursor-pointer"
              style={{ background: "var(--bg)", border: "1px solid var(--border)", color: form.category_id ? "var(--text-primary)" : "var(--text-muted)" }}
            >
              <option value="">Select a category…</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div
            className="rounded-2xl p-4"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
              {mode === "video" ? "Cover Image (optional)" : "Cover Image"}
            </p>

            {coverWarning && (
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-xl mb-2 text-xs"
                style={{ background: "rgba(217,119,6,0.08)", border: "1px solid rgba(217,119,6,0.22)", color: "#92400e" }}
              >
                <AlertTriangle size={12} />
                {coverWarning}
              </div>
            )}
            {coverError && (
              <p role="alert" className="text-xs mb-2" style={{ color: "var(--breaking)" }}>{coverError}</p>
            )}

            {form.cover_image ? (
              <div>
                <div className="relative">
                  <div
                    className="w-full rounded-xl overflow-hidden"
                    style={{ aspectRatio: "16 / 9" }}
                  >
                    <img
                      src={form.cover_image}
                      alt="Cover preview"
                      width={1280}
                      height={720}
                      style={{
                        width:           "100%",
                        height:          "100%",
                        objectFit:       "cover",
                        objectPosition:  `${formCoverCrop.x}% ${formCoverCrop.y}%`,
                        transform:       `scale(${formCoverCrop.zoom})`,
                        transformOrigin: `${formCoverCrop.x}% ${formCoverCrop.y}%`,
                      }}
                    />
                  </div>
                  <button
                    onClick={() => {
                      dispatch({ type: "SET_FIELD", field: "cover_image", value: "" })
                      dispatch({ type: "SET_FIELD", field: "cover_crop",  value: { ...DEFAULT_CROP } })
                      setCoverWarning("")
                    }}
                    className="absolute top-2 right-2 w-6 h-6 rounded-lg flex items-center justify-center transition-opacity hover:opacity-80"
                    style={{ background: "rgba(0,0,0,0.55)", color: "#fff" }}
                    title="Remove cover"
                  >
                    <X size={12} />
                  </button>
                </div>

                <button
                  onClick={() => coverInputRef.current?.click()}
                  className="mt-2 w-full py-1.5 rounded-xl text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                  style={{ border: "1px solid var(--border)", color: "var(--text-muted)" }}
                >
                  Replace image
                </button>

                <CoverImageEditor
                  imageUrl={form.cover_image}
                  crop={formCoverCrop}
                  onChange={newCrop =>
                    dispatch({ type: "SET_FIELD", field: "cover_crop", value: newCrop })
                  }
                />
              </div>
            ) : (
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={e => {
                  e.preventDefault()
                  setDragOver(false)
                  const f = e.dataTransfer.files[0]
                  if (f) uploadCover(f)
                }}
                onClick={() => !coverUploading && coverInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 rounded-xl cursor-pointer transition-all"
                style={{
                  border:       `2px dashed ${dragOver ? "var(--accent)" : "var(--border)"}`,
                  background:   dragOver ? "var(--accent-light)" : "var(--bg)",
                  aspectRatio:  "16 / 9",
                  width:        "100%",
                }}
              >
                {coverUploading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" style={{ color: "var(--accent)" }} />
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>Uploading…</p>
                  </>
                ) : (
                  <>
                    <Upload size={20} style={{ color: "var(--text-muted)" }} />
                    <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>
                      Drag & drop or click to upload
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--text-muted)", opacity: 0.6 }}>
                      JPEG, PNG, WebP · Max 5 MB
                    </p>
                  </>
                )}
              </div>
            )}

            <input
              ref={coverInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={e => {
                const f = e.target.files?.[0]
                if (f) uploadCover(f)
                e.target.value = ""
              }}
            />
          </div>

          {mode === "video" && (
            <div
              className="rounded-2xl p-4"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
                Link to Article
              </p>
              {form.linked_article_id ? (
                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: "var(--text-primary)" }}>
                      {articleSearchResults.find((a: any) => a.id === form.linked_article_id)?.title ||
                        "Linked article"}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      dispatch({ type: "SET_FIELD", field: "linked_article_id", value: "" })
                      setArticleSearchQuery("")
                      setArticleSearchResults([])
                    }}
                    className="shrink-0 p-1 rounded transition-colors hover:bg-[var(--bg-subtle)]"
                    style={{ color: "var(--text-muted)" }}
                    title="Remove link"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
                    <input
                      value={articleSearchQuery}
                      onChange={e => setArticleSearchQuery(e.target.value)}
                      placeholder="Search articles to link..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-transparent outline-none"
                      style={{ border: "1px solid var(--border)", color: "var(--text-primary)" }}
                    />
                  </div>
                  {articleSearchLoading && (
                    <div className="flex items-center justify-center py-3">
                      <Loader2 size={14} className="animate-spin" style={{ color: "var(--text-muted)" }} />
                    </div>
                  )}
                  {articleSearchResults.length > 0 && !articleSearchLoading && (
                    <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                      {articleSearchResults.map((article: any) => (
                        <button
                          key={article.id}
                          onClick={() => {
                            dispatch({ type: "SET_FIELD", field: "linked_article_id", value: article.id })
                            setArticleSearchQuery(article.title)
                            setArticleSearchResults([])
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs transition-colors hover:bg-[var(--bg-subtle)]"
                          style={{ border: "1px solid var(--border)" }}
                        >
                          <p className="font-medium truncate" style={{ color: "var(--text-primary)" }}>
                            {article.title}
                          </p>
                          <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                            {article.category_name} &middot; {article.author_name}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {mode === "article" && linkedVideos.length > 0 && (
            <div
              className="rounded-2xl p-4"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
                Linked Videos ({linkedVideos.length})
              </p>
              <div className="space-y-2">
                {linkedVideos.map((video: any) => (
                  <a
                    key={video.id}
                    href={`/admin/videos/${video.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-colors hover:bg-[var(--bg-subtle)]"
                    style={{ border: "1px solid var(--border)" }}
                  >
                    <Film size={12} style={{ color: "var(--accent)", flexShrink: 0 }} />
                    <span className="font-medium truncate" style={{ color: "var(--text-primary)" }}>
                      {video.title}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div
            className="rounded-2xl overflow-hidden"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
          >
            <button
              type="button"
              onClick={() => setSeoOpen(v => !v)}
              aria-expanded={seoOpen}
              className="w-full flex items-center justify-between px-4 py-3 transition-colors hover:bg-[var(--bg-subtle)]"
            >
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>SEO</p>
              {seoOpen
                ? <ChevronUp   size={14} style={{ color: "var(--text-muted)" }} />
                : <ChevronDown size={14} style={{ color: "var(--text-muted)" }} />
              }
            </button>
            {seoOpen && (
              <div className="px-4 pb-4 space-y-3">
                <div>
                  <label className="text-xs block mb-1" style={{ color: "var(--text-muted)" }}>Meta title</label>
                  <input
                    value={form.meta_title}
                    onChange={e => dispatch({ type: "SET_FIELD", field: "meta_title", value: e.target.value })}
                    placeholder={form.title || "Meta title…"}
                    className="w-full px-3 py-2 rounded-xl text-sm bg-transparent outline-none"
                    style={{ border: "1px solid var(--border)", color: "var(--text-primary)" }}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs" style={{ color: "var(--text-muted)" }}>Meta description</label>
                    <span
                      className="text-[11px]"
                      style={{ color: form.meta_description.length > 160 ? "var(--breaking)" : "var(--text-muted)" }}
                    >
                      {form.meta_description.length}/160
                    </span>
                  </div>
                  <textarea
                    value={form.meta_description}
                    onChange={e => dispatch({ type: "SET_FIELD", field: "meta_description", value: e.target.value })}
                    placeholder="Meta description for search engines…"
                    rows={3}
                    maxLength={160}
                    className="w-full px-3 py-2 rounded-xl text-sm bg-transparent outline-none resize-none"
                    style={{ border: "1px solid var(--border)", color: "var(--text-primary)" }}
                  />
                </div>
              </div>
            )}
          </div>

          {canDelete && (
            <div
              className="rounded-2xl overflow-hidden"
              style={{ border: "1px solid rgba(185,28,28,0.18)", background: "rgba(185,28,28,0.02)" }}
            >
              <button
                type="button"
                onClick={() => setDangerOpen(v => !v)}
                aria-expanded={dangerOpen}
                className="w-full flex items-center justify-between px-4 py-3 transition-opacity hover:opacity-70"
              >
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--breaking)" }}>
                  Danger zone
                </p>
                {dangerOpen
                  ? <ChevronUp   size={14} style={{ color: "var(--breaking)" }} />
                  : <ChevronDown size={14} style={{ color: "var(--breaking)" }} />
                }
              </button>
              {dangerOpen && (
                <div className="px-4 pb-4">
                  {deleteError && (
                    <p role="alert" className="text-xs mb-3" style={{ color: "var(--breaking)" }}>{deleteError}</p>
                  )}
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 transition-opacity hover:opacity-80"
                    style={{ background: "var(--breaking)", color: "#fff" }}
                  >
                    {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    {deleting ? "Deleting…" : `Delete ${mode === "video" ? "video" : "article"}`}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showPublishModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}
          onClick={() => { setShowPublishModal(false); setValidationErrors([]) }}
        >
          <div
            ref={publishModalRef}
            tabIndex={-1}
            className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
            onClick={e => e.stopPropagation()}
          >
            <div
              className="px-6 pt-6 pb-4"
              style={{
                background: publishIntent === "submit"
                  ? "linear-gradient(135deg, rgba(217,119,6,0.08), rgba(217,119,6,0.03))"
                  : publishIntent === "update"
                    ? "linear-gradient(135deg, rgba(22,163,74,0.08), rgba(22,163,74,0.03))"
                    : publishIntent === "archive"
                      ? "linear-gradient(135deg, rgba(185,28,28,0.08), rgba(185,28,28,0.03))"
                      : "linear-gradient(135deg, rgba(var(--accent-rgb),0.08), rgba(var(--accent-rgb),0.03))",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <div className="flex items-center gap-3 mb-1">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: publishIntent === "submit"
                      ? "rgba(217,119,6,0.12)"
                      : publishIntent === "update"
                        ? "rgba(22,163,74,0.12)"
                        : publishIntent === "archive"
                          ? "rgba(185,28,28,0.12)"
                          : "var(--accent-light)",
                  }}
                >
                  {publishIntent === "archive" ? (
                    <Archive
                      size={20}
                      style={{ color: "var(--breaking)" }}
                    />
                  ) : (
                    <ShieldAlert
                      size={20}
                      style={{
                        color: publishIntent === "submit"
                          ? "#d97706"
                          : publishIntent === "update"
                            ? "#16a34a"
                            : "var(--accent)",
                      }}
                    />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                    {publishIntent === "submit"
                      ? `Submit ${mode === "video" ? "video" : "article"} for review?`
                      : publishIntent === "update"
                        ? `Update live ${mode === "video" ? "video" : "article"}?`
                        : publishIntent === "archive"
                          ? `Archive this ${mode === "video" ? "video" : "article"}?`
                          : `Publish ${mode === "video" ? "video" : "article"} to the public?`}
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {publishIntent === "submit"
                      ? "You won't be able to edit this while it's under review."
                      : publishIntent === "update"
                        ? "Changes will be visible to all readers immediately."
                        : publishIntent === "archive"
                          ? `This ${mode === "video" ? "video" : "article"} will be removed from the public site.`
                          : `This will make the ${mode === "video" ? "video" : "article"} publicly visible right now.`}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-5">
              {validationErrors.length > 0 && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-xl text-xs leading-relaxed"
                  style={{ background: "rgba(185,28,28,0.07)", border: "1px solid rgba(185,28,28,0.12)", color: "var(--breaking)" }}
                >
                  <p className="font-bold mb-1.5">Please fix the following:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    {validationErrors.map((err, i) => <li key={i}>{err}</li>)}
                  </ul>
                </div>
              )}
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
                Before you {publishIntent === "submit" ? "submit" : publishIntent === "update" ? "update" : publishIntent === "archive" ? "archive" : "publish"}, confirm:
              </p>
              <div className="space-y-2.5">
                {(publishIntent === "archive" ? [
                  `${mode === "video" ? "Video" : "Article"} is no longer needed for public viewing`,
                  "Content will not be permanently deleted",
                  `You can restore this ${mode === "video" ? "video" : "article"} later if needed`,
                ] : [
                  "Headline is accurate and not misleading",
                  "All facts, names, and dates have been verified",
                  `${mode === "video" ? "Video" : "Article"} has been proofread for errors`,
                  "Cover image is appropriate and properly sourced",
                  "Category correctly classifies this content",
                ]).map((text, i) => <CheckItem key={i} text={text} />)}
              </div>
              <div
                className="mt-4 p-3 rounded-xl text-xs leading-relaxed"
                style={{
                  background: "rgba(185,28,28,0.05)",
                  border: `1px solid ${publishIntent === "archive" ? "rgba(185,28,28,0.2)" : "rgba(185,28,28,0.15)"}`,
                  color: "var(--text-secondary)",
                }}
              >
                <span className="font-bold" style={{ color: "var(--breaking)" }}>
                  {publishIntent === "archive" ? "Note: " : publishIntent === "submit" ? "Author responsibility: " : "Editorial responsibility: "}
                </span>
                {publishIntent === "archive"
                  ? `Archiving this ${mode === "video" ? "video" : "article"} will hide it from all public pages. You can change the status back to Published or Draft at any time.`
                  : <>By {publishIntent === "submit" ? "submitting" : publishIntent === "update" ? "updating" : "publishing"} this {mode === "video" ? "video" : "article"},{" "}
                    <strong>{user?.full_name ?? "you"}</strong>{" "}
                    {publishIntent === "submit"
                      ? "confirm that the content is ready for editorial review and meets this publication's standards."
                      : "confirm that the content is accurate, fair, and meets this publication's editorial standards."
                    }</>
                }
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-3">
              <button
                onClick={() => { setShowPublishModal(false); setValidationErrors([]) }}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}
              >
                Go back
              </button>
              <button
                onClick={confirmPublish}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 transition-opacity hover:opacity-85"
                style={{
                  background: publishIntent === "submit"
                    ? "#d97706"
                    : publishIntent === "update"
                      ? "#16a34a"
                      : publishIntent === "archive"
                        ? "var(--breaking)"
                        : "var(--accent)",
                  color: "#fff",
                }}
              >
                {saving
                  ? <Loader2 size={14} className="animate-spin" />
                  : publishIntent === "submit"
                    ? <><Globe size={14} /> Yes, submit for review</>
                    : publishIntent === "update"
                      ? <><RefreshCw size={14} /> Yes, update</>
                      : publishIntent === "archive"
                        ? <><Archive size={14} /> Yes, archive</>
                        : <><Globe size={14} /> Yes, publish</>
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Toggle({
  label, icon, checked, onChange,
}: {
  label:    string
  icon:     React.ReactNode
  checked:  boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between w-full px-3 py-2 rounded-xl transition-colors hover:bg-[var(--bg-subtle)]"
      style={{ border: "1px solid var(--border)" }}
    >
      <div className="flex items-center gap-2">
        <span style={{ color: checked ? "var(--accent)" : "var(--text-muted)" }}>{icon}</span>
        <span className="text-sm" style={{ color: "var(--text-primary)" }}>{label}</span>
      </div>
      <div
        className="w-9 h-5 rounded-full relative transition-colors flex-shrink-0"
        style={{ background: checked ? "var(--accent)" : "var(--bg-subtle)" }}
      >
        <div
          className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
          style={{
            left:       checked ? "calc(100% - 1.1rem)" : "0.125rem",
            background: checked ? "#fff" : "var(--text-muted)",
          }}
        />
      </div>
    </button>
  )
}

function CheckItem({ text }: { text: string }) {
  const [checked, setChecked] = useState(false)
  return (
    <button
      type="button"
      onClick={() => setChecked(v => !v)}
      className="flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl transition-colors hover:bg-[var(--bg-subtle)]"
      style={{
        border:     `1px solid ${checked ? "rgba(22,163,74,0.3)" : "var(--border)"}`,
        background: checked ? "rgba(22,163,74,0.04)" : "transparent",
      }}
    >
      <div
        className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 transition-all"
        style={{
          background: checked ? "#16a34a" : "var(--bg)",
          border:     `1.5px solid ${checked ? "#16a34a" : "var(--border)"}`,
        }}
      >
        {checked && <CheckCircle2 size={11} color="#fff" strokeWidth={3} />}
      </div>
      <span className="text-sm" style={{ color: checked ? "var(--text-primary)" : "var(--text-secondary)" }}>
        {text}
      </span>
    </button>
  )
}
