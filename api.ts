// Client-side helpers to sync with the server API
// All data is saved both to localStorage (instant UI) and to the API (shared/persistent)
import type { Business } from '@/lib/store'

const BASE = '/api/business'

export async function apiSaveBusiness(business: Business): Promise<void> {
  try {
    await fetch(BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(business),
    })
  } catch (e) {
    console.error('[SpinAvis] apiSaveBusiness failed:', e)
  }
}

export async function apiGetBusiness(slug: string): Promise<Business | null> {
  try {
    const res = await fetch(`${BASE}?slug=${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export async function apiDeleteBusiness(slug: string): Promise<void> {
  try {
    await fetch(`${BASE}?slug=${encodeURIComponent(slug)}`, { method: 'DELETE' })
  } catch (e) {
    console.error('[SpinAvis] apiDeleteBusiness failed:', e)
  }
}
