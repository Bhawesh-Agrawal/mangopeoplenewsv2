import Mention from "@tiptap/extension-mention"
import { mergeAttributes } from "@tiptap/core"
import { type SuggestionProps, type SuggestionKeyDownProps } from "@tiptap/suggestion"
import { shift } from "@floating-ui/dom"
import React from "react"
import { createRoot, type Root } from "react-dom/client"
import ArticleMentionSuggestion from "./ArticleMentionSuggestion"

export interface ArticleMentionAttrs {
  id: string
  label: string
  slug: string
}

let dropdownRoot: Root | null = null
let dropdownElement: HTMLDivElement | null = null

let preselectedText: string | null = null

export function setPreselectedText(text: string | null) {
  preselectedText = text
}

const ArticleMentionExtension = Mention.extend({
  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (element) =>
          element.getAttribute("data-article-id") ?? element.getAttribute("data-id"),
        renderHTML: (attributes) => ({
          "data-article-id": attributes.id,
          "data-id": attributes.id,
        }),
      },
      label: {
        default: null,
        parseHTML: (element) =>
          element.getAttribute("data-label") ?? element.textContent,
        renderHTML: (attributes) => ({
          "data-label": attributes.label,
        }),
      },
      slug: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-slug"),
        renderHTML: (attributes) => ({
          "data-slug": attributes.slug,
        }),
      },
      mentionSuggestionChar: {
        default: "@",
        parseHTML: () => "@",
        renderHTML: () => ({}),
      },
    }
  },

  renderHTML({ node, HTMLAttributes }) {
    const attrs = node.attrs as ArticleMentionAttrs
    return [
      "a",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        href: `/article/${attrs.slug ?? ""}`,
        "data-type": "mention",
        class: "mention-article",
        target: "_blank",
        rel: "noopener noreferrer",
      }),
      attrs.label ?? "",
    ]
  },

  parseHTML() {
    return [
      {
        tag: 'a[data-type="mention"][data-article-id]',
        getAttrs: (element) => {
          const el = element as HTMLElement
          const id = el.getAttribute("data-article-id") ?? el.getAttribute("data-id")
          if (!id) return false
          return {
            id,
            label: el.getAttribute("data-label") ?? el.textContent ?? "",
            slug: el.getAttribute("data-slug") ?? "",
            mentionSuggestionChar: "@",
          }
        },
      },
      {
        tag: 'span[data-type="mention"][data-article-id]',
        getAttrs: (element) => {
          const el = element as HTMLElement
          const id = el.getAttribute("data-article-id") ?? el.getAttribute("data-id")
          if (!id) return false
          return {
            id,
            label: el.getAttribute("data-label") ?? el.textContent ?? "",
            slug: el.getAttribute("data-slug") ?? "",
            mentionSuggestionChar: "@",
          }
        },
      },
    ]
  },
}).configure({
  HTMLAttributes: {
    class: "mention-article",
  },
  deleteTriggerWithBackspace: false,
  suggestion: {
    char: "@",
    allowSpaces: true,
    allowedPrefixes: null,
    debounce: 300,
    minQueryLength: 0,
    placement: "bottom",
    floatingUi: {
      middleware: [shift()],
    },

    items: () => [],

    render: () => {
      let root: Root | null = null
      let el: HTMLDivElement | null = null
      let unmount: (() => void) | null = null

      const cleanup = () => {
        root?.unmount()
        unmount?.()
        root = null
        unmount = null
        el = null
        dropdownRoot = null
        dropdownElement = null
      }

      return {
        onStart: (props: SuggestionProps) => {
          el = document.createElement("div")
          el.style.zIndex = "9999"
          el.style.borderRadius = "12px"
          el.style.overflow = "hidden"
          el.style.boxShadow = "0 8px 30px rgba(0,0,0,0.12)"
          el.style.minWidth = "280px"
          el.style.maxWidth = "min(380px, calc(100vw - 32px))"
          el.style.maxHeight = "320px"
          el.style.overflowY = "auto"

          // Floating UI handles positioning, autoUpdate on scroll/resize, flip, outside-click dismiss
          unmount = props.mount(el)

          el.style.background = "var(--bg-surface, #fff)"
          el.style.border = "1px solid var(--bg-muted, #e5e7eb)"

          root = createRoot(el)
          dropdownRoot = root
          dropdownElement = el
          root.render(React.createElement(ArticleMentionSuggestion, props))
        },

        onUpdate(props: SuggestionProps) {
          root?.render(React.createElement(ArticleMentionSuggestion, props))
        },

        onKeyDown(props: SuggestionKeyDownProps) {
          if (props.event.key === "Escape") {
            cleanup()
            return true
          }
          return false
        },

        onExit() {
          cleanup()
        },
      }
    },

    command: (props) => {
      const item = props.props as ArticleMentionAttrs
      
      if (preselectedText) {
        const textToRestore = preselectedText
        preselectedText = null
        
        props.editor
          .chain()
          .focus()
          .deleteRange(props.range)
          .insertContent({
            type: 'text',
            text: textToRestore,
            marks: [{ type: 'link', attrs: { href: `/article/${item.slug}` } }],
          })
          .insertContent(' ')
          .run()
      } else {
        props.editor
          .chain()
          .focus()
          .deleteRange(props.range)
          .setLink({ href: `/article/${item.slug}` })
          .run()
      }
    },
  },
})

export default ArticleMentionExtension
