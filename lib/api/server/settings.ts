import { cacheLife, cacheTag } from 'next/cache'
import { apiGet } from '../http'
import type { SiteSettings } from '../contracts'
import { DEFAULT_SITE_SETTINGS } from '../defaults'
import { withFallback } from './fallback'

async function loadSettings(): Promise<SiteSettings> {
  'use cache'
  cacheLife('hours')
  cacheTag('settings')

  return (await apiGet<SiteSettings>('/site/settings')) || DEFAULT_SITE_SETTINGS
}

export async function getSettings(): Promise<SiteSettings> {
  return withFallback(loadSettings(), DEFAULT_SITE_SETTINGS)
}
