import { env } from '../env'
import { notifySessionExpired, refreshCustomerSession } from '../auth/session'
import { ApiError } from './errors'

const API_PREFIX = '/api/v1'
const REQUEST_TIMEOUT_MS = 15_000

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface PaginatedMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  facets?: unknown
}

export interface ApiResponseEnvelope<T, M = PaginatedMeta> {
  data: T
  meta?: M
}

interface ErrorEnvelope {
  error: {
    code?: string
    message?: string
    details?: unknown
    requestId?: string
  }
}

const isBrowser = (): boolean => typeof window !== 'undefined'

const getBaseUrl = (): string =>
  isBrowser() ? env.NEXT_PUBLIC_API_URL : env.API_URL || env.NEXT_PUBLIC_API_URL

export const buildApiUrl = (path: string): string => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${getBaseUrl()}${API_PREFIX}${cleanPath}`
}

const isErrorEnvelope = (body: unknown): body is ErrorEnvelope =>
  typeof body === 'object' && body !== null && 'error' in body

const isDataEnvelope = <T>(body: unknown): body is ApiResponseEnvelope<T, unknown> =>
  typeof body === 'object' && body !== null && 'data' in body

const readBody = async (response: Response): Promise<unknown> => {
  if (response.status === 204) {
    return undefined
  }
  const contentType = response.headers.get('content-type') ?? ''
  return contentType.includes('application/json') ? response.json() : response.text()
}

const toApiError = (response: Response, body: unknown): ApiError => {
  if (isErrorEnvelope(body)) {
    return new ApiError(response.status, {
      code: body.error.code ?? 'UNKNOWN_ERROR',
      message: body.error.message ?? response.statusText,
      details: body.error.details,
      requestId: body.error.requestId,
    })
  }
  return new ApiError(response.status, {
    code: 'HTTP_ERROR',
    message: typeof body === 'string' && body.length > 0 ? body : response.statusText,
  })
}

const serializeBody = (body: unknown): BodyInit | undefined => {
  if (body === undefined) {
    return undefined
  }
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    return body
  }
  return JSON.stringify(body)
}

const prepareHeaders = (options: RequestInit | undefined, body: unknown): Headers => {
  const headers = new Headers(options?.headers)
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  if (!isFormData && body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  return headers
}

const applyServerRequestHeaders = async (headers: Headers): Promise<void> => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { applyInternalRequestHeader } = await import('./server/internal-request')
    applyInternalRequestHeader(headers)
  }
}

const isAuthPath = (path: string): boolean => path.startsWith('/auth/')

const withRequestTimeout = (callerSignal: AbortSignal | null | undefined): AbortSignal => {
  const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  return callerSignal ? AbortSignal.any([callerSignal, timeoutSignal]) : timeoutSignal
}

const request = async (
  path: string,
  method: HttpMethod,
  body: unknown,
  options: RequestInit | undefined,
  authenticate: boolean,
): Promise<Response> => {
  const targetUrl = buildApiUrl(path)
  const headers = prepareHeaders(options, body)
  await applyServerRequestHeaders(headers)
  const useSessionCookies = authenticate && isBrowser()

  const send = () =>
    fetch(targetUrl, {
      ...options,
      method,
      headers,
      body: serializeBody(body),
      ...(useSessionCookies ? { credentials: 'include' as const } : {}),
      signal: withRequestTimeout(options?.signal),
    })

  const response = await send()
  if (response.status !== 401 || !useSessionCookies || isAuthPath(path)) {
    return response
  }

  if (!(await refreshCustomerSession())) {
    notifySessionExpired()
    return response
  }
  return send()
}

const readEnvelope = async <T, M>(response: Response): Promise<ApiResponseEnvelope<T, M>> => {
  const body = await readBody(response)
  if (!response.ok) {
    throw toApiError(response, body)
  }
  if (isDataEnvelope<T>(body)) {
    return body as ApiResponseEnvelope<T, M>
  }
  return { data: body as T }
}

export const apiGetRaw = async <T>(path: string, options?: RequestInit, authenticate = false): Promise<T> => {
  const response = await request(path, 'GET', undefined, options, authenticate)
  const body = await readBody(response)
  if (!response.ok) {
    throw toApiError(response, body)
  }
  return body as T
}

export const apiSendRaw = async <T>(
  path: string,
  method: Exclude<HttpMethod, 'GET'>,
  body?: unknown,
  options?: RequestInit,
): Promise<T> => {
  const response = await request(path, method, body, options, true)
  const responseBody = await readBody(response)
  if (!response.ok) {
    throw toApiError(response, responseBody)
  }
  return responseBody as T
}

export const apiGetBlob = async (path: string, accept: string): Promise<Blob> => {
  const response = await request(path, 'GET', undefined, { headers: { Accept: accept } }, true)
  if (!response.ok) {
    throw toApiError(response, await readBody(response))
  }
  return response.blob()
}

export const apiGet = async <T>(path: string, options?: RequestInit): Promise<T> => {
  const response = await request(path, 'GET', undefined, options, true)
  return (await readEnvelope<T, unknown>(response)).data
}

export const apiGetEnvelope = async <T, M = PaginatedMeta>(
  path: string,
  options?: RequestInit,
): Promise<ApiResponseEnvelope<T, M>> => {
  const response = await request(path, 'GET', undefined, options, true)
  return readEnvelope<T, M>(response)
}

export const apiSend = async <T>(
  path: string,
  method: Exclude<HttpMethod, 'GET'>,
  body?: unknown,
  options?: RequestInit,
): Promise<T> => {
  const response = await request(path, method, body, options, true)
  return (await readEnvelope<T, unknown>(response)).data
}
