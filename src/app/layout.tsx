import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Microsite Builder Latihan Ujian',
  description: 'Platform latihan ujian untuk siswa SD kelas 3–6',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        {children}
      </body>
    </html>
  )
}
