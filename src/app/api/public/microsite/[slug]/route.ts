import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: NextRequest,
  segmentData: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await segmentData.params

    if (!slug) {
      return NextResponse.json(
        { success: false, error: 'Slug tidak valid.' },
        { status: 400 }
      )
    }

    const microsite = await db.microsite.findUnique({
      where: { slug },
      include: {
        komponens: {
          where: { tampil: true },
          orderBy: { urutan: 'asc' },
        },
      },
    })

    if (!microsite || microsite.status !== 'published') {
      return NextResponse.json(
        {
          success: false,
          error: 'Materi latihan tidak ditemukan atau belum dipublikasikan.',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: microsite,
    })
  } catch (error) {
    console.error('Error fetching public microsite:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Terjadi kesalahan saat memuat materi latihan.',
      },
      { status: 500 }
    )
  }
}
