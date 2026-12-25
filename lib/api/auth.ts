import { apiGet, apiSend } from './http'
import type { AuthConfig, AuthUser } from './contracts'

export type { AuthConfig, AuthUser }

const CUSTOMER_AUTH_PATH = '/auth/customer'

export async function fetchAuthConfig(): Promise<AuthConfig> {
  return apiGet<AuthConfig>('/auth/config')
}

export async function signInCustomer(email: string, password: string): Promise<AuthUser> {
  const result = await apiSend<{ user: AuthUser }>(`${CUSTOMER_AUTH_PATH}/sign-in`, 'POST', { email, password })
  return result.user
}

export async function signUpCustomer(name: string, email: string, password: string): Promise<AuthUser> {
  const result = await apiSend<{ user: AuthUser }>(`${CUSTOMER_AUTH_PATH}/sign-up`, 'POST', { name, email, password })
  return result.user
}

export async function requestCustomerSignInCode(email: string): Promise<void> {
  await apiSend<{ accepted: true }>(`${CUSTOMER_AUTH_PATH}/email-code`, 'POST', { email })
}

export async function signInCustomerWithCode(email: string, code: string): Promise<AuthUser> {
  const result = await apiSend<{ user: AuthUser }>(`${CUSTOMER_AUTH_PATH}/email-code/verify`, 'POST', { email, code })
  return result.user
}

export async function signOutCustomer(): Promise<void> {
  await apiSend<{ accepted: true }>(`${CUSTOMER_AUTH_PATH}/sign-out`, 'POST')
}

export async function verifyCustomerEmail(code: string): Promise<AuthUser> {
  const result = await apiSend<{ user: AuthUser }>(`${CUSTOMER_AUTH_PATH}/verify-email`, 'POST', { code })
  return result.user
}

export async function resendCustomerVerificationCode(): Promise<void> {
  await apiSend<{ accepted: true }>(`${CUSTOMER_AUTH_PATH}/verify-email/resend`, 'POST')
}

export async function requestCustomerEmailChange(newEmail: string): Promise<void> {
  await apiSend<{ accepted: true }>(`${CUSTOMER_AUTH_PATH}/email/change`, 'POST', { newEmail })
}

export async function confirmCustomerEmailChange(newEmail: string, code: string): Promise<AuthUser> {
  const result = await apiSend<{ user: AuthUser }>(`${CUSTOMER_AUTH_PATH}/email/change/confirm`, 'POST', { newEmail, code })
  return result.user
}
