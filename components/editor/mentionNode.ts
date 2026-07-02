import Mention from "@tiptap/extension-mention"
import { mergeAttributes } from "@tiptap/core"
import { type SuggestionProps, type SuggestionKeyDownProps } from "@tiptap/suggestion"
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

    items: () => [],

    render: () => {
      let root: Root | null = null
      let el: HTMLDivElement | null = null

      const positionDropdown = (props: SuggestionProps) => {
        if (!el) return
        const rect = props.clientRect?.()
        if (rect) {
          el.style.left = `${rect.left}px`
          el.style.top = `${rect.bottom + 4}px`
        }
      }

      return {
        onStart: (props: SuggestionProps) => {
          el = document.createElement("div")
          el.style.position = "absolute"
          el.style.zIndex = "9999"
          el.style.borderRadius = "12px"
          el.style.overflow = "hidden"
          el.style.boxShadow = "0 8px 30px rgba(0,0,0,0.12)"
          el.style.background = "#fff"
          el.style.border = "1px solid #e5e7eb"
          el.style.minWidth = "280px"
          el.style.maxWidth = "380px"
          el.style.maxHeight = "320px"
          el.style.overflowY = "auto"
          document.body.appendChild(el)
          dropdownElement = el

          positionDropdown(props)

          root = createRoot(el)
          dropdownRoot = root
          root.render(React.createElement(ArticleMentionSuggestion, props))
        },

        onUpdate(props: SuggestionProps) {
          positionDropdown(props)
          root?.render(React.createElement(ArticleMentionSuggestion, props))
        },

        onKeyDown(props: SuggestionKeyDownProps) {
          if (props.event.key === "Escape") {
            dropdownRoot?.unmount()
            dropdownElement?.remove()
            dropdownRoot = null
            dropdownElement = null
            return true
          }
          return false
        },

        onExit() {
          dropdownRoot?.unmount()
          dropdownElement?.remove()
          dropdownRoot = null
          dropdownElement = null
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
          .insertContent(textToRestore)
          .setTextSelection({
            from: props.range.from,
            to: props.range.from + textToRestore.length,
          })
          .setLink({ href: `/article/${item.slug}` })
          .setTextSelection(props.range.from + textToRestore.length)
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
