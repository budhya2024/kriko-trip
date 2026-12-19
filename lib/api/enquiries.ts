import { apiGet, apiSend } from './http'
import type {
  CustomerBooking,
  CustomerBookingDetail,
  SubmitCallbackInput,
  SubmitCallbackResult,
  SubmitEnquiryInput,
  SubmitEnquiryResult,
  ValidateCouponInput,
  ValidateCouponResult,
} from './contracts'

const idempotencyHeaders = (idempotencyKey: string): RequestInit => ({
  headers: { 'Idempotency-Key': idempotencyKey },
})

export async function validateCoupon(input: ValidateCouponInput): Promise<ValidateCouponResult> {
  return apiSend<ValidateCouponResult>('/coupons/validate', 'POST', input)
}

export async function submitEnquiry(
  input: SubmitEnquiryInput,
  idempotencyKey: string,
): Promise<SubmitEnquiryResult> {
  return apiSend<SubmitEnquiryResult>('/enquiries', 'POST', input, idempotencyHeaders(idempotencyKey))
}

export async function submitCallbackRequest(
  input: SubmitCallbackInput,
  idempotencyKey: string,
): Promise<SubmitCallbackResult> {
  return apiSend<SubmitCallbackResult>('/callback-requests', 'POST', input, idempotencyHeaders(idempotencyKey))
}

export async function fetchMyBookings(): Promise<CustomerBooking[]> {
  return apiGet<CustomerBooking[]>('/me/bookings?limit=50')
}

export async function fetchMyBookingDetail(reference: string): Promise<CustomerBookingDetail> {
  return apiGet<CustomerBookingDetail>(`/me/bookings/${encodeURIComponent(reference)}`)
}
