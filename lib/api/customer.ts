import { apiGet, apiSend } from './http'

export interface CustomerLoyalty {
  pointsBalance: number
  pointsLifetime: number
  tier: 'silver_explorer' | 'gold_explorer' | 'platinum_elite'
}

export interface CustomerProfileData {
  id: string
  name: string
  email: string
  emailVerified: boolean
  avatarUrl: string | null
  phoneCountryCode: string | null
  phone: string | null
  location: string | null
  bio: string | null
  marketingOptIn: boolean
  loyalty: CustomerLoyalty
  profileComplete: boolean
  profileCompletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface UpdateCustomerProfilePayload {
  name?: string
  phoneCountryCode?: string | null
  phone?: string | null
  location?: string | null
  bio?: string | null
  marketingOptIn?: boolean
}

export async function fetchMyProfile(): Promise<CustomerProfileData> {
  return apiGet<CustomerProfileData>('/me')
}

export async function updateMyProfile(
  payload: UpdateCustomerProfilePayload,
): Promise<CustomerProfileData> {
  return apiSend<CustomerProfileData>('/me', 'PATCH', payload)
}

export async function uploadMyAvatar(
  file: File,
): Promise<{ avatarMediaId: string; avatarUrl: string }> {
  const formData = new FormData()
  formData.append('file', file)
  return apiSend<{ avatarMediaId: string; avatarUrl: string }>('/me/avatar', 'PUT', formData)
}

export async function deleteMyAvatar(): Promise<{ success: boolean }> {
  return apiSend<{ success: boolean }>('/me/avatar', 'DELETE')
}

export type LoyaltyEntryType = 'reserve' | 'release' | 'commit' | 'earn' | 'adjust' | 'expire'

export interface LoyaltyTransactionItem {
  id: string
  enquiryId: string | null
  entryType: LoyaltyEntryType
  points: number
  balanceAfter: number
  note: string | null
  createdAt: string
}

export async function fetchMyLoyaltyTransactions(): Promise<LoyaltyTransactionItem[]> {
  return apiGet<LoyaltyTransactionItem[]>('/me/loyalty/transactions')
}
