'use client'

import { useEffect, useRef } from 'react'
import type { BlogViewPingResponse } from '@/lib/api/contracts'
import { apiSend } from '@/lib/api/http'

interface BlogViewTrackerProps {
  slug: string
}

export default function BlogViewTracker({ slug }: BlogViewTrackerProps) {
  const recordedSlugRef = useRef<string | null>(null)

  useEffect(() => {
    if (recordedSlugRef.current === slug) return
    recordedSlugRef.current = slug
    apiSend<BlogViewPingResponse>(`/blogs/${encodeURIComponent(slug)}/views`, 'POST').catch(() => null)
  }, [slug])

  return null
}
