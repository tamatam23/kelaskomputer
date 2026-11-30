import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

// PATCH /api/admin/komponen/[id]
export async function PATCH(
  request: NextRequest,
  segmentData: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session.isLoggedIn) {
      return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 })
    }

    const { id } = await segmentData.params
    const body = await request.json()
    const { konten, tampil } = body

    const updateData: any = {}
    if (konten !== undefined) updateData.konten = konten
    if (tampil !== undefined) updateData.tampil = Boolean(tampil)

    const updated = await db.komponen.update({
      where: { id },
      data: updateData,
    })

    await db.microsite.update({
      where: { id: updated.micrositeId },
      data: { diupdateAt: new Date() },
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error('Error updating component:', error)
    return NextResponse.json({ success: false, error: 'Gagal memperbarui komponen.' }, { status: 500 })
  }
}

// DELETE /api/admin/komponen/[id]
export async function DELETE(
  _request: NextRequest,
  segmentData: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session.isLoggedIn) {
      return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 })
    }

    const { id } = await segmentData.params
    const deleted = await db.komponen.delete({
      where: { id },
    })

    await db.microsite.update({
      where: { id: deleted.micrositeId },
      data: { diupdateAt: new Date() },
    })

    return NextResponse.json({ success: true, message: 'Komponen berhasil dihapus.' })
  } catch (error) {
    console.error('Error deleting component:', error)
    return NextResponse.json({ success: false, error: 'Gagal menghapus komponen.' }, { status: 500 })
  }
}
