import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/components/AuthProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Cognify - Personalized Learning. Simplified.',
  description: 'AI-powered personalized learning assistant that helps students master difficult topics through custom study guides, quizzes, mind maps, and more.',
  keywords: 'AI learning, personalized education, study assistant, quiz generator, mind maps, study guides',
  authors: [{ name: 'Cognify Team' }],
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
