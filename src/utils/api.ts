import { API_BASE_URL, API_KEY, API_KEY_HEADER } from '../config'
import useAuthStore from '../store/useAuthStore'

interface ApiFetchOptions extends RequestInit {
  requireAuth?: boolean
}

export function buildApiHeaders(options?: {
  hasBody?: boolean
  token?: string | null
  extraHeaders?: HeadersInit
}): Headers {
  const headers = new Headers(options?.extraHeaders)

  if (API_KEY && !headers.has(API_KEY_HEADER)) {
    headers.set(API_KEY_HEADER, API_KEY)
  }

  if (options?.hasBody && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (options?.token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${options.token}`)
  }

  return headers
}

export function isTokenExpired(expiration: string | null): boolean {
  if (!expiration) return false
  const expiresAt = Date.parse(expiration)
  if (Number.isNaN(expiresAt)) return false
  return Date.now() >= expiresAt
}

export async function apiFetch(path: string, options: ApiFetchOptions = {}): Promise<Response> {
  const { requireAuth = false, headers: extraHeaders, ...rest } = options
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`

  const authState = useAuthStore.getState()
  const token = authState.token

  if (requireAuth) {
    if (!token || isTokenExpired(authState.tokenExpiration)) {
      authState.logout()
      throw new Error('Sesión expirada. Volvé a iniciar sesión.')
    }
  }

  const headers = buildApiHeaders({
    hasBody: rest.body !== undefined,
    token: token && !isTokenExpired(authState.tokenExpiration) ? token : null,
    extraHeaders,
  })

  const response = await fetch(url, { ...rest, headers })

  if (response.status === 401 && requireAuth) {
    useAuthStore.getState().logout()
    throw new Error('Sesión expirada o no autorizada. Volvé a iniciar sesión.')
  }

  return response
}
