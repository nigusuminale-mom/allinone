const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

const ACCESS_TOKEN_KEY = 'all-in-one-access-token'
const REFRESH_TOKEN_KEY = 'all-in-one-refresh-token'

export interface ApiEnvelope<T> {
  success: boolean
  message: string
  data: T
  timestamp: string
}

export function getStoredTokens() {
  return {
    accessToken: localStorage.getItem(ACCESS_TOKEN_KEY),
    refreshToken: localStorage.getItem(REFRESH_TOKEN_KEY),
  }
}

export function setStoredTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearStoredTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken } = getStoredTokens()
  if (!refreshToken) return null

  const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
  if (!res.ok) {
    clearStoredTokens()
    return null
  }
  const payload = (await res.json()) as ApiEnvelope<{
    accessToken: string
    refreshToken: string
  }>
  if (payload.success && payload.data?.accessToken) {
    setStoredTokens(payload.data.accessToken, payload.data.refreshToken)
    return payload.data.accessToken
  }
  return null
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  retryOnAuth = true
): Promise<T> {
  const { accessToken } = getStoredTokens()
  const headers = new Headers(options.headers)
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (response.status === 401 && retryOnAuth) {
    const newAccessToken = await refreshAccessToken()
    if (newAccessToken) {
      return apiRequest<T>(path, options, false)
    }
  }

  const json = (await response.json()) as ApiEnvelope<T>
  if (!response.ok || !json.success) {
    throw new Error(json.message || `Request failed (${response.status})`)
  }
  return json.data
}

export const backendApi = {
  health: () => apiRequest<{ service: string; status: string }>('/health'),
  login: (email: string, password: string) =>
    apiRequest<{
      accessToken: string
      refreshToken: string
      user: { id: string; fullName: string; email: string; phone?: string; roles: string[] }
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (fullName: string, email: string, password: string, role: string, phone?: string) =>
    apiRequest<{
      accessToken: string
      refreshToken: string
      user: { id: string; fullName: string; email: string; phone?: string; roles: string[] }
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, phone, password, role: role.toUpperCase() }),
    }),
  listBusinesses: () => apiRequest<unknown[]>('/businesses'),
  listProducts: (page = 0, size = 20) => apiRequest<unknown>(`/products?page=${page}&size=${size}`),
  createCheckout: (payload: unknown) =>
    apiRequest<unknown>('/checkouts', { method: 'POST', body: JSON.stringify(payload) }),
  listCustomerOrders: () => apiRequest<unknown[]>('/orders'),
  verifyDeliveryOtp: (assignmentId: string, otp: string) =>
    apiRequest<string>(`/delivery/assignments/${assignmentId}/verify-otp`, {
      method: 'POST',
      body: JSON.stringify({ otp }),
    }),
}
