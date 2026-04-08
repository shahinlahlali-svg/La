// In-memory store — survives page reloads but resets on server restart.
// For permanent persistence, connect a database (Neon, Supabase, Upstash, etc.)
import { NextRequest, NextResponse } from 'next/server'
import type { Business } from '@/lib/store'

// Module-level map shared across all requests in the same server process
const DB = new Map<string, Business>()

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug')
  if (slug) {
    const business = DB.get(slug)
    if (!business) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(business)
  }
  // Return all
  return NextResponse.json(Array.from(DB.values()))
}

export async function POST(req: NextRequest) {
  try {
    const business: Business = await req.json()
    if (!business?.slug) return NextResponse.json({ error: 'Missing slug' }, { status: 400 })
    DB.set(business.slug, business)
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug')
  if (!slug) return NextResponse.json({ error: 'Missing slug' }, { status: 400 })
  DB.delete(slug)
  return NextResponse.json({ ok: true })
}
