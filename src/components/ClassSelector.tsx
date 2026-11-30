'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'

export interface PublishedMicrosite {
  id: string
  judul: string
  kelas: string
  slug: string
  diupdateAt: string | Date | null
  publishedAt: string | Date | null
}

interface ClassSelectorProps {
  microsites: PublishedMicrosite[]
}

const CLASS_CONFIGS = [
  {
    kelas: '3',
    label: 'Kelas 3',
    sub: 'PowerPoint & Animasi',
    icon: '🎨',
    bgColor: 'var(--blue)',
    textColor: '#ffffff',
    badgeBg: 'rgba(255, 255, 255, 0.25)',
  },
  {
    kelas: '4',
    label: 'Kelas 4',
    sub: 'Excel & Rumus Dasar',
    icon: '📊',
    bgColor: 'var(--coral)',
    textColor: '#ffffff',
    badgeBg: 'rgba(255, 255, 255, 0.25)',
  },
  {
    kelas: '5',
    label: 'Kelas 5',
    sub: 'Spreadsheet & Proyek',
    icon: '💻',
    bgColor: 'var(--yellow)',
    textColor: '#1A1A1A',
    badgeBg: 'rgba(0, 0, 0, 0.08)',
  },
  {
    kelas: '6',
    label: 'Kelas 6',
    sub: 'Ujian Akhir & Praktik',
    icon: '🚀',
    bgColor: 'var(--surface)',
    textColor: 'var(--text)',
    badgeBg: 'var(--bg)',
  },
]

export default function ClassSelector({ microsites }: ClassSelectorProps) {
  const router = useRouter()
  const [selectedClass, setSelectedClass] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleSelectClass = (kelas: string) => {
    const classMicrosites = microsites.filter((m) => m.kelas === kelas)

    if (classMicrosites.length === 1) {
      // Jika tepat 1 materi, langsung arahkan ke link microsite
      router.push(`/s/${classMicrosites[0].slug}`)
    } else {
      // Jika > 1 atau 0, buka modal dialog pilihan/notifikasi
      setSelectedClass(kelas)
      setIsModalOpen(true)
    }
  }

  const activeClassConfig = CLASS_CONFIGS.find((c) => c.kelas === selectedClass)
  const activeClassMicrosites = selectedClass
    ? microsites.filter((m) => m.kelas === selectedClass)
    : []

  return (
    <div className="w-full">
      {/* Grid 2x2 Kartu Kelas */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
        {CLASS_CONFIGS.map((item) => {
          const count = microsites.filter((m) => m.kelas === item.kelas).length

          return (
            <button
              key={item.kelas}
              onClick={() => handleSelectClass(item.kelas)}
              style={{
                backgroundColor: item.bgColor,
                color: item.textColor,
                borderColor: 'var(--border)',
              }}
              className="group relative flex flex-col items-center justify-between p-4 sm:p-6 rounded-[24px] border-[2.5px] text-center cursor-pointer transition-all duration-150 select-none hover:-translate-y-1 active:translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-black/20"
            >
              {/* Badge Indikator Jumlah Materi */}
              <div
                style={{ backgroundColor: item.badgeBg }}
                className="self-end px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide"
              >
                {count > 0 ? `${count} Materi` : 'Segera'}
              </div>

              {/* Ikon Karakter & Nomor Kelas */}
              <div className="my-2 flex flex-col items-center gap-1.5">
                <span className="text-4xl sm:text-5xl transition-transform group-hover:scale-110 duration-150">
                  {item.icon}
                </span>
                <span className="text-xl sm:text-2xl font-black tracking-tight mt-1">
                  {item.label}
                </span>
              </div>

              {/* Keterangan Materi */}
              <div className="w-full mt-1 pt-2 border-t border-black/10 text-[12px] sm:text-[13px] font-bold opacity-90 line-clamp-1">
                {item.sub}
              </div>
            </button>
          )
        })}
      </div>

      {/* Modal Dialog (Jika >1 materi atau belum ada materi) */}
      {isModalOpen && activeClassConfig && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-[24px] border-[2.5px] p-5 sm:p-6 shadow-2xl relative"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b-[2px] border-dashed border-black/20">
              <div className="flex items-center gap-2.5">
                <span className="text-3xl">{activeClassConfig.icon}</span>
                <div>
                  <h3 className="text-lg font-black leading-tight">
                    Materi {activeClassConfig.label}
                  </h3>
                  <p className="text-xs font-semibold text-neutral-500">
                    Pilih topik latihan yang ingin kamu buka:
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full border-[2px] border-black flex items-center justify-center font-black text-sm bg-neutral-100 hover:bg-neutral-200 transition-colors"
                style={{ borderColor: 'var(--border)' }}
                aria-label="Tutup"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="mt-4 max-h-[300px] overflow-y-auto flex flex-col gap-2.5 pr-1">
              {activeClassMicrosites.length > 0 ? (
                activeClassMicrosites.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => router.push(`/s/${m.slug}`)}
                    className="w-full text-left p-3.5 rounded-[18px] border-[2px] border-black bg-white hover:bg-amber-50 active:translate-y-0.5 transition-all flex items-center justify-between group cursor-pointer"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--surface)',
                    }}
                  >
                    <div className="pr-2">
                      <div className="font-extrabold text-sm line-clamp-1 group-hover:text-amber-700">
                        {m.judul}
                      </div>
                      <div className="text-[11px] font-semibold text-neutral-500 mt-0.5">
                        Klik untuk buka halaman latihan
                      </div>
                    </div>
                    <span className="text-lg font-bold text-neutral-400 group-hover:text-black group-hover:translate-x-1 transition-all">
                      ➔
                    </span>
                  </button>
                ))
              ) : (
                <div className="py-6 px-4 text-center">
                  <div className="text-4xl mb-2">⏳</div>
                  <h4 className="font-extrabold text-sm mb-1">
                    Materi Sedang Disiapkan
                  </h4>
                  <p className="text-xs text-neutral-500 font-medium">
                    Bapak/Ibu Guru sedang menyiapkan materi untuk{' '}
                    {activeClassConfig.label}. Cek kembali nanti ya!
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="mt-5 pt-3 border-t-[2px] border-dashed border-black/20 text-center">
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-full py-2.5 rounded-full border-[2px] border-black font-extrabold text-xs uppercase tracking-wider bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
                style={{ borderColor: 'var(--border)' }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
