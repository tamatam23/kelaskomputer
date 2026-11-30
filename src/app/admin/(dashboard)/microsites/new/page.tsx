'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
}

export default function NewMicrositePage() {
  const router = useRouter()
  const [judul, setJudul] = useState('')
  const [kelas, setKelas] = useState('4')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const previewSlug = judul ? `${slugify(judul)}-k${kelas}` : `latihan-materi-k${kelas}`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!judul.trim()) return

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/admin/microsites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ judul, kelas }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Gagal membuat microsite.')
        setLoading(false)
        return
      }

      // Berhasil dibuat -> redirect ke halaman editor builder
      router.push(`/admin/microsites/${data.data.id}`)
    } catch (err) {
      setError('Terjadi kendala jaringan saat membuat microsite.')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl flex flex-col gap-6">
      {/* Page Head */}
      <div>
        <div className="text-xs font-mono text-neutral-500 mb-1">
          <Link href="/admin/microsites" className="underline hover:text-black">
            DAFTAR MICROSITE
          </Link>{' '}
          / BUAT BARU
        </div>
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-900 m-0">
          TAMBAH MICROSITE BARU
        </h2>
        <p className="text-xs font-mono text-neutral-500 mt-1 uppercase m-0">
          SIAPKAN HALAMAN MATERI LATIHAN &amp; SOAL UJIAN
        </p>
      </div>

      <hr className="border-0 border-t-[2px] border-dashed border-black/40 my-0" />

      {/* Form Card */}
      <div className="border-[2px] border-black bg-white p-6 sm:p-7">
        {error && (
          <div className="mb-5 p-3 bg-red-100 border-[2px] border-red-600 text-red-900 text-xs font-bold font-mono">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Input Judul */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 mb-1.5 font-mono">
              JUDUL MATERI / LATIHAN *
            </label>
            <input
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Latihan Excel Rumus SUM & AVERAGE"
              className="w-full p-3 text-sm bg-white border-[2px] border-black text-neutral-900 focus:outline-none focus:bg-amber-50 font-sans"
            />
            <p className="text-[11px] font-mono text-neutral-500 mt-1.5 m-0">
              Judul ini akan menjadi tajuk utama yang dibaca oleh siswa.
            </p>
          </div>

          {/* Pilih Kelas */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 mb-1.5 font-mono">
              TINGKAT KELAS *
            </label>
            <div className="grid grid-cols-4 gap-2 font-mono">
              {['3', '4', '5', '6'].map((k) => {
                const isSelected = kelas === k

                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKelas(k)}
                    className={`py-2.5 px-3 border-[2px] border-black text-xs font-bold text-center cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#FBE87F] text-black border-black font-black'
                        : 'bg-white text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    KELAS {k}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Preview Slug */}
          <div className="p-3 bg-neutral-100 border-[2px] border-dashed border-neutral-400 font-mono text-xs">
            <span className="text-neutral-500 font-bold block mb-1">
              PREVIEW LINK PUBLIK SISWA:
            </span>
            <span className="font-bold text-black break-all">
              https://[domain-sekolah]/s/{previewSlug}
            </span>
          </div>

          {/* Tombol Aksi */}
          <div className="pt-3 flex items-center justify-between gap-3 border-t-[2px] border-dashed border-neutral-300">
            <Link
              href="/admin/microsites"
              className="border-[2px] border-black bg-white hover:bg-neutral-100 text-black px-4 py-2.5 text-xs font-bold font-mono no-underline"
            >
              BATAL
            </Link>

            <button
              type="submit"
              disabled={loading || !judul.trim()}
              className="border-[2px] border-black bg-black hover:bg-neutral-800 text-white px-5 py-2.5 text-xs font-bold font-mono cursor-pointer transition-colors disabled:opacity-50"
            >
              {loading ? 'MEMBUAT...' : 'BUAT & BUKA BUILDER →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
