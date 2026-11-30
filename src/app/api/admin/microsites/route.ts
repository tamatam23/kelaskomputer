import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Ganti spasi dengan -
    .replace(/[^\w\-]+/g, '') // Hapus karakter non-alphanumeric
    .replace(/\-\-+/g, '-') // Ganti double - dengan single -
    .replace(/^-+/, '') // Trim - dari depan
    .replace(/-+$/, '') // Trim - dari belakang
}

// GET /api/admin/microsites
export async function GET() {
  try {
    const session = await getSession()
    if (!session.isLoggedIn) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized.' },
        { status: 401 }
      )
    }

    const microsites = await db.microsite.findMany({
      orderBy: { diupdateAt: 'desc' },
      include: {
        _count: {
          select: { komponens: true },
        },
      },
    })

    return NextResponse.json({ success: true, data: microsites })
  } catch (error) {
    console.error('Error fetching admin microsites:', error)
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data microsite.' },
      { status: 500 }
    )
  }
}

// POST /api/admin/microsites
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session.isLoggedIn) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { judul, kelas } = body

    if (!judul || !kelas) {
      return NextResponse.json(
        { success: false, error: 'Judul dan kelas wajib diisi.' },
        { status: 400 }
      )
    }

    // Buat slug unik
    const baseSlug = slugify(judul) || `latihan-kelas-${kelas}`
    const randomSuffix = Math.random().toString(36).substring(2, 6)
    let slug = `${baseSlug}-k${kelas}`

    // Cek apakah slug sudah ada
    const existing = await db.microsite.findUnique({ where: { slug } })
    if (existing) {
      slug = `${slug}-${randomSuffix}`
    }

    // Buat microsite baru dalam status 'draft' dengan 1 komponen hero bawaan
    const newMicrosite = await db.microsite.create({
      data: {
        judul: judul.trim(),
        kelas: String(kelas),
        slug,
        status: 'draft',
        dibuatOleh: session.userId,
        komponens: {
          create: [
            {
              urutan: 1,
              tipe: 'hero',
              konten: {
                icon: kelas === '3' ? '🎨' : kelas === '4' ? '📊' : kelas === '5' ? '💻' : '🚀',
                judul: judul.trim(),
                subjudul: `Kelas ${kelas} · Semester 1`,
                warna: kelas === '3' ? 'coral' : kelas === '4' ? 'blue' : kelas === '5' ? 'yellow' : 'blue',
              },
              tampil: true,
            },
          ],
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: newMicrosite,
    })
  } catch (error) {
    console.error('Error creating microsite:', error)
    return NextResponse.json(
      { success: false, error: 'Gagal membuat microsite baru.' },
      { status: 500 }
    )
  }
}
