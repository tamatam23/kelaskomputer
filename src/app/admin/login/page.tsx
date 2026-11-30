'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function AdminLoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.error || 'Username atau password salah.')
        setLoading(false)
        return
      }

      router.push('/admin')
      router.refresh()
    } catch (err) {
      setError('Terjadi kendala jaringan saat mencoba login.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F9FAFD] dark:bg-[#121212] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-[420px] bg-white dark:bg-[#1C1C1C] border-[2px] border-black dark:border-neutral-200 p-7 shadow-none">
        {/* Header Kartu */}
        <div className="border-b-[2px] border-black dark:border-neutral-200 pb-4 mb-6">
          <div className="inline-block bg-[#FBE87F] text-black font-extrabold text-xs px-2.5 py-1 border-[2px] border-black mb-3">
            PANEL GURU &amp; ADMIN
          </div>
          <h1 className="text-2xl font-black tracking-tight text-neutral-900 dark:text-neutral-50 uppercase m-0">
            MASUK SISTEM
          </h1>
          <p className="text-xs font-mono text-neutral-500 mt-1 m-0">
            MICROSITE BUILDER — LATIHAN UJIAN
          </p>
        </div>

        {/* Pesan Error jika ada */}
        {error && (
          <div className="mb-5 p-3 bg-red-100 border-[2px] border-red-600 text-red-900 text-xs font-bold font-mono">
            ⚠️ {error}
          </div>
        )}

        {/* Form Login */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300 mb-1.5 font-mono">
              USERNAME
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full p-2.5 text-sm bg-white dark:bg-neutral-800 border-[2px] border-black dark:border-neutral-200 text-neutral-900 dark:text-neutral-50 focus:outline-none focus:bg-amber-50 font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-700 dark:text-neutral-300 mb-1.5 font-mono">
              PASSWORD
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-2.5 text-sm bg-white dark:bg-neutral-800 border-[2px] border-black dark:border-neutral-200 text-neutral-900 dark:text-neutral-50 focus:outline-none focus:bg-amber-50 font-mono"
            />
          </div>

          <div className="mt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-black text-white hover:bg-neutral-800 active:bg-neutral-900 border-[2px] border-black text-xs font-black uppercase tracking-wider cursor-pointer transition-colors disabled:opacity-50"
            >
              {loading ? 'MEMVERIFIKASI...' : 'MASUK KE DASHBOARD →'}
            </button>
          </div>
        </form>

        {/* Info Bantuan / Kembali */}
        <div className="mt-6 pt-4 border-t-[2px] border-dashed border-neutral-300 dark:border-neutral-700 flex items-center justify-between text-[11px] font-mono text-neutral-500">
          <Link
            href="/"
            className="hover:text-black dark:hover:text-neutral-200 underline"
          >
            ← Kembali ke Beranda
          </Link>
          <span>Demo: admin / admin123</span>
        </div>
      </div>
    </div>
  )
}
