import React from 'react'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import AdminShell from '@/components/admin/AdminShell'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (!session.isLoggedIn) {
    redirect('/admin/login')
  }

  return (
    <AdminShell
      user={{
        username: session.username,
        namaLengkap: session.namaLengkap,
        role: session.role,
      }}
    >
      {children}
    </AdminShell>
  )
}
