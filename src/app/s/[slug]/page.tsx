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
    <div className="student-page">
      {/* Navigasi Bar Atas (Kembali ke Pilih Kelas) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}
      >
        <Link
          href="/"
          style={{
            border: '2px solid var(--border)',
            borderRadius: '999px',
            backgroundColor: 'var(--surface)',
            color: 'var(--text)',
            padding: '6px 14px',
            fontSize: '12px',
            fontWeight: 800,
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span>←</span> Pilih Kelas
        </Link>

        <div
          style={{
            border: '2px solid var(--border)',
            borderRadius: '999px',
            backgroundColor: 'var(--yellow)',
            color: '#1A1A1A',
            padding: '5px 12px',
            fontSize: '11px',
            fontWeight: 800,
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
          }}
        >
          Kelas {microsite.kelas}
        </div>
      </div>

      {/* Renderer Seluruh Komponen Sesuai Urutan */}
      <ComponentRenderer
        komponens={microsite.komponens as unknown as KomponenItem[]}
      />

      {/* Footer Note */}
      <div className="student-footer-note">
        Kerjakan dan kumpulkan sebelum ujian ya! 💪
      </div>
    </div>
  )
}
