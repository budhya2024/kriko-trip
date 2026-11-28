import { apiGet, apiSend } from './http'
import type {
  CustomerProfileData,
  LoyaltyTransactionItem,
  UpdateCustomerProfilePayload,
} from './contracts'

export type { CustomerProfileData, LoyaltyTransactionItem, UpdateCustomerProfilePayload }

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

export async function fetchMyLoyaltyTransactions(): Promise<LoyaltyTransactionItem[]> {
  return apiGet<LoyaltyTransactionItem[]>('/me/loyalty/transactions')
}
