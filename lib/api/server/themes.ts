import { cacheLife, cacheTag } from 'next/cache'
import { apiGet } from '../http'
import type { TravelTheme } from '../contracts'
import { hasPublishedTours } from '@/lib/navigation'

export async function getTravelThemes(): Promise<TravelTheme[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('themes')

  try {
    const themes = await apiGet<TravelTheme[]>('/themes')
    return themes.filter(hasPublishedTours)
  } catch {
    return []
  }
}
