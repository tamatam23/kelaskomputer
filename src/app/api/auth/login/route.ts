import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import db from '@/lib/db'
import { getSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username dan password wajib diisi.' },
        { status: 400 }
      )
    }

    const user = await db.user.findUnique({
      where: { username: username.trim().toLowerCase() },
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Username atau password tidak sesuai.' },
        { status: 401 }
      )
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: 'Username atau password tidak sesuai.' },
        { status: 401 }
      )
    }

    const session = await getSession()
    session.userId = user.id
    session.username = user.username
    session.namaLengkap = user.namaLengkap || user.username
    session.role = user.role
    session.isLoggedIn = true
    await session.save()

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        namaLengkap: user.namaLengkap,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Error in login route:', error)
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan pada server saat login.' },
      { status: 500 }
    )
  }
}
