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

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return `https://www.youtube-nocookie.com/embed/${trimmed}`
  }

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
    <div style={{ width: '100%' }}>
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
                className="student-card hero"
                style={{ backgroundColor: bgStyle, color: textStyle }}
              >
                {konten.icon && <div className="icon">{konten.icon}</div>}
                <h1>{konten.judul || 'Materi Latihan'}</h1>
                {konten.subjudul && <p>{konten.subjudul}</p>}
              </div>
            )
          }

          case 'teks': {
            return (
              <div key={id} className="student-card">
                {konten.judul && <h2 className="student-title">{konten.judul}</h2>}
                {konten.isi && <p className="student-desc">{konten.isi}</p>}
              </div>
            )
          }

          case 'deskripsi': {
            return (
              <div key={id} className="student-card">
                {konten.label && <div className="student-label">{konten.label}</div>}
                {konten.teks && <p className="student-desc">{konten.teks}</p>}
              </div>
            )
          }

          case 'gambar': {
            return (
              <div key={id} className="student-card">
                <div className="student-label">
                  {konten.label || 'CONTOH TAMPILAN SOAL'}
                </div>
                {konten.url ? (
                  <div
                    style={{
                      borderRadius: '16px',
                      border: '2.5px solid var(--border)',
                      overflow: 'hidden',
                      backgroundColor: 'var(--bg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src={konten.url}
                      alt={konten.caption || 'Contoh Soal'}
                      style={{
                        width: '100%',
                        height: 'auto',
                        maxHeight: '320px',
                        objectFit: 'contain',
                        display: 'block',
                      }}
                    />
                  </div>
                ) : (
                  <div className="student-img-box">
                    <span className="icon">🖼️</span>
                    <span>Gambar contoh soal</span>
                  </div>
                )}
                {konten.caption && (
                  <div
                    style={{
                      marginTop: '8px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      textAlign: 'center',
                    }}
                  >
                    {konten.caption}
                  </div>
                )}
              </div>
            )
          }

          case 'video': {
            const embedUrl = getYouTubeEmbedUrl(konten.youtubeUrl || konten.youtubeId)

            return (
              <div key={id} className="student-card">
                <div className="student-label">
                  {konten.label || 'VIDEO TUTORIAL'}
                </div>
                {embedUrl ? (
                  <div
                    style={{
                      borderRadius: '16px',
                      border: '2.5px solid var(--border)',
                      overflow: 'hidden',
                      aspectRatio: '16/9',
                      backgroundColor: '#000000',
                      width: '100%',
                    }}
                  >
                    <iframe
                      src={embedUrl}
                      title={konten.caption || 'Video Tutorial'}
                      style={{ width: '100%', height: '100%', border: 'none' }}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="student-video-thumb">
                    <div className="student-play">▶</div>
                  </div>
                )}
                {konten.caption && (
                  <div className="student-video-cap">{konten.caption}</div>
                )}
              </div>
            )
          }

          case 'tombol': {
            const rawButtons = konten.buttons || (konten.url ? [konten] : [])

            return (
              <div key={id} className="student-card">
                {konten.label && (
                  <div className="student-label">{konten.label}</div>
                )}
                <div className="student-btn-list">
                  {rawButtons.map((btn: any, idx: number) => {
                    const variant = btn.variant || (idx === 0 ? 'primary' : 'secondary')
                    const variantClass =
                      variant === 'secondary'
                        ? 'secondary'
                        : variant === 'tertiary'
                        ? 'tertiary'
                        : 'primary'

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
                        className={`student-btn ${variantClass}`}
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
            return <hr key={id} className="student-divider" />
          }

          default:
            return null
        }
      })}
    </div>
  )
}
