'use client'
import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'

/** Refreshes the page in the admin's live-preview pane whenever the draft autosaves. */
export function LivePreview() {
  const router = useRouter()
  return <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={typeof window !== 'undefined' ? window.location.origin : ''} />
}
