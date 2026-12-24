import type { Destination, TravelTheme } from '@/lib/api/contracts'

export interface NavDestination {
  slug: string
  name: string
  region: string
  isFeatured: boolean
}

export interface NavTheme {
  slug: string
  name: string
}

export interface SiteNavigation {
  destinations: NavDestination[]
  themes: NavTheme[]
}

export const hasPublishedTours = (item: { packageCount: number }): boolean => item.packageCount > 0

export const formatTourCount = (count: number): string =>
  `${String(count).padStart(2, '0')} ${count === 1 ? 'Tour' : 'Tours'}`

export const EMPTY_SITE_NAVIGATION: SiteNavigation = { destinations: [], themes: [] }

export const toNavDestination = (destination: Destination): NavDestination => ({
  slug: destination.slug,
  name: destination.name,
  region: destination.region,
  isFeatured: destination.isFeatured,
})

export const toNavTheme = (theme: TravelTheme): NavTheme => ({
  slug: theme.slug,
  name: theme.name,
})

export const destinationHref = (slug: string): string =>
  `/tour-packages?destination=${encodeURIComponent(slug)}`

export const themeHref = (slug: string): string => `/tour-packages?theme=${encodeURIComponent(slug)}`

export const featuredFirst = (destinations: NavDestination[]): NavDestination[] => [
  ...destinations.filter((destination) => destination.isFeatured),
  ...destinations.filter((destination) => !destination.isFeatured),
]
