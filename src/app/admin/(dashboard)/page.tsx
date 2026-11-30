import React from 'react'
import Link from 'next/link'
import db from '@/lib/db'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  // Ambil data statistik riil dari Neon DB
  const [totalCount, publishedCount, draftCount, microsites] = await Promise.all([
    db.microsite.count(),
    db.microsite.count({ where: { status: 'published' } }),
    db.microsite.count({ where: { status: 'draft' } }),
    db.microsite.findMany({
      orderBy: { dibuatAt: 'desc' },
      take: 8,
      include: {
        _count: {
          select: { komponens: true },
        },
      },
    }),
  ])

  // Hitung jumlah microsite per kelas
  const countK3 = microsites.filter((m) => m.kelas === '3').length
  const countK4 = microsites.filter((m) => m.kelas === '4').length
  const countK5 = microsites.filter((m) => m.kelas === '5').length
  const countK6 = microsites.filter((m) => m.kelas === '6').length

  const activeClasses = new Set(
    microsites.filter((m) => m.status === 'published').map((m) => m.kelas)
  ).size

  // Skala bar chart
  const maxBar = Math.max(countK3, countK4, countK5, countK6, 1)
  const hK3 = Math.round((countK3 / maxBar) * 80) + 15
  const hK4 = Math.round((countK4 / maxBar) * 80) + 15
  const hK5 = Math.round((countK5 / maxBar) * 80) + 15
  const hK6 = Math.round((countK6 / maxBar) * 80) + 15

  return (
    <div className="flex flex-col gap-6">
      {/* Page Head */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-900 m-0">
            DASHBOARD
          </h2>
          <p className="text-xs font-mono text-neutral-500 mt-1 uppercase m-0">
            PANEL ADMIN — MICROSITE BUILDER
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button className="border-[2px] border-black bg-white hover:bg-neutral-100 text-black px-3.5 py-2 text-xs font-bold font-mono cursor-pointer">
            SEMESTER INI
          </button>
          <Link
            href="/admin/microsites/new"
            className="border-[2px] border-black bg-black hover:bg-neutral-800 text-white px-3.5 py-2 text-xs font-bold font-mono no-underline inline-block cursor-pointer"
          >
            + MICROSITE BARU
          </Link>
        </div>
      </div>

      <hr className="border-0 border-t-[2px] border-dashed border-black/40 my-0" />

      {/* KPI Row (4 Kolom, Sudut Tajam) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: TOTAL */}
        <div className="border-[2px] border-black p-4 bg-[#FBE87F] text-black">
          <div className="flex justify-between items-center mb-3">
            <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold text-sm">
              🗂
            </div>
            <div className="border-[2px] border-black text-[11px] px-1.5 py-0.5 font-bold font-mono bg-white">
              AKTIF
            </div>
          </div>
          <div className="text-[11px] underline tracking-wider text-neutral-700 font-mono uppercase font-bold">
            TOTAL MICROSITE
          </div>
          <div className="text-3xl font-black mt-1 font-mono">{totalCount}</div>
        </div>

        {/* KPI 2: PUBLISHED */}
        <div className="border-[2px] border-black p-4 bg-white text-black">
          <div className="flex justify-between items-center mb-3">
            <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold text-sm">
              ✓
            </div>
            <div className="border-[2px] border-black text-[11px] px-1.5 py-0.5 font-bold font-mono bg-neutral-100">
              LIVE
            </div>
          </div>
          <div className="text-[11px] underline tracking-wider text-neutral-500 font-mono uppercase font-bold">
            PUBLISHED
          </div>
          <div className="text-3xl font-black mt-1 font-mono text-emerald-700">
            {publishedCount}
          </div>
        </div>

        {/* KPI 3: DRAFT */}
        <div className="border-[2px] border-black p-4 bg-white text-black">
          <div className="flex justify-between items-center mb-3">
            <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold text-sm">
              ✎
            </div>
            <div className="border-[2px] border-black text-[11px] px-1.5 py-0.5 font-bold font-mono bg-neutral-100">
              EDIT
            </div>
          </div>
          <div className="text-[11px] underline tracking-wider text-neutral-500 font-mono uppercase font-bold">
            DRAFT
          </div>
          <div className="text-3xl font-black mt-1 font-mono text-amber-600">
            {draftCount}
          </div>
        </div>

        {/* KPI 4: KELAS AKTIF */}
        <div className="border-[2px] border-black p-4 bg-white text-black">
          <div className="flex justify-between items-center mb-3">
            <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold text-sm">
              🎓
            </div>
            <div className="border-[2px] border-black text-[11px] px-1.5 py-0.5 font-bold font-mono bg-neutral-100">
              K3–K6
            </div>
          </div>
          <div className="text-[11px] underline tracking-wider text-neutral-500 font-mono uppercase font-bold">
            KELAS AKTIF
          </div>
          <div className="text-3xl font-black mt-1 font-mono">{activeClasses}</div>
        </div>
      </div>

      {/* Baris Grafik / Visualisasi */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Area Chart: Aktivitas Publish */}
        <div className="lg:col-span-7 border-[2px] border-black bg-white p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-sm font-black tracking-wide uppercase m-0">
                AKTIVITAS PUBLISH
              </h3>
              <p className="text-[11px] font-mono text-neutral-500 m-0 mt-0.5">
                Frekuensi Rilis Materi
              </p>
            </div>
            <div className="border-[2px] border-black text-[11px] px-2 py-0.5 font-bold font-mono">
              MINGGUAN
            </div>
          </div>

          <div className="w-full mt-2">
            <svg
              viewBox="0 0 300 120"
              width="100%"
              height="140"
              preserveAspectRatio="none"
              className="w-full"
            >
              <polygon
                points="0,110 40,90 80,95 120,60 160,70 200,35 240,45 300,20 300,120 0,120"
                fill="#F08F8E"
                stroke="#000000"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Bar Chart: Microsite per Kelas */}
        <div className="lg:col-span-5 border-[2px] border-black bg-white p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-sm font-black tracking-wide uppercase m-0">
                MICROSITE PER KELAS
              </h3>
              <p className="text-[11px] font-mono text-neutral-500 m-0 mt-0.5">
                Distribusi Materi
              </p>
            </div>
            <div className="border-[2px] border-black text-[11px] px-2 py-0.5 font-bold font-mono bg-[#FBE87F]">
              KELAS
            </div>
          </div>

          {/* Bar Columns */}
          <div className="flex items-end gap-2.5 h-[140px] pt-2 px-2 border-b-[2px] border-black">
            <div
              style={{ height: `${hK3}%` }}
              className="flex-1 bg-[#73CCC6] border-[2px] border-black border-b-0 flex items-center justify-center text-xs font-mono font-bold"
            >
              {countK3}
            </div>
            <div
              style={{ height: `${hK4}%` }}
              className="flex-1 bg-[#FBE87F] border-[2px] border-black border-b-0 flex items-center justify-center text-xs font-mono font-bold"
            >
              {countK4}
            </div>
            <div
              style={{ height: `${hK5}%` }}
              className="flex-1 bg-[#73CCC6] border-[2px] border-black border-b-0 flex items-center justify-center text-xs font-mono font-bold"
            >
              {countK5}
            </div>
            <div
              style={{ height: `${hK6}%` }}
              className="flex-1 bg-[#FBE87F] border-[2px] border-black border-b-0 flex items-center justify-center text-xs font-mono font-bold"
            >
              {countK6}
            </div>
          </div>

          <div className="flex gap-2.5 mt-1.5 px-2">
            <span className="flex-1 text-center font-mono font-bold text-xs text-neutral-600">
              K3
            </span>
            <span className="flex-1 text-center font-mono font-bold text-xs text-neutral-600">
              K4
            </span>
            <span className="flex-1 text-center font-mono font-bold text-xs text-neutral-600">
              K5
            </span>
            <span className="flex-1 text-center font-mono font-bold text-xs text-neutral-600">
              K6
            </span>
          </div>
        </div>
      </div>

      {/* Tabel Microsite Terkini */}
      <div className="border-[2px] border-black bg-white p-5">
        <div className="flex items-center justify-between pb-3 mb-3 border-b-[2px] border-black">
          <div>
            <h3 className="text-sm font-black tracking-wide uppercase m-0">
              DAFTAR MICROSITE TERBARU
            </h3>
            <p className="text-[11px] font-mono text-neutral-500 m-0 mt-0.5">
              Halaman latihan yang baru saja dibuat atau diedit
            </p>
          </div>
          <Link
            href="/admin/microsites"
            className="border-[2px] border-black px-2.5 py-1 text-xs font-mono font-bold hover:bg-neutral-100 no-underline text-black"
          >
            LIHAT SEMUA →
          </Link>
        </div>

        {microsites.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b-[2px] border-black bg-neutral-100 font-bold">
                  <th className="py-2.5 px-3">JUDUL MATERI</th>
                  <th className="py-2.5 px-3">KELAS</th>
                  <th className="py-2.5 px-3">STATUS</th>
                  <th className="py-2.5 px-3">KOMPONEN</th>
                  <th className="py-2.5 px-3">LINK PUBLIK</th>
                  <th className="py-2.5 px-3 text-right">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {microsites.map((m) => {
                  const isPublished = m.status === 'published'

                  return (
                    <tr key={m.id} className="hover:bg-amber-50/50">
                      <td className="py-3 px-3 font-bold text-neutral-900 font-sans">
                        {m.judul}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 border border-black font-bold bg-neutral-100">
                          Kelas {m.kelas}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {isPublished ? (
                          <span className="px-2 py-0.5 border border-emerald-800 bg-emerald-100 text-emerald-900 font-bold">
                            PUBLISHED
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 border border-amber-800 bg-amber-100 text-amber-900 font-bold">
                            DRAFT
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-neutral-600">
                        {m._count.komponens} komponen
                      </td>
                      <td className="py-3 px-3 text-neutral-600">
                        {isPublished ? (
                          <Link
                            href={`/s/${m.slug}`}
                            target="_blank"
                            className="underline text-blue-600 hover:text-blue-800"
                          >
                            /s/{m.slug} ↗
                          </Link>
                        ) : (
                          <span className="text-neutral-400">Belum publish</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Link
                          href={`/admin/microsites/${m.id}`}
                          className="border-[2px] border-black bg-black text-white hover:bg-neutral-800 px-2.5 py-1 text-[11px] font-bold no-underline inline-block"
                        >
                          EDIT BUILDER
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-neutral-500 font-mono text-xs">
            Belum ada microsite yang dibuat.{' '}
            <Link
              href="/admin/microsites/new"
              className="underline text-black font-bold"
            >
              Buat microsite pertama sekarang!
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
