import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function POST() {
  try {
    const session = await getSession()
    session.destroy()

    return NextResponse.json({
      success: true,
      message: 'Berhasil logout.',
    })
  } catch (error) {
    console.error('Error in logout route:', error)
    return NextResponse.json(
      { success: false, error: 'Gagal melakukan logout.' },
      { status: 500 }
    )
  }
}
