'use client'

import React from 'react'

export interface KomponenItem {
  id: string
  micrositeId?: string
  urutan: number
  tipe: string // 'hero' | 'teks' | 'deskripsi' | 'gambar' | 'video' | 'tombol' | 'divider'
  konten: Record<string, any>
  tampil: boolean
}

interface ComponentRendererProps {
  komponens: KomponenItem[]
}

function getYouTubeEmbedUrl(urlOrId?: string): string | null {
  if (!urlOrId) return null
  const trimmed = urlOrId.trim()

  // Jika sudah berupa ID 11 karakter
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return `https://www.youtube-nocookie.com/embed/${trimmed}`
  }

  // Regex umum untuk link YouTube
  const match = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  )
  if (match && match[1]) {
    return `https://www.youtube-nocookie.com/embed/${match[1]}`
  }

  return null
}

export default function ComponentRenderer({ komponens }: ComponentRendererProps) {
  const visibleKomponens = komponens.filter((k) => k.tampil)

  return (
    <div className="w-full flex flex-col gap-4">
      {visibleKomponens.map((komponen) => {
        const { id, tipe, konten } = komponen

        switch (tipe) {
          case 'hero': {
            const bgChoice = konten.warna || 'blue'
            const bgStyle =
              bgChoice === 'coral'
                ? 'var(--coral)'
                : bgChoice === 'yellow'
                ? 'var(--yellow)'
                : 'var(--blue)'
            const textStyle = bgChoice === 'yellow' ? '#1A1A1A' : '#ffffff'

            return (
              <div
                key={id}
                style={{
                  backgroundColor: bgStyle,
                  color: textStyle,
                  borderColor: 'var(--border)',
                }}
                className="rounded-[22px] border-[2.5px] p-6 text-center select-none"
              >
                {konten.icon && (
                  <div className="text-4xl mb-1.5 leading-none">{konten.icon}</div>
                )}
                <h1 className="text-[22px] font-black tracking-tight mb-1">
                  {konten.judul || 'Materi Latihan'}
                </h1>
                {konten.subjudul && (
                  <p className="text-[13px] font-bold opacity-90 m-0">
                    {konten.subjudul}
                  </p>
                )}
              </div>
            )
          }

          case 'teks': {
            return (
              <div
                key={id}
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
                className="rounded-[22px] border-[2.5px] p-5 text-left"
              >
                {konten.judul && (
                  <h2 className="text-[17px] font-black text-neutral-900 dark:text-neutral-50 mb-1.5 leading-snug">
                    {konten.judul}
                  </h2>
                )}
                {konten.isi && (
                  <p className="text-[13.5px] font-medium leading-relaxed text-neutral-800 dark:text-neutral-200 m-0 whitespace-pre-line">
                    {konten.isi}
                  </p>
                )}
              </div>
            )
          }

          case 'deskripsi': {
            return (
              <div
                key={id}
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
                className="rounded-[22px] border-[2.5px] p-5 text-left"
              >
                {konten.label && (
                  <div className="text-[11px] font-black tracking-wider text-neutral-500 uppercase mb-2">
                    {konten.label}
                  </div>
                )}
                {konten.teks && (
                  <p className="text-[13.5px] font-medium leading-relaxed text-neutral-800 dark:text-neutral-200 m-0 whitespace-pre-line">
                    {konten.teks}
                  </p>
                )}
              </div>
            )
          }

          case 'gambar': {
            return (
              <div
                key={id}
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
                className="rounded-[22px] border-[2.5px] p-5 text-left"
              >
                <div className="text-[11px] font-black tracking-wider text-neutral-500 uppercase mb-2">
                  {konten.label || 'CONTOH TAMPILAN SOAL'}
                </div>

                {konten.url ? (
                  <div className="rounded-[16px] border-[2.5px] border-black overflow-hidden bg-neutral-100 flex items-center justify-center">
                    <img
                      src={konten.url}
                      alt={konten.caption || konten.alt || 'Gambar Latihan'}
                      className="w-full h-auto max-h-[360px] object-contain"
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg)',
                    }}
                    className="border-[2.5px] border-dashed rounded-[16px] h-[150px] flex flex-col items-center justify-center gap-1.5 text-neutral-500 text-[13px] font-bold"
                  >
                    <span className="text-3xl">🖼️</span>
                    <span>Gambar contoh soal</span>
                  </div>
                )}

                {konten.caption && (
                  <div className="mt-2 text-xs font-bold text-neutral-600 dark:text-neutral-400 text-center">
                    {konten.caption}
                  </div>
                )}
              </div>
            )
          }

          case 'video': {
            const embedUrl = getYouTubeEmbedUrl(konten.youtubeUrl || konten.youtubeId)

            return (
              <div
                key={id}
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
                className="rounded-[22px] border-[2.5px] p-5 text-left"
              >
                <div className="text-[11px] font-black tracking-wider text-neutral-500 uppercase mb-2">
                  {konten.label || 'VIDEO TUTORIAL'}
                </div>

                {embedUrl ? (
                  <div className="rounded-[16px] border-[2.5px] border-black overflow-hidden aspect-video bg-black">
                    <iframe
                      src={embedUrl}
                      title={konten.caption || 'Video Tutorial'}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--coral)',
                    }}
                    className="border-[2.5px] rounded-[16px] h-[150px] flex items-center justify-center relative cursor-pointer group"
                  >
                    <div
                      style={{ borderColor: 'var(--border)' }}
                      className="w-12 h-12 rounded-full bg-white border-[2.5px] flex items-center justify-center text-lg font-black group-hover:scale-110 transition-transform shadow-md"
                    >
                      ▶
                    </div>
                  </div>
                )}

                {konten.caption && (
                  <div className="mt-2.5 text-[13.5px] font-black text-neutral-900 dark:text-neutral-100">
                    {konten.caption}
                  </div>
                )}
              </div>
            )
          }

          case 'tombol': {
            // Bisa array tombol atau single button
            const rawButtons = konten.buttons || (konten.url ? [konten] : [])

            return (
              <div
                key={id}
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
                className="rounded-[22px] border-[2.5px] p-5 text-left"
              >
                {konten.label && (
                  <div className="text-[11px] font-black tracking-wider text-neutral-500 uppercase mb-2.5">
                    {konten.label}
                  </div>
                )}

                <div className="flex flex-col gap-2.5">
                  {rawButtons.map((btn: any, idx: number) => {
                    const variant = btn.variant || (idx === 0 ? 'primary' : 'secondary')
                    const isPrimary = variant === 'primary'
                    const isSecondary = variant === 'secondary'

                    const btnBg = isPrimary
                      ? 'var(--yellow)'
                      : isSecondary
                      ? 'var(--coral)'
                      : 'var(--blue)'
                    const btnColor = isPrimary ? 'var(--text)' : '#ffffff'

                    // Jika file download dari Vercel Blob atau ditandai force-download
                    let finalUrl = btn.url || '#'
                    if (btn.isDownload && !finalUrl.includes('download=1')) {
                      finalUrl += finalUrl.includes('?') ? '&download=1' : '?download=1'
                    }

                    return (
                      <a
                        key={idx}
                        href={finalUrl}
                        target={btn.isDownload ? '_self' : '_blank'}
                        rel="noopener noreferrer"
                        download={btn.isDownload ? true : undefined}
                        style={{
                          backgroundColor: btnBg,
                          color: btnColor,
                          borderColor: 'var(--border)',
                        }}
                        className="w-full flex items-center justify-center gap-2 rounded-full border-[2.5px] py-3.5 px-5 font-black text-[14px] text-center no-underline cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0.5"
                      >
                        {btn.icon && <span>{btn.icon}</span>}
                        <span>{btn.text || btn.label || 'Buka Tautan'}</span>
                      </a>
                    )
                  })}
                </div>
              </div>
            )
          }

          case 'divider': {
            return (
              <hr
                key={id}
                style={{ borderColor: 'var(--text-muted)' }}
                className="border-0 border-t-[2.5px] border-dashed opacity-40 my-1"
              />
            )
          }

          default:
            return null
        }
      })}
    </div>
  )
}
