// SpinAvis — localStorage data layer

export interface Prize {
  id: string
  label: string
  color: string
  emoji: string
}

export interface SocialLinks {
  instagram?: string
  facebook?: string
  tiktok?: string
  website?: string
}

export interface Business {
  id: string
  slug: string
  // Identité
  name: string
  category: string
  slogan: string
  // Media (base64 ou URL)
  logoUrl: string
  mainPhotoUrl: string
  dishPhotos: string[]
  // Liens
  googleReviewLink: string
  socialLinks: SocialLinks
  // Marketing
  promoText: string
  fontSize: 'sm' | 'md' | 'lg' | 'xl'
  primaryColor: string
  // Roulette
  prizes: Prize[]
  // Meta
  createdAt: string
  reviewCount: number
}

const STORE_KEY = 'spinavis_businesses'

export function getAllBusinesses(): Business[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function getBusinessBySlug(slug: string): Business | null {
  const all = getAllBusinesses()
  return all.find((b) => b.slug === slug) ?? null
}

export function getBusinessById(id: string): Business | null {
  const all = getAllBusinesses()
  return all.find((b) => b.id === id) ?? null
}

export function saveBusiness(business: Business): void {
  if (typeof window === 'undefined') return
  const all = getAllBusinesses()
  const idx = all.findIndex((b) => b.id === business.id)
  if (idx >= 0) all[idx] = business
  else all.push(business)
  localStorage.setItem(STORE_KEY, JSON.stringify(all))
}

export function deleteBusiness(id: string): void {
  if (typeof window === 'undefined') return
  const all = getAllBusinesses().filter((b) => b.id !== id)
  localStorage.setItem(STORE_KEY, JSON.stringify(all))
}

export function incrementReviewCount(slug: string): void {
  const all = getAllBusinesses()
  const idx = all.findIndex((b) => b.slug === slug)
  if (idx >= 0) {
    all[idx].reviewCount = (all[idx].reviewCount ?? 0) + 1
    localStorage.setItem(STORE_KEY, JSON.stringify(all))
  }
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    + '-' + Math.random().toString(36).slice(2, 6)
}

export const DEFAULT_PRIZES: Prize[] = [
  { id: '1', label: 'Café offert',        color: '#c0392b', emoji: '☕' },
  { id: '2', label: 'Dessert offert',     color: '#d4a017', emoji: '🍰' },
  { id: '3', label: '-10% sur votre note',color: '#2ecc71', emoji: '💸' },
  { id: '4', label: 'Boisson offerte',    color: '#3498db', emoji: '🥤' },
  { id: '5', label: 'Entrée offerte',     color: '#9b59b6', emoji: '🥗' },
  { id: '6', label: 'Tentez encore !',    color: '#e67e22', emoji: '🎲' },
  { id: '7', label: 'Anniversaire surprise', color: '#1abc9c', emoji: '🎂' },
  { id: '8', label: 'Pizza offerte',      color: '#e74c3c', emoji: '🍕' },
]

export const CATEGORIES = [
  'Restaurant',
  'Pizzeria',
  'Café / Bar',
  'Salon de coiffure',
  'Institut de beauté',
  'Boulangerie',
  'Brasserie',
  'Fast-food',
  'Épicerie',
  'Autre commerce',
]

export const FONT_SIZES: Record<string, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
}
