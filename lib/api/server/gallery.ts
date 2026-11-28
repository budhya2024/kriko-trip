import { cacheLife, cacheTag } from 'next/cache'
import { apiGet, apiGetEnvelope } from '../http'
import type { GalleryCategory, GalleryItem } from '../contracts'

const GALLERY_PAGE_SIZE = 100

interface GalleryPage {
  items: GalleryItem[]
  totalPages: number
}

const emptyGalleryPage: GalleryPage = { items: [], totalPages: 1 }

export async function getGalleryCategories(): Promise<GalleryCategory[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('gallery')

  try {
    const data = await apiGet<GalleryCategory[]>('/gallery/categories')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

async function getGalleryPage(page: number, limit: number): Promise<GalleryPage> {
  'use cache'
  cacheLife('hours')
  cacheTag('gallery')

  const params = new URLSearchParams({ page: String(page), limit: String(limit) })
  try {
    const response = await apiGetEnvelope<GalleryItem[]>(`/gallery?${params.toString()}`)
    return {
      items: Array.isArray(response.data) ? response.data : [],
      totalPages: response.meta?.totalPages ?? 1,
    }
  } catch {
    return emptyGalleryPage
  }
}

export async function getGalleryItems(limit: number): Promise<GalleryItem[]> {
  const firstPage = await getGalleryPage(1, limit)
  return firstPage.items
}

export async function getAllGalleryItems(): Promise<GalleryItem[]> {
  const firstPage = await getGalleryPage(1, GALLERY_PAGE_SIZE)
  const remainingPageNumbers = Array.from(
    { length: Math.max(0, firstPage.totalPages - 1) },
    (_, index) => index + 2,
  )
  const remainingPages = await Promise.all(
    remainingPageNumbers.map((page) => getGalleryPage(page, GALLERY_PAGE_SIZE)),
  )
  return [firstPage, ...remainingPages].flatMap((page) => page.items)
}
