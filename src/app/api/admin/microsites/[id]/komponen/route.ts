import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function POST(
  request: NextRequest,
  segmentData: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session.isLoggedIn) {
      return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 })
    }

    const { id: micrositeId } = await segmentData.params
    const body = await request.json()
    const { tipe, konten } = body

    if (!tipe) {
      return NextResponse.json({ success: false, error: 'Tipe komponen wajib ditentukan.' }, { status: 400 })
    }

    // Cari urutan terbesar
    const lastKomponen = await db.komponen.findFirst({
      where: { micrositeId },
      orderBy: { urutan: 'desc' },
      select: { urutan: true },
    })

    const nextUrutan = (lastKomponen?.urutan ?? 0) + 1

    // Konten default jika tidak disediakan
    let initialKonten = konten || {}
    if (Object.keys(initialKonten).length === 0) {
      switch (tipe) {
        case 'hero':
          initialKonten = { icon: '✨', judul: 'Judul Hero', subjudul: 'Subjudul materi', warna: 'blue' }
          break
        case 'teks':
          initialKonten = { judul: 'Judul Materi Latihan', isi: 'Tuliskan penjelasan dan instruksi latihan di sini.' }
          break
        case 'deskripsi':
          initialKonten = { label: 'PETUNJUK LATIHAN', teks: 'Langkah-langkah yang harus dikerjakan siswa.' }
          break
        case 'gambar':
          initialKonten = { label: 'CONTOH TAMPILAN SOAL', caption: 'Contoh tampilan hasil akhir', url: '' }
          break
        case 'video':
          initialKonten = { label: 'VIDEO TUTORIAL', caption: 'Panduan video cara pengerjaan', youtubeUrl: '' }
          break
        case 'tombol':
          initialKonten = {
            label: 'DOWNLOAD & LINK LATIHAN',
            buttons: [
              { text: '📥 Download File Latihan (.xlsx)', url: '', variant: 'primary', isDownload: true },
            ],
          }
          break
        case 'divider':
          initialKonten = {}
          break
      }
    }

    const newKomponen = await db.komponen.create({
      data: {
        micrositeId,
        urutan: nextUrutan,
        tipe,
        konten: initialKonten,
        tampil: true,
      },
    })

    // Update diupdateAt microsite
    await db.microsite.update({
      where: { id: micrositeId },
      data: { diupdateAt: new Date() },
    })

    return NextResponse.json({ success: true, data: newKomponen })
  } catch (error) {
    console.error('Error adding component:', error)
    return NextResponse.json({ success: false, error: 'Gagal menambahkan komponen.' }, { status: 500 })
  }
}
