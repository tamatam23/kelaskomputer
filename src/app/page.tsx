import React from 'react'
import Link from 'next/link'
import db from '@/lib/db'
import ClassSelector, { PublishedMicrosite } from '@/components/ClassSelector'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  let microsites: PublishedMicrosite[] = []

  try {
    microsites = await db.microsite.findMany({
      where: {
        status: 'published',
      },
      select: {
        id: true,
        judul: true,
        kelas: true,
        slug: true,
        diupdateAt: true,
        publishedAt: true,
      },
      orderBy: {
        publishedAt: 'desc',
      },
    })
  } catch (err) {
    console.error('Error loading microsites for homepage:', err)
  }

  return (
    <main className="min-h-screen flex justify-center py-6 px-4 sm:px-6">
      <div className="w-full max-w-[430px] flex flex-col gap-4">
        {/* Hero Card Utama */}
        <section
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface)',
          }}
          className="rounded-[24px] border-[2.5px] p-5 sm:p-6 text-center relative overflow-hidden"
        >
          {/* Badge Atas */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-[2px] border-black text-[11px] font-black uppercase tracking-wider bg-amber-300 text-black mb-3">
            <span>✨</span> Portal Latihan Ujian
          </div>

          <h1 className="text-2xl sm:text-[26px] font-black tracking-tight leading-tight text-neutral-900 dark:text-neutral-50 mb-2">
            Latihan Komputer
          </h1>
          <p className="text-xs sm:text-[13.5px] font-medium text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-[340px] mx-auto">
            Yuk pilih kelasmu untuk melihat panduan tugas, video tutorial, dan mengunduh file latihan praktikum! 👇
          </p>
        </section>

        {/* Grid 2x2 Navigasi Kelas */}
        <section>
          <ClassSelector microsites={microsites} />
        </section>

        {/* Kartu Petunjuk Siswa */}
        <section
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface)',
          }}
          className="rounded-[22px] border-[2.5px] p-4 sm:p-5 text-left"
        >
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-neutral-500 mb-1.5">
            CARA BELAJAR DARI RUMAH
          </div>
          <ul className="text-xs sm:text-[13px] font-medium text-neutral-700 dark:text-neutral-300 space-y-1.5 pl-4 list-disc">
            <li>Pilih kelasmu di atas sesuai jenjang kelas saat ini.</li>
            <li>Simak gambar contoh soal dan video tutorialnya.</li>
            <li>Klik tombol kuning untuk <strong>download file latihan</strong> langsung ke komputermu.</li>
            <li>Selesaikan latihan dan kumpulkan tepat waktu.</li>
          </ul>
        </section>

        {/* Footer & Link Guru */}
        <footer className="text-center pt-2 pb-6 flex flex-col items-center gap-2">
          <p className="text-xs font-semibold text-neutral-500">
            Dipersiapkan oleh Guru Komputer · Tanpa perlu login 💪
          </p>
          <Link
            href="/admin/login"
            className="text-[11px] font-bold text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 underline underline-offset-2 transition-colors"
          >
            Akses Panel Guru / Admin
          </Link>
        </footer>
      </div>
    </main>
  )
}
