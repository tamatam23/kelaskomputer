import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const kelas = searchParams.get('kelas')

    const whereClause: { status: string; kelas?: string } = {
      status: 'published',
    }

    if (kelas) {
      whereClause.kelas = kelas
    }

    const microsites = await db.microsite.findMany({
      where: whereClause,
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

    return NextResponse.json({
      success: true,
      data: microsites,
    })
  } catch (error) {
    console.error('Error fetching public microsites:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Gagal mengambil data microsite.',
      },
      { status: 500 }
    )
  }
}
