import Mention from "@tiptap/extension-mention"
import { mergeAttributes } from "@tiptap/core"
import { type SuggestionProps, type SuggestionKeyDownProps } from "@tiptap/suggestion"
import { shift } from "@floating-ui/dom"
import React from "react"
import { createRoot, type Root } from "react-dom/client"
import ExternalLinkSuggestion from "./ExternalLinkSuggestion"

export interface ExternalLinkAttrs {
  href: string
  label?: string
}

let dropdownRoot: Root | null = null
let dropdownElement: HTMLDivElement | null = null

let preselectedText: string | null = null

export function setExternalLinkPreselectedText(text: string | null) {
  preselectedText = text
}

const ExternalLinkExtension = Mention.extend({
  name: "externalLink",

  addAttributes() {
    return {
      href: {
        default: null,
        parseHTML: (element) => element.getAttribute("href"),
        renderHTML: (attributes) => ({
          href: attributes.href,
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
      externalLinkChar: {
        default: "*",
        parseHTML: () => "*",
        renderHTML: () => ({}),
      },
    }
  },

  renderHTML({ node, HTMLAttributes }) {
    const attrs = node.attrs as ExternalLinkAttrs
    return [
      "a",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        href: attrs.href ?? "",
        "data-type": "external-link",
        class: "external-link",
        target: "_blank",
        rel: "nofollow noopener noreferrer",
      }),
      attrs.label ?? attrs.href ?? "",
    ]
  },

  parseHTML() {
    return [
      {
        tag: 'a[data-type="external-link"]',
        getAttrs: (element) => {
          const el = element as HTMLElement
          const href = el.getAttribute("href")
          if (!href) return false
          return {
            href,
            label: el.getAttribute("data-label") ?? el.textContent ?? "",
            externalLinkChar: "*",
          }
        },
      },
    ]
  },
}).configure({
  HTMLAttributes: {
    class: "external-link",
  },
  deleteTriggerWithBackspace: false,
  suggestion: {
    char: "*",
    allowSpaces: true,
    allowedPrefixes: null,
    debounce: 0,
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
          el.style.minWidth = "300px"
          el.style.maxWidth = "min(380px, calc(100vw - 32px))"

          unmount = props.mount(el)

          el.style.background = "var(--bg-surface, #fff)"
          el.style.border = "1px solid var(--bg-muted, #e5e7eb)"

          root = createRoot(el)
          dropdownRoot = root
          dropdownElement = el
          root.render(React.createElement(ExternalLinkSuggestion, props))
        },

        onUpdate(props: SuggestionProps) {
          root?.render(React.createElement(ExternalLinkSuggestion, props))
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
      const item = props.props as unknown as ExternalLinkAttrs

      if (preselectedText) {
        const textToRestore = preselectedText
        preselectedText = null

        props.editor
          .chain()
          .focus()
          .deleteRange(props.range)
          .insertContent({
            type: "text",
            text: textToRestore,
            marks: [{ type: "link", attrs: { href: item.href, rel: "nofollow noopener noreferrer" } }],
          })
          .insertContent(" ")
          .run()
      } else {
        const label = item.label || item.href
        props.editor
          .chain()
          .focus()
          .deleteRange(props.range)
          .insertContent({
            type: "text",
            text: label,
            marks: [{ type: "link", attrs: { href: item.href, rel: "nofollow noopener noreferrer" } }],
          })
          .insertContent(" ")
          .run()
      }
    },
  },
})

export default ExternalLinkExtension
