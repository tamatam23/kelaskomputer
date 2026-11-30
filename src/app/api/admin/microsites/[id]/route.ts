import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

// GET /api/admin/microsites/[id]
export async function GET(
  _request: NextRequest,
  segmentData: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session.isLoggedIn) {
      return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 })
    }

    const { id } = await segmentData.params
    const microsite = await db.microsite.findUnique({
      where: { id },
      include: {
        komponens: {
          orderBy: { urutan: 'asc' },
        },
      },
    })

    if (!microsite) {
      return NextResponse.json({ success: false, error: 'Microsite tidak ditemukan.' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: microsite })
  } catch (error) {
    console.error('Error fetching microsite details:', error)
    return NextResponse.json({ success: false, error: 'Gagal mengambil data microsite.' }, { status: 500 })
  }
}

// PATCH /api/admin/microsites/[id]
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
    const { judul, kelas, slug } = body

    const updateData: any = {
      diupdateAt: new Date(),
    }
    if (judul !== undefined) updateData.judul = judul.trim()
    if (kelas !== undefined) updateData.kelas = String(kelas)
    if (slug !== undefined) {
      const cleanSlug = slug.trim().toLowerCase().replace(/[^\w\-]+/g, '')
      // Cek apakah slug dipakai microsite lain
      const existing = await db.microsite.findFirst({
        where: {
          slug: cleanSlug,
          NOT: { id },
        },
      })
      if (existing) {
        return NextResponse.json({ success: false, error: 'Slug URL ini sudah digunakan microsite lain.' }, { status: 400 })
      }
      updateData.slug = cleanSlug
    }

    const updated = await db.microsite.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error('Error updating microsite:', error)
    return NextResponse.json({ success: false, error: 'Gagal memperbarui microsite.' }, { status: 500 })
  }
}

// DELETE /api/admin/microsites/[id]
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
    await db.microsite.delete({
      where: { id },
    })

    return NextResponse.json({ success: true, message: 'Microsite berhasil dihapus.' })
  } catch (error) {
    console.error('Error deleting microsite:', error)
    return NextResponse.json({ success: false, error: 'Gagal menghapus microsite.' }, { status: 500 })
  }
}
