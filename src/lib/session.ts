import { getIronSession, SessionOptions } from 'iron-session'
import { cookies } from 'next/headers'

export interface SessionData {
  userId?: string
  username?: string
  namaLengkap?: string
  role?: string
  isLoggedIn: boolean
}

export const sessionOptions: SessionOptions = {
  password:
    process.env.SESSION_SECRET ||
    'kelaskomputer_super_secret_session_encryption_key_2026_tamatam23',
  cookieName: 'kelaskomputer_session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
  },
}

export async function getSession() {
  const cookieStore = await cookies()
  const session = await getIronSession<SessionData>(cookieStore, sessionOptions)
  return session
}
