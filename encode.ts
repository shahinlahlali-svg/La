/**
 * SpinAvis — encode/decode business data into a URL-safe base64 string.
 * This allows all data to live inside the QR code URL itself — no server needed.
 *
 * We strip heavy fields (photos) from the encoded payload to keep the URL short.
 * Only what the customer needs to see is encoded.
 */

import type { Business } from './store'

export interface PublicBusinessPayload {
  name: string
  category: string
  slogan: string
  primaryColor: string
  logoUrl: string          // kept — usually small or empty
  promoText: string
  fontSize: string
  googleReviewLink: string
  prizes: { label: string; color: string; emoji: string }[]
  socialLinks: { instagram?: string; facebook?: string; tiktok?: string; website?: string }
}

/** Strip heavy fields, return lean payload */
export function toPublicPayload(b: Business): PublicBusinessPayload {
  return {
    name: b.name,
    category: b.category,
    slogan: b.slogan,
    primaryColor: b.primaryColor,
    logoUrl: b.logoUrl,          // base64 logos can be large; if > 200 chars, omit
    promoText: b.promoText,
    fontSize: b.fontSize,
    googleReviewLink: b.googleReviewLink,
    prizes: b.prizes.map(p => ({ label: p.label, color: p.color, emoji: p.emoji })),
    socialLinks: b.socialLinks,
  }
}

/** Encode payload to URL-safe base64 */
export function encodePayload(payload: PublicBusinessPayload): string {
  try {
    const json = JSON.stringify(payload)
    // btoa only works with latin-1; use encodeURIComponent to handle unicode
    const encoded = btoa(encodeURIComponent(json).replace(/%([0-9A-F]{2})/g,
      (_, p1) => String.fromCharCode(parseInt(p1, 16))))
    // Make URL-safe
    return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
  } catch {
    return ''
  }
}

/** Decode URL-safe base64 back to payload */
export function decodePayload(encoded: string): PublicBusinessPayload | null {
  try {
    // Restore standard base64
    let b64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    while (b64.length % 4) b64 += '='
    const json = decodeURIComponent(
      atob(b64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    )
    return JSON.parse(json) as PublicBusinessPayload
  } catch {
    return null
  }
}

/** Build the full QR URL for a given business */
export function buildQrUrl(business: Business, origin: string): string {
  const slug = business.slug
  const payload = toPublicPayload(business)
  // If logo is a very large base64, strip it to keep URL shorter
  if (payload.logoUrl && payload.logoUrl.length > 2000) {
    payload.logoUrl = ''
  }
  const encoded = encodePayload(payload)
  if (!encoded) return `${origin}/r/${slug}`
  return `${origin}/r/${slug}?d=${encoded}`
}
