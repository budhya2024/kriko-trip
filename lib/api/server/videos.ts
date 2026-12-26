import { cacheLife, cacheTag } from 'next/cache'
import { apiGet } from '../http'
import type { TrendingVideo } from '../contracts'

export async function getTrendingVideos(): Promise<TrendingVideo[]> {
  'use cache'
  cacheLife('hours')
  cacheTag('videos')

  const data = await apiGet<TrendingVideo[]>('/videos')
  return Array.isArray(data) ? data : []
}
