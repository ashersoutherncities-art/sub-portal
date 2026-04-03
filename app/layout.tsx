import type { Metadata } from 'next'
import { Providers } from '@/components/Providers'
import '@/app/globals.css'

export const metadata: Metadata = {
  title: 'Sub Portal - Southern Cities Construction',
  description: 'Subcontractor portal for Southern Cities Construction projects',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#f8f9fc] min-h-screen">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
