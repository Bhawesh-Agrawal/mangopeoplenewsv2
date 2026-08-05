"use client"

import { useEffect, forwardRef } from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import LinkExtension from "@tiptap/extension-link"
import ContentMentionExtension from "./ContentMentionExtension"
import ExternalLinkExtension from "./externalLinkNode"
import { convertBulletsToHtml } from "@/lib/storyContent"

interface MangoBiteEditorProps {
  content: string
  onUpdate: (html: string) => void
  editorRef: React.MutableRefObject<ReturnType<typeof useEditor> | null>
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const MangoBiteEditor = forwardRef<ReturnType<typeof useEditor>, MangoBiteEditorProps>(
  ({ content, onUpdate, editorRef }, _ref) => {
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
        ContentMentionExtension,
        ExternalLinkExtension,
      ],
      content: convertBulletsToHtml(content) || "",
      onUpdate: ({ editor }) => {
        onUpdate(editor.getHTML())
      },
    })

    useEffect(() => {
      if (editor) {
        editorRef.current = editor
      }
    }, [editor, editorRef])

    useEffect(() => {
      return () => {
        editorRef.current = null
      }
    }, [editorRef])

    if (!editor) {
      return (
        <div
          className="min-h-[150px] px-3 py-2.5"
          style={{ color: "var(--text-muted)" }}
        >
          Loading editor…
        </div>
      )
    }

    return (
      <div className="mango-bite-editor">
        <style>{`
          .mango-bite-editor .ProseMirror {
            min-height: 150px;
            max-height: 400px;
            overflow-y: auto;
            outline: none;
            color: var(--text-primary);
            line-height: 1.75;
            font-size: 14px;
            padding: 12px;
          }
          .mango-bite-editor .ProseMirror p.is-editor-empty:first-child::before {
            color: var(--text-muted);
            content: attr(data-placeholder);
            float: left;
            height: 0;
            pointer-events: none;
          }
          .mango-bite-editor .ProseMirror a {
            color: var(--accent);
            text-decoration: underline;
          }
          .mango-bite-editor .ProseMirror a.mention-article {
            color: var(--accent);
            background: var(--accent-light);
            padding: 1px 6px;
            border-radius: 4px;
            text-decoration: underline;
            text-underline-offset: 2px;
            text-decoration-thickness: 1px;
            font-weight: 500;
            cursor: pointer;
            transition: background 0.15s;
          }
          .mango-bite-editor .ProseMirror a.mention-article:hover {
            background: var(--accent);
            color: #fff;
          }
          .mango-bite-editor .ProseMirror a.external-link {
            color: var(--accent);
            text-decoration: underline;
            text-underline-offset: 2px;
            font-weight: 500;
          }
          .mango-bite-editor .ProseMirror ul {
            padding-left: 1.5rem;
            margin: 0.5em 0;
            list-style: disc;
          }
          .mango-bite-editor .ProseMirror ol {
            padding-left: 1.5rem;
            margin: 0.5em 0;
            list-style: decimal;
          }
          .mango-bite-editor .ProseMirror li {
            display: list-item;
            margin: 0.2em 0;
            color: var(--text-primary);
          }
        `}</style>
        <EditorContent editor={editor} />
      </div>
    )
  }
)

MangoBiteEditor.displayName = "MangoBiteEditor"

export default MangoBiteEditor
