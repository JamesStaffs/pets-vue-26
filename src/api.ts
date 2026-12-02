import type { ApiErrorBody, ApiIssue } from './types'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const TOKEN_KEY = 'pets-api-token'
export type UserRole = 'admin' | 'sponsor'
export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY)
export const saveToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token)
  window.dispatchEvent(new Event('pets-session-changed'))
}
export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY)
  window.dispatchEvent(new Event('pets-session-changed'))
}
export function getTokenRole(): UserRole | null {
  const token = getToken()
  if (!token) return null
  try {
    const encodedPayload = token.split('.')[1]
    if (!encodedPayload) return null
    const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(
      atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')),
    ) as { role?: string }
    return payload.role === 'admin' || payload.role === 'sponsor'
      ? payload.role
      : null
  } catch {
    return null
  }
}
function fieldName(path: (string | number)[] = []): string {
  const field = String(path[path.length - 1] ?? '')
  const labels: Record<string, string> = {
    name: 'Name',
    email: 'Email',
    password: 'Password',
    city: 'City',
    species: 'Species',
    adopted: 'Adoption status',
    newsletterSubscribed: 'Newsletter preference',
  }
  return (
    labels[field] ??
    (field ? field[0].toUpperCase() + field.slice(1) : 'This value')
  )
}
export function formatApiError(body: ApiErrorBody): string[] {
  const issues: ApiIssue[] = body.errors ?? body.validation ?? []
  if (issues.length)
    return issues.map((issue) => {
      const field = fieldName(issue.path)
      const message = issue.message.toLowerCase()
      if (message.includes('too small') || message.includes('at least'))
        return `${field} is too short. Please check the value and try again.`
      if (message.includes('invalid email'))
        return 'Enter a valid email address.'
      if (message.includes('expected'))
        return `Check the format of ${field.toLowerCase()}.`
      return `${field}: ${issue.message}`
    })
  if (body.message === 'Invalid email or password')
    return ['The email address or password is incorrect.']
  if (
    body.message === 'Authentication required' ||
    body.message === 'Token has been revoked'
  )
    return ['Your session has expired. Please log in again.']
  return [body.message ?? 'Something went wrong. Please try again.']
}
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body && !headers.has('Content-Type'))
    headers.set('Content-Type', 'application/json')
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch {
    throw new Error(
      'Could not connect to the API. Check that it is running and try again.',
    )
  }
  if (response.status === 204) return undefined as T
  const text = await response.text()
  const body = text ? (JSON.parse(text) as T & ApiErrorBody) : undefined
  if (!response.ok) {
    if (response.status === 401) clearToken()
    throw new Error(formatApiError(body ?? {}).join('\n'))
  }
  return body as T
}
