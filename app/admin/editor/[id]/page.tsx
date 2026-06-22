"use client"

import { use } from "react"
import AdminEditorPage from "@/components/editor/AdminEditorPage"

export default function EditorEdit({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  return <AdminEditorPage id={id} />
}
