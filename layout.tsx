import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google'
import './globals.css'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'SpinAvis — Boostez vos avis Google avec la roulette',
  description: 'SpinAvis transforme chaque client en ambassadeur. Scannez, donnez votre avis, gagnez une récompense. La solution gamifiée pour restaurants, cafés, salons et tous les commerçants.',
  keywords: 'avis Google, roulette, récompenses, restaurant, café, booster avis',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`${plusJakarta.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
