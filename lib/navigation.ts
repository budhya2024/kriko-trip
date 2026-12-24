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

const TRAVEL_ZONES: ReadonlyArray<{ zone: string; regions: readonly string[] }> = [
  {
    zone: 'North India',
    regions: ['Jammu and Kashmir', 'Ladakh', 'Himachal Pradesh', 'Uttarakhand', 'Punjab', 'Haryana', 'Delhi', 'Chandigarh'],
  },
  {
    zone: 'South India',
    regions: ['Kerala', 'Tamil Nadu', 'Karnataka', 'Andhra Pradesh', 'Telangana', 'Puducherry'],
  },
  {
    zone: 'East & Northeast',
    regions: [
      'West Bengal',
      'Sikkim',
      'Meghalaya',
      'Assam',
      'Odisha',
      'Arunachal Pradesh',
      'Nagaland',
      'Manipur',
      'Mizoram',
      'Tripura',
      'Bihar',
      'Jharkhand',
    ],
  },
  {
    zone: 'West India',
    regions: ['Goa', 'Rajasthan', 'Gujarat', 'Maharashtra', 'Dadra and Nagar Haveli and Daman and Diu'],
  },
  {
    zone: 'Central & Heritage',
    regions: ['Uttar Pradesh', 'Madhya Pradesh', 'Chhattisgarh'],
  },
  {
    zone: 'Islands & Coastal',
    regions: ['Andaman and Nicobar Islands', 'Lakshadweep'],
  },
]

const ZONE_BY_REGION = new Map(
  TRAVEL_ZONES.flatMap(({ zone, regions }) =>
    [zone, ...regions].map((region) => [region.toLowerCase(), zone] as const),
  ),
)

const ZONE_ORDER = new Map(TRAVEL_ZONES.map(({ zone }, index) => [zone, index]))

const OTHER_DESTINATIONS = 'More Destinations'

export interface DestinationZoneGroup {
  zone: string
  destinations: NavDestination[]
}

const travelZoneOf = (region: string): string =>
  ZONE_BY_REGION.get(region.trim().toLowerCase()) ?? (region.trim() || OTHER_DESTINATIONS)

export const groupDestinationsByZone = (destinations: NavDestination[]): DestinationZoneGroup[] => {
  const groups = new Map<string, NavDestination[]>()
  for (const destination of featuredFirst(destinations)) {
    const zone = travelZoneOf(destination.region)
    groups.set(zone, [...(groups.get(zone) ?? []), destination])
  }
  const zoneRank = (zone: string): number => ZONE_ORDER.get(zone) ?? TRAVEL_ZONES.length
  return Array.from(groups, ([zone, zoneDestinations]) => ({ zone, destinations: zoneDestinations })).sort(
    (first, second) => zoneRank(first.zone) - zoneRank(second.zone),
  )
}
