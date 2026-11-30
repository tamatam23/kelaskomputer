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

    const { id } = await segmentData.params
    const body = await request.json().catch(() => ({}))

    const microsite = await db.microsite.findUnique({
      where: { id },
    })

    if (!microsite) {
      return NextResponse.json({ success: false, error: 'Microsite tidak ditemukan.' }, { status: 404 })
    }

    const targetStatus =
      body.status || (microsite.status === 'published' ? 'draft' : 'published')

    const updated = await db.microsite.update({
      where: { id },
      data: {
        status: targetStatus,
        publishedAt: targetStatus === 'published' ? new Date() : microsite.publishedAt,
        diupdateAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      data: updated,
      message:
        targetStatus === 'published'
          ? 'Microsite berhasil dipublikasikan!'
          : 'Status microsite diubah menjadi draft.',
    })
  } catch (error) {
    console.error('Error toggling publish status:', error)
    return NextResponse.json({ success: false, error: 'Gagal memperbarui status publikasi.' }, { status: 500 })
  }
}
