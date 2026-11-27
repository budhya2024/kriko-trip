import { cacheLife, cacheTag } from 'next/cache'
import { apiGet } from '../http'
import type { Destination } from '../contracts'
import { hasPublishedTours } from '@/lib/navigation'

async function fetchDestinations(path: string): Promise<Destination[]> {
  try {
    const destinations = await apiGet<Destination[]>(path)
    return destinations.filter(hasPublishedTours)
  } catch {
    return []
  }
}

export async function getFeaturedDestinations(): Promise<Destination[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('destinations')

  return fetchDestinations('/destinations?featured=true')
}

export async function getAllDestinations(): Promise<Destination[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('destinations')

  return fetchDestinations('/destinations')
}
