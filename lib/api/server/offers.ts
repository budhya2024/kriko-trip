import { cacheLife, cacheTag } from 'next/cache'
import { apiGet } from '../http'
import type { OfferItem } from '../contracts'

export async function getOffers(): Promise<OfferItem[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('offers')

  const data = await apiGet<OfferItem[]>('/offers')
  return Array.isArray(data) ? data : []
}
