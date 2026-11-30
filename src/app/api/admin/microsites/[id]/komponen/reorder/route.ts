import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function PATCH(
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
    const { items } = body // [{ id, urutan }, ...]

    if (!Array.isArray(items)) {
      return NextResponse.json({ success: false, error: 'Data urutan tidak valid.' }, { status: 400 })
    }

    // Update urutan secara bersamaan dalam transaksi
    await db.$transaction(
      items.map((item) =>
        db.komponen.update({
          where: { id: item.id, micrositeId },
          data: { urutan: item.urutan },
        })
      )
    )

    await db.microsite.update({
      where: { id: micrositeId },
      data: { diupdateAt: new Date() },
    })

    return NextResponse.json({ success: true, message: 'Urutan berhasil disimpan.' })
  } catch (error) {
    console.error('Error reordering components:', error)
    return NextResponse.json({ success: false, error: 'Gagal mengatur ulang urutan komponen.' }, { status: 500 })
  }
}
