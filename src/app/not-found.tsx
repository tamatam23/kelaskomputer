import React from 'react'
import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center py-8 px-4">
      <div
        style={{
          borderColor: 'var(--border)',
          backgroundColor: 'var(--surface)',
        }}
        className="w-full max-w-[400px] rounded-[24px] border-[2.5px] p-6 sm:p-8 text-center shadow-lg"
      >
        <div className="text-5xl mb-3">🔍</div>
        <h1 className="text-xl font-black mb-2 text-neutral-900 dark:text-neutral-50">
          Materi Belum Ditemukan
        </h1>
        <p className="text-xs sm:text-[13px] font-medium text-neutral-600 dark:text-neutral-400 leading-relaxed mb-6">
          Halaman materi ini mungkin belum dipublikasikan oleh Bapak/Ibu Guru atau tautan yang kamu buka kurang tepat.
        </p>

        <Link
          href="/"
          style={{
            backgroundColor: 'var(--yellow)',
            borderColor: 'var(--border)',
            color: 'var(--text)',
          }}
          className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-full border-[2.5px] font-black text-sm transition-transform hover:-translate-y-0.5 active:translate-y-0.5 no-underline"
        >
          <span>🏠</span> Kembali ke Pilih Kelas
        </Link>
      </div>
    </main>
  )
}
