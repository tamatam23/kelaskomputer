import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import db from '@/lib/db'
import ComponentRenderer, { KomponenItem } from '@/components/microsite/ComponentRenderer'

export const dynamic = 'force-dynamic'

interface StudentPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: StudentPageProps): Promise<Metadata> {
  const { slug } = await params

  try {
    const microsite = await db.microsite.findUnique({
      where: { slug },
      select: { judul: true, kelas: true, status: true },
    })

    if (!microsite || microsite.status !== 'published') {
      return {
        title: 'Materi Tidak Ditemukan — Latihan Komputer',
      }
    }

    return {
      title: `${microsite.judul} — Kelas ${microsite.kelas}`,
      description: `Materi dan tugas latihan komputer Kelas ${microsite.kelas}`,
    }
  } catch (error) {
    return {
      title: 'Latihan Ujian Komputer',
    }
  }
}

export default async function StudentPage({ params }: StudentPageProps) {
  const { slug } = await params

  const microsite = await db.microsite.findUnique({
    where: { slug },
    include: {
      komponens: {
        where: { tampil: true },
        orderBy: { urutan: 'asc' },
      },
    },
  })

  // Jika tidak ditemukan atau masih draft, tampilkan 404
  if (!microsite || microsite.status !== 'published') {
    notFound()
  }

  return (
    <main className="min-h-screen flex justify-center py-5 px-4 sm:px-6">
      <div className="w-full max-w-[430px] flex flex-col gap-4">
        {/* Navigasi Bar Atas (Kembali ke Pilih Kelas) */}
        <header className="flex items-center justify-between py-1">
          <Link
            href="/"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--surface)',
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-[2px] text-xs font-black hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <span>←</span> Pilih Kelas
          </Link>

          <div
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--yellow)',
            }}
            className="px-3 py-1 rounded-full border-[2px] text-[11px] font-black uppercase tracking-wider text-black"
          >
            Kelas {microsite.kelas}
          </div>
        </header>

        {/* Renderer Seluruh Komponen Sesuai Urutan */}
        <ComponentRenderer
          komponens={microsite.komponens as unknown as KomponenItem[]}
        />

        {/* Footer Note */}
        <footer className="text-center pt-2 pb-8">
          <p className="text-xs font-bold text-neutral-500 m-0">
            Kerjakan dan kumpulkan sebelum ujian ya! 💪
          </p>
        </footer>
      </div>
    </main>
  )
}
