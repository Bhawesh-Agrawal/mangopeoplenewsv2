"use client"

import { use } from "react"
import dynamic from "next/dynamic"

const AdminVideoEditorPage = dynamic(() => import("@/components/editor/AdminVideoEditorPage"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[60vh]">
      <div
        className="w-8 h-8 rounded-full animate-spin"
        style={{ border: "2px solid var(--border)", borderTop: "2px solid var(--accent)" }}
      />
    </div>
  ),
})

export default function VideoEditorEdit({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  return <AdminVideoEditorPage id={id} />
}
