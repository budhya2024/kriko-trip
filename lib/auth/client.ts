import { createAuthClient } from '@neon/auth/next'

export interface AuthClientError {
  message?: string
  status?: number
  code?: string
}

export interface SendVerificationOtpInput {
  email: string
  type: 'sign-in' | 'change-email' | 'email-verification' | 'forget-password'
}

export interface SignInEmailOtpInput {
  email: string
  otp: string
}

export interface AuthSessionData {
  user: {
    id: string
    email: string
    name: string
    image?: string | null
  }
  session: {
    id: string
    userId: string
  }
}

export interface ClientNeonAuth {
  signIn: {
    email: (params: { email: string; password?: string }) => Promise<{
      data?: AuthSessionData | null
      error?: AuthClientError | null
    }>
    social: (params: {
      provider: 'google' | 'github'
      callbackURL?: string
    }) => Promise<void>
    emailOtp: (params: SignInEmailOtpInput) => Promise<{
      data?: AuthSessionData | null
      error?: AuthClientError | null
    }>
  }
  signOut: () => Promise<void>
  useSession: () => {
    data: AuthSessionData | null
    isPending: boolean
    error: unknown
  }
  emailOtp: {
    sendVerificationOtp: (params: SendVerificationOtpInput) => Promise<{
      data?: unknown
      error?: AuthClientError | null
    }>
  }
  updateUser: (params: { name?: string }) => Promise<{
    data?: unknown
    error?: AuthClientError | null
  }>
}

export const authClient = createAuthClient() as unknown as ClientNeonAuth

let cachedToken: string | null = null
let cachedExp = 0

function parseTokenExpiry(token: string): number {
  try {
    const parts = token.split('.')
    if (parts.length < 2) {
      return 0
    }
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const decoded = window.atob(base64)
    const json = JSON.parse(decoded) as { exp?: number }
    return typeof json.exp === 'number' ? json.exp * 1000 : 0
  } catch {
    return 0
  }
}

const isJwt = (value: unknown): value is string =>
  typeof value === 'string' && value.split('.').length === 3

const AUTH_TOKEN_PATH = '/api/auth/token'

const readTokenField = (body: unknown): unknown =>
  typeof body === 'object' && body !== null && 'token' in body ? body.token : undefined

async function readSessionJwt(): Promise<string | null> {
  const response = await fetch(AUTH_TOKEN_PATH, { credentials: 'same-origin', cache: 'no-store' })
  if (!response.ok) {
    return null
  }
  const token = readTokenField(await response.json())
  return isJwt(token) ? token : null
}

export async function getAccessToken(forceRefresh = false): Promise<string | null> {
  if (typeof window === 'undefined') {
    return null
  }

  const now = Date.now()
  if (!forceRefresh && cachedToken && cachedExp - now > 60_000) {
    return cachedToken
  }

  try {
    const token = await readSessionJwt()
    cachedToken = token
    cachedExp = token ? parseTokenExpiry(token) : 0
    return token
  } catch {
    cachedToken = null
    cachedExp = 0
    return null
  }
}

export function clearAccessToken(): void {
  cachedToken = null
  cachedExp = 0
}

export const readAuthError = (error: unknown): AuthClientError | null => {
  if (typeof error !== 'object' || error === null || !('status' in error) || typeof error.status !== 'number') {
    return null
  }
  return {
    status: error.status,
    ...('message' in error && typeof error.message === 'string' ? { message: error.message } : {}),
    ...('code' in error && typeof error.code === 'string' ? { code: error.code } : {}),
  }
}

export async function runAuthCall<T>(
  call: () => Promise<T>,
): Promise<T | { data: null; error: AuthClientError }> {
  try {
    return await call()
  } catch (error: unknown) {
    const authError = readAuthError(error)
    if (authError) {
      return { data: null, error: authError }
    }
    throw error
  }
}
