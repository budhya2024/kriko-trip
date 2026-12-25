import { saveBlobAsFile } from '../download'
import { apiGet, apiGetBlob, apiSend } from './http'
import type {
  CustomerBooking,
  SubmitCallbackInput,
  SubmitCallbackResult,
  SubmitEnquiryInput,
  SubmitEnquiryResult,
  UpdateEnquiryInput,
  UpdateEnquiryResult,
} from './contracts'

const idempotencyHeaders = (idempotencyKey: string): RequestInit => ({
  headers: { 'Idempotency-Key': idempotencyKey },
})

export async function submitEnquiry(
  input: SubmitEnquiryInput,
  idempotencyKey: string,
): Promise<SubmitEnquiryResult> {
  return apiSend<SubmitEnquiryResult>('/enquiries', 'POST', input, idempotencyHeaders(idempotencyKey))
}

export async function updateEnquiry(reference: string, input: UpdateEnquiryInput): Promise<UpdateEnquiryResult> {
  return apiSend<UpdateEnquiryResult>(`/enquiries/${encodeURIComponent(reference)}`, 'PATCH', input)
}

export async function submitCallbackRequest(
  input: SubmitCallbackInput,
  idempotencyKey: string,
): Promise<SubmitCallbackResult> {
  return apiSend<SubmitCallbackResult>('/callback-requests', 'POST', input, idempotencyHeaders(idempotencyKey))
}

export async function fetchMyBookings(signal?: AbortSignal): Promise<CustomerBooking[]> {
  return apiGet<CustomerBooking[]>('/me/bookings?limit=50', { signal })
}

export async function downloadMyBookingVoucher(reference: string): Promise<void> {
  const voucher = await apiGetBlob(`/me/bookings/${encodeURIComponent(reference)}/voucher`, 'application/pdf')
  saveBlobAsFile(voucher, `krikotrip-voucher-${reference}.pdf`)
}
