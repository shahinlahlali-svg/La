'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import type { Prize } from '@/lib/store'

interface RouletteWheelProps {
  prizes: Prize[]
  onResult: (prize: Prize) => void
  disabled?: boolean
  size?: number
}

export default function RouletteWheel({
  prizes,
  onResult,
  disabled = false,
  size = 320,
}: RouletteWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isSpinning, setIsSpinning] = useState(false)
  const currentRotationRef = useRef(0)
  const animRef = useRef<number | null>(null)

  const drawWheel = useCallback(
    (rot: number) => {
      const canvas = canvasRef.current
      if (!canvas || prizes.length === 0) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const cx = size / 2
      const cy = size / 2
      const r = size / 2 - 6
      const arc = (2 * Math.PI) / prizes.length

      ctx.clearRect(0, 0, size, size)

      // Outer glow ring
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, r + 5, 0, 2 * Math.PI)
      ctx.strokeStyle = '#d4a017'
      ctx.lineWidth = 5
      ctx.shadowColor = 'rgba(212,160,23,0.5)'
      ctx.shadowBlur = 10
      ctx.stroke()
      ctx.restore()

      prizes.forEach((prize, i) => {
        const startAngle = rot + i * arc
        const endAngle = startAngle + arc

        ctx.save()
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, r, startAngle, endAngle)
        ctx.closePath()
        ctx.fillStyle = prize.color
        ctx.fill()
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'
        ctx.lineWidth = 1.5
        ctx.stroke()
        ctx.restore()

        // Emoji
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(startAngle + arc / 2)
        ctx.textAlign = 'right'
        ctx.shadowColor = 'rgba(0,0,0,0.5)'
        ctx.shadowBlur = 3
        ctx.font = `${size > 280 ? 17 : 14}px sans-serif`
        ctx.fillText(prize.emoji ?? '🎁', r - 18, 7)

        // Label
        const maxLen = size > 280 ? 12 : 9
        const label = prize.label.length > maxLen ? prize.label.slice(0, maxLen) + '…' : prize.label
        ctx.font = `bold ${size > 280 ? 10 : 8}px system-ui, sans-serif`
        ctx.fillStyle = 'rgba(255,255,255,0.92)'
        ctx.fillText(label, r - 36, 7)
        ctx.restore()
      })

      // Center hub
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, size * 0.085, 0, 2 * Math.PI)
      const grad = ctx.createRadialGradient(cx - 3, cy - 3, 0, cx, cy, size * 0.085)
      grad.addColorStop(0, '#f5d060')
      grad.addColorStop(1, '#a07810')
      ctx.fillStyle = grad
      ctx.shadowColor = 'rgba(0,0,0,0.4)'
      ctx.shadowBlur = 6
      ctx.fill()
      ctx.strokeStyle = 'rgba(0,0,0,0.4)'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.restore()

      ctx.save()
      ctx.font = `bold ${size > 280 ? 10 : 8}px system-ui, sans-serif`
      ctx.fillStyle = '#0a0a0f'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('SPIN', cx, cy)
      ctx.restore()
    },
    [prizes, size],
  )

  // Draw on mount and when prizes change
  useEffect(() => {
    drawWheel(currentRotationRef.current)
  }, [prizes, drawWheel])

  const spin = useCallback(() => {
    if (isSpinning || disabled || prizes.length === 0) return
    setIsSpinning(true)

    const winnerIndex = Math.floor(Math.random() * prizes.length)
    const arc = (2 * Math.PI) / prizes.length
    const targetAngle = 1.5 * Math.PI - (winnerIndex * arc + arc / 2)
    const extraSpins = (6 + Math.floor(Math.random() * 4)) * 2 * Math.PI
    const finalRotation = currentRotationRef.current + extraSpins + (targetAngle - (currentRotationRef.current % (2 * Math.PI)))

    const startTime = performance.now()
    const duration = 4200 + Math.random() * 800
    const startRot = currentRotationRef.current

    const animate = (time: number) => {
      const elapsed = time - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 4)
      const rot = startRot + (finalRotation - startRot) * eased

      currentRotationRef.current = rot
      drawWheel(rot)

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate)
      } else {
        currentRotationRef.current = finalRotation
        drawWheel(finalRotation)
        setIsSpinning(false)
        onResult(prizes[winnerIndex])
      }
    }

    animRef.current = requestAnimationFrame(animate)
  }, [isSpinning, disabled, prizes, drawWheel, onResult])

  useEffect(() => {
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current) }
  }, [])

  if (prizes.length === 0) {
    return (
      <div
        className="rounded-full flex items-center justify-center"
        style={{ width: size, height: size, background: '#1e1e2e', border: '4px solid #d4a017' }}
      >
        <p className="text-muted-foreground text-sm text-center px-4">
          Ajoutez des lots pour configurer la roulette
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Pointer arrow — fixed, outside canvas */}
      <div style={{ color: '#d4a017', fontSize: '28px', lineHeight: 1, filter: 'drop-shadow(0 0 6px rgba(212,160,23,0.8))', marginBottom: '-8px' }}>
        ▼
      </div>

      <div
        style={{
          filter: 'drop-shadow(0 0 28px rgba(212,160,23,0.35))',
          borderRadius: '50%',
          overflow: 'hidden',
        }}
        onClick={!disabled ? spin : undefined}
      >
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          style={{
            cursor: disabled || isSpinning ? 'default' : 'pointer',
            display: 'block',
          }}
        />
      </div>

      <button
        onClick={spin}
        disabled={disabled || isSpinning}
        className="px-10 py-4 rounded-full font-bold text-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: isSpinning
            ? 'linear-gradient(135deg, #a07810, #c8960e)'
            : 'linear-gradient(135deg, #d4a017, #f0c040)',
          color: '#0a0a0f',
          boxShadow: isSpinning ? 'none' : '0 0 24px rgba(212,160,23,0.5)',
        }}
      >
        {isSpinning ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="40" strokeDashoffset="15" />
            </svg>
            La roue tourne...
          </span>
        ) : (
          'TOURNER LA ROUE !'
        )}
      </button>
    </div>
  )
}
