'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

interface AdminShellProps {
  user: {
    username?: string
    namaLengkap?: string
    role?: string
  }
  children: React.ReactNode
}

export default function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/admin/login')
      router.refresh()
    } catch (e) {
      console.error('Logout error:', e)
    }
  }

  const isOverview = pathname === '/admin'
  const isDaftar = pathname === '/admin/microsites'
  const isNew = pathname === '/admin/microsites/new'

  return (
    <div className="min-h-screen flex bg-[#F9FAFD] text-[#0A0A0A] font-sans antialiased selection:bg-[#FBE87F]">
      {/* Sidebar Kiri (220px, Sudut Tajam) */}
      <aside className="w-[220px] shrink-0 bg-white border-r-[2px] border-black min-h-screen hidden md:flex flex-col">
        {/* Logo */}
        <Link
          href="/admin"
          className="flex items-center gap-2 p-4 bg-[#FBE87F] border-b-[2px] border-black font-black text-sm tracking-wide no-underline text-black"
        >
          <span className="w-6 h-6 bg-black inline-block flex-shrink-0" />
          <span>MICROSITE</span>
        </Link>

        {/* Group Navigasi: DASHBOARD */}
        <div className="pt-4 pb-2">
          <div className="text-[11px] font-mono text-[#6B6B6B] tracking-wider px-4 pb-1.5 uppercase font-bold">
            DASHBOARD
          </div>
          <Link
            href="/admin"
            className={`flex items-center gap-2.5 px-4 py-2.5 font-bold text-sm border-l-[3px] no-underline transition-colors ${
              isOverview
                ? 'bg-[#FBE87F] border-black text-black'
                : 'border-transparent text-neutral-800 hover:bg-neutral-100'
            }`}
          >
            <span className="w-4 h-4 bg-black shrink-0 inline-block" />
            <span>Overview</span>
          </Link>

          <Link
            href="/admin/microsites"
            className={`flex items-center gap-2.5 px-4 py-2.5 font-bold text-sm border-l-[3px] no-underline transition-colors ${
              isDaftar
                ? 'bg-[#FBE87F] border-black text-black'
                : 'border-transparent text-neutral-800 hover:bg-neutral-100'
            }`}
          >
            <span className="w-4 h-4 bg-black shrink-0 inline-block" />
            <span>Daftar Microsite</span>
          </Link>

          <Link
            href="/admin/microsites/new"
            className={`flex items-center gap-2.5 px-4 py-2.5 font-bold text-sm border-l-[3px] no-underline transition-colors ${
              isNew
                ? 'bg-[#FBE87F] border-black text-black'
                : 'border-transparent text-neutral-800 hover:bg-neutral-100'
            }`}
          >
            <span className="w-4 h-4 bg-black shrink-0 inline-block" />
            <span>Tambah Baru</span>
          </Link>
        </div>

        {/* Group Navigasi: AKUN */}
        <div className="pt-4 pb-2">
          <div className="text-[11px] font-mono text-[#6B6B6B] tracking-wider px-4 pb-1.5 uppercase font-bold">
            AKUN
          </div>
          <div className="flex items-center gap-2.5 px-4 py-2.5 font-bold text-sm border-l-[3px] border-transparent text-neutral-400 cursor-not-allowed select-none">
            <span className="w-4 h-4 bg-neutral-300 shrink-0 inline-block" />
            <span>Guru &amp; Akses</span>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-2.5 font-bold text-sm border-l-[3px] border-transparent text-neutral-400 cursor-not-allowed select-none">
            <span className="w-4 h-4 bg-neutral-300 shrink-0 inline-block" />
            <span>Pengaturan</span>
          </div>
        </div>

        {/* Sisi Bawah Sidebar */}
        <div className="mt-auto p-4 border-t-[2px] border-black text-xs font-mono text-neutral-500">
          <div className="font-bold text-black truncate mb-1">
            {user.namaLengkap || user.username}
          </div>
          <div className="uppercase text-[10px] bg-neutral-100 border border-neutral-300 inline-block px-1.5 py-0.5 font-bold">
            {user.role || 'guru'}
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="flex items-center justify-between px-6 py-3.5 bg-white border-b-[2px] border-black">
          <div className="flex items-center gap-3">
            {/* Mobile Title Link */}
            <h1 className="text-sm font-black tracking-widest uppercase m-0">
              DASHBOARD
            </h1>
            <span className="text-xs font-mono text-neutral-400 hidden sm:inline">
              | PANEL PENGELOLA
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="text-xs font-bold font-mono px-2.5 py-1 border-[2px] border-black bg-neutral-100 hover:bg-neutral-200 text-black no-underline hidden sm:inline-block"
            >
              LIHAT WEB SISWA ↗
            </Link>

            <div className="w-8 h-8 bg-black text-white font-black text-xs flex items-center justify-center font-mono">
              {user.username?.substring(0, 2).toUpperCase() || 'AD'}
            </div>

            <button
              onClick={handleLogout}
              className="border-[2px] border-black bg-white hover:bg-red-50 text-red-600 px-2.5 py-1 text-xs font-black font-mono cursor-pointer transition-colors"
            >
              KELUAR
            </button>
          </div>
        </header>

        {/* Main Body Content */}
        <main className="flex-1 p-5 sm:p-6 lg:p-7 max-w-7xl w-full">
          {children}
        </main>
      </div>
    </div>
  )
}
