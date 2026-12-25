import type { EnquiryDurationPreference, EnquiryItineraryStyle, EnquiryTravelMode } from '@/lib/api/contracts'

export interface ItineraryDay {
  day: number
  title: string
  description: string
  transport?: string | null
  meals?: string | null
  stay?: string | null
  activities?: string[]
  images?: string[]
}

export interface PackageFaq {
  id?: string
  question: string
  answer: string
  sortOrder?: number
}

export interface HotelInfo {
  name: string | null
  stars: number | null
  room: string | null
  amenities: string[] | null
}

export interface TripFacts {
  groupSize?: string
  languages?: string
  ageRange?: string
  bestSeason?: string
  meals?: string
  transport?: string
  departureTime?: string
  petPolicy?: string
  startingPoint?: string
  endingPoint?: string
}

export interface TourPackage {
  id: string
  slug: string
  title: string
  subtitle?: string | null
  location: string
  destination: string
  duration: string
  days: number
  nights: number
  travelType: string
  category?: string
  theme?: string
  price: number
  pricePaise: number
  originalPrice?: number
  originalPricePaise?: number | null
  rating: number
  reviewsCount: number
  bookedTripsCount?: number
  description: string
  image: string
  images: string[]
  featured?: boolean
  badgeLabel?: string | null
  overview?: string
  highlights?: string[]
  itinerary?: ItineraryDay[]
  inclusions?: string[]
  exclusions?: string[]
  hotelName?: string
  hotelStars?: number
  hotel?: HotelInfo | null
  tripFacts?: TripFacts | null
  faqs?: PackageFaq[]
}

export type SortOption = 'popular' | 'price-low' | 'price-high' | 'duration' | 'newest'

export type TravellerGroupId = 'adults' | 'children' | 'infants' | 'seniors'

export type TravellerCounts = Record<TravellerGroupId, number>

export interface TripPreferences {
  duration: EnquiryDurationPreference
  travelMode: EnquiryTravelMode
  itineraryStyle: EnquiryItineraryStyle
  travellers: TravellerCounts
}

export interface EnquiryLeadContact {
  customerName: string
  customerEmail: string
  phoneCountryCode: string
  phone: string
  travelDate: string
  travellers: number
}

export interface CapturedEnquiryLead {
  reference: string
  followUpToken: string
  sentContact: EnquiryLeadContact
}

export interface SubmittedEnquiry {
  reference: string
  name: string
  travelDate: string
  travellers: number
  phone: string
  preferences: TripPreferences
}
