import { randomBytes } from 'node:crypto'
import { createNeonAuth } from '@neon/auth/next/server'
import { env } from '../env'

const requireAuthSetting = (name: string, value: string | undefined): string | undefined => {
  if (!value && process.env.NODE_ENV === 'production') {
    throw new Error(`${name} must be set in production`)
  }
  return value
}

const authBaseUrl = requireAuthSetting('NEON_AUTH_BASE_URL', env.NEON_AUTH_BASE_URL)
const cookieSecret =
  requireAuthSetting('NEON_AUTH_COOKIE_SECRET', env.NEON_AUTH_COOKIE_SECRET) ??
  randomBytes(32).toString('base64')

export const auth = createNeonAuth({
  baseUrl: authBaseUrl ?? '',
  cookies: {
    secret: cookieSecret,
  },
})
