'use client'

import { useEffect, useState, Suspense } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Gift, Star, CheckCircle, Clock } from 'lucide-react'
import { getBusinessBySlug, saveBusiness, type Business, type Prize } from '@/lib/store'
import { decodePayload } from '@/lib/encode'
import RouletteWheel from '@/components/roulette-wheel'
import Confetti from '@/components/confetti'

// localStorage helpers — one spin per calendar day per slug
const STORAGE_KEY = (slug: string) => `spinavis_played_${slug}`

function getTodayKey() {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

function hasPlayedToday(slug: string): { played: boolean; prize: Prize | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY(slug))
    if (!raw) return { played: false, prize: null }
    const data = JSON.parse(raw)
    if (data.date !== getTodayKey()) return { played: false, prize: null }
    return { played: true, prize: data.prize ?? null }
  } catch {
    return { played: false, prize: null }
  }
}

function savePlayedToday(slug: string, prize: Prize) {
  try {
    localStorage.setItem(STORAGE_KEY(slug), JSON.stringify({ date: getTodayKey(), prize }))
  } catch {}
}

function SpinPageInner() {
  const { slug } = useParams<{ slug: string }>()
  const searchParams = useSearchParams()
  const [business, setBusiness] = useState<Business | null>(null)
  const [loading, setLoading] = useState(true)
  const [result, setResult] = useState<Prize | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [phase, setPhase] = useState<'ready' | 'won' | 'already_played'>('ready')
  const [alreadyPlayedPrize, setAlreadyPlayedPrize] = useState<Prize | null>(null)

  useEffect(() => {
    // 1. Decode depuis ?d=... (transmis par le lien de la page client)
    const encoded = searchParams.get('d')
    if (encoded) {
      const payload = decodePayload(encoded)
      if (payload) {
        const biz: Business = {
          id: slug, slug,
          name: payload.name,
          category: payload.category,
          slogan: payload.slogan,
          primaryColor: payload.primaryColor,
          logoUrl: payload.logoUrl,
          mainPhotoUrl: '',
          dishPhotos: [],
          promoText: payload.promoText,
          fontSize: payload.fontSize as Business['fontSize'],
          googleReviewLink: payload.googleReviewLink,
          prizes: payload.prizes.map((p, i) => ({ id: String(i), ...p })),
          socialLinks: payload.socialLinks,
          createdAt: '',
          reviewCount: 0,
        }
        saveBusiness(biz)
        setBusiness(biz)
        const { played, prize } = hasPlayedToday(slug)
        if (played) { setPhase('already_played'); setAlreadyPlayedPrize(prize) }
        setLoading(false)
        return
      }
    }
    // 2. Fallback localStorage
    const b = getBusinessBySlug(slug)
    setBusiness(b)
    const { played, prize } = hasPlayedToday(slug)
    if (played) { setPhase('already_played'); setAlreadyPlayedPrize(prize) }
    setLoading(false)
  }, [slug, searchParams])

  const handleResult = (prize: Prize) => {
    setResult(prize)
    setPhase('won')
    setShowConfetti(true)
    savePlayedToday(slug, prize)
    setTimeout(() => setShowConfetti(false), 4000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    )
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-bold text-xl">Page introuvable</h1>
        <Link href="/" className="text-sm text-primary hover:underline">Retour a l&apos;accueil</Link>
      </div>
    )
  }

  const primaryColor = business.primaryColor || '#d4a017'

  // ── Already played today ──────────────────────────────────
  if (phase === 'already_played') {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card/50 backdrop-blur-sm">
          <div className="max-w-lg mx-auto px-5 h-14 flex items-center gap-3">
            <Link
              href={`/r/${slug}`}
              className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft size={16} />
            </Link>
            <div className="flex-1">
              <p className="font-bold text-sm">{business.name}</p>
              <p className="text-xs text-muted-foreground">Roulette des cadeaux</p>
            </div>
            {business.logoUrl && (
              <img src={business.logoUrl} alt="logo" className="w-8 h-8 rounded-lg object-cover" />
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-5 py-10 max-w-lg mx-auto w-full text-center">
          {/* Icon */}
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ background: `${primaryColor}15`, border: `2px solid ${primaryColor}30` }}
          >
            <Clock size={40} style={{ color: primaryColor }} />
          </div>

          <h1 className="font-serif text-3xl font-bold mb-3 text-balance">
            Deja joue aujourd&apos;hui !
          </h1>
          <p className="text-muted-foreground text-sm mb-8 text-balance max-w-sm">
            Vous avez deja tourne la roulette aujourd&apos;hui. Revenez demain pour tenter votre chance a nouveau.
          </p>

          {/* Show today's prize if available */}
          {alreadyPlayedPrize && (
            <div
              className="rounded-2xl p-6 mb-8 w-full max-w-xs"
              style={{
                background: `${alreadyPlayedPrize.color}12`,
                border: `1.5px solid ${alreadyPlayedPrize.color}40`,
              }}
            >
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: alreadyPlayedPrize.color }}>
                Votre lot du jour
              </p>
              <div className="text-4xl mb-2">{alreadyPlayedPrize.emoji}</div>
              <p className="font-bold text-lg">{alreadyPlayedPrize.label}</p>
              <div
                className="mt-4 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold"
                style={{ background: alreadyPlayedPrize.color, color: '#fff' }}
              >
                <Gift size={15} />
                A presenter au comptoir
              </div>
            </div>
          )}

          {/* Countdown to tomorrow */}
          <p className="text-xs text-muted-foreground mb-8">
            La roulette se reinitialise chaque jour a minuit.
          </p>

          <Link
            href={`/r/${slug}`}
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-border hover:bg-secondary transition-colors text-sm font-semibold w-full max-w-xs"
          >
            <ArrowLeft size={15} />
            Retour a la page du commerce
          </Link>

          <div className="mt-10">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xs">S</div>
              Propulse par <span className="font-semibold text-primary ml-1">SpinAvis</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Confetti active={showConfetti} />

      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="max-w-lg mx-auto px-5 h-14 flex items-center gap-3">
          <Link
            href={`/r/${slug}`}
            className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="flex-1">
            <p className="font-bold text-sm">{business.name}</p>
            <p className="text-xs text-muted-foreground">Roulette des cadeaux</p>
          </div>
          {business.logoUrl && (
            <img src={business.logoUrl} alt="logo" className="w-8 h-8 rounded-lg object-cover" />
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-5 py-8 max-w-lg mx-auto w-full">

        {/* PHASE: READY OR SPINNING */}
        {phase === 'ready' && (
          <>
            <div className="text-center mb-8">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4"
                style={{ background: `${primaryColor}15`, color: primaryColor }}
              >
                <CheckCircle size={15} />
                Merci pour votre avis Google !
              </div>
              <h1 className="font-serif text-3xl font-bold mb-2 text-balance">
                Tournez la roulette
              </h1>
              <p className="text-muted-foreground text-sm text-balance">
                Cliquez sur la roue ou sur le bouton pour tenter votre chance.
              </p>
            </div>

            <RouletteWheel
              prizes={business.prizes}
              onResult={handleResult}
              size={typeof window !== 'undefined' && window.innerWidth < 400 ? 280 : 320}
            />

            {/* Lots apercu */}
            {business.prizes.length > 0 && (
              <div className="mt-8 w-full">
                <p className="text-xs text-muted-foreground text-center mb-3 uppercase tracking-widest font-semibold">
                  Lots a gagner
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {business.prizes.map(p => (
                    <div
                      key={p.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                      style={{ background: `${p.color}18`, border: `1px solid ${p.color}40`, color: '#f5f0e8' }}
                    >
                      {p.emoji} {p.label}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* PHASE: WON */}
        {phase === 'won' && result && (
          <div className="w-full text-center spin-in">
            {/* Big prize reveal */}
            <div
              className="rounded-3xl p-8 mb-6 mx-auto"
              style={{
                background: `linear-gradient(135deg, ${result.color}20, ${result.color}08)`,
                border: `2px solid ${result.color}50`,
                maxWidth: '360px',
              }}
            >
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center text-5xl mx-auto mb-5"
                style={{ background: `${result.color}25`, border: `3px solid ${result.color}60` }}
              >
                {result.emoji}
              </div>

              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: result.color }}>
                Felicitations !
              </p>
              <h2 className="font-serif text-3xl font-bold mb-3 text-balance">{result.label}</h2>
              <p className="text-muted-foreground text-sm mb-6 text-balance">
                Montrez cet ecran au comptoir pour beneficier de votre recompense.
              </p>

              <div
                className="flex items-center justify-center gap-2 py-3 px-5 rounded-2xl font-bold text-sm"
                style={{ background: result.color, color: '#fff' }}
              >
                <Gift size={17} />
                A presenter au comptoir
              </div>
            </div>

            {/* Stars */}
            <div className="flex justify-center gap-1 mb-4">
              {[1,2,3,4,5].map(i => (
                <Star key={i} size={20} fill={primaryColor} style={{ color: primaryColor }} />
              ))}
            </div>

            <p className="text-sm text-muted-foreground mb-8">
              Merci de soutenir <strong className="text-foreground">{business.name}</strong> avec votre avis !
            </p>

            {/* Actions */}
            <div className="flex flex-col gap-3 w-full max-w-xs mx-auto">
              <Link
                href={`/r/${slug}`}
                className="w-full py-3.5 rounded-xl text-sm font-semibold border border-border hover:bg-secondary transition-colors text-center"
              >
                Retour a la page du commerce
              </Link>
            </div>

            {/* SpinAvis branding */}
            <div className="mt-8">
              <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xs">S</div>
                Propulse par <span className="font-semibold text-primary ml-1">SpinAvis</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function SpinPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" /></div>}>
      <SpinPageInner />
    </Suspense>
  )
}
