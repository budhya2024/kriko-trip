import { createHmac } from 'node:crypto'
import { env } from '@/lib/env'

const INTERNAL_REQUEST_HEADER = 'X-KrikoTrip-Internal'
const INTERNAL_REQUEST_MESSAGE = 'krikotrip-internal-api'

const deriveInternalRequestToken = (secret: string): string =>
  createHmac('sha256', secret).update(INTERNAL_REQUEST_MESSAGE).digest('hex')

const internalRequestToken = env.REVALIDATE_SECRET
  ? deriveInternalRequestToken(env.REVALIDATE_SECRET)
  : undefined

export const applyInternalRequestHeader = (headers: Headers): void => {
  if (internalRequestToken) {
    headers.set(INTERNAL_REQUEST_HEADER, internalRequestToken)
  }
}
