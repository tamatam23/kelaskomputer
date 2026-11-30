import React from 'react'
import Link from 'next/link'
import db from '@/lib/db'

export const dynamic = 'force-dynamic'

interface MicrositesPageProps {
  searchParams: Promise<{ kelas?: string; status?: string; q?: string }>
}

export default async function AdminMicrositesListPage({
  searchParams,
}: MicrositesPageProps) {
  const params = await searchParams
  const filterKelas = params.kelas
  const filterStatus = params.status
  const searchQuery = params.q

  const whereClause: any = {}
  if (filterKelas && filterKelas !== 'all') {
    whereClause.kelas = filterKelas
  }
  if (filterStatus && filterStatus !== 'all') {
    whereClause.status = filterStatus
  }
  if (searchQuery) {
    whereClause.OR = [
      { judul: { contains: searchQuery, mode: 'insensitive' } },
      { slug: { contains: searchQuery, mode: 'insensitive' } },
    ]
  }

  const microsites = await db.microsite.findMany({
    where: whereClause,
    orderBy: { diupdateAt: 'desc' },
    include: {
      _count: {
        select: { komponens: true },
      },
    },
  })

  return (
    <div className="flex flex-col gap-6">
      {/* Page Head */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-900 m-0">
            DAFTAR MICROSITE
          </h2>
          <p className="text-xs font-mono text-neutral-500 mt-1 uppercase m-0">
            SEMUA HALAMAN MATERI LATIHAN UJIAN KELAS 3–6
          </p>
        </div>
        <div>
          <Link
            href="/admin/microsites/new"
            className="border-[2px] border-black bg-black hover:bg-neutral-800 text-white px-4 py-2.5 text-xs font-bold font-mono no-underline inline-block cursor-pointer"
          >
            + BUAT MICROSITE BARU
          </Link>
        </div>
      </div>

      <hr className="border-0 border-t-[2px] border-dashed border-black/40 my-0" />

      {/* Filter & Search Bar */}
      <div className="border-[2px] border-black bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        {/* Filter Kelas */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
          <span className="font-bold mr-1 text-neutral-500">FILTER KELAS:</span>
          {['all', '3', '4', '5', '6'].map((k) => {
            const isActive = (!filterKelas && k === 'all') || filterKelas === k
            const queryParams = new URLSearchParams()
            if (k !== 'all') queryParams.set('kelas', k)
            if (filterStatus) queryParams.set('status', filterStatus)
            if (searchQuery) queryParams.set('q', searchQuery)

            return (
              <Link
                key={k}
                href={`/admin/microsites?${queryParams.toString()}`}
                className={`border-[2px] border-black px-2.5 py-1 font-bold no-underline ${
                  isActive
                    ? 'bg-[#FBE87F] text-black'
                    : 'bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {k === 'all' ? 'SEMUA' : `KELAS ${k}`}
              </Link>
            )
          })}
        </div>

        {/* Filter Status */}
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <span className="font-bold mr-1 text-neutral-500">STATUS:</span>
          {['all', 'published', 'draft'].map((s) => {
            const isActive = (!filterStatus && s === 'all') || filterStatus === s
            const queryParams = new URLSearchParams()
            if (filterKelas) queryParams.set('kelas', filterKelas)
            if (s !== 'all') queryParams.set('status', s)
            if (searchQuery) queryParams.set('q', searchQuery)

            return (
              <Link
                key={s}
                href={`/admin/microsites?${queryParams.toString()}`}
                className={`border-[2px] border-black px-2.5 py-1 font-bold no-underline uppercase ${
                  isActive
                    ? 'bg-black text-white'
                    : 'bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {s}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Table Microsites */}
      <div className="border-[2px] border-black bg-white p-5">
        {microsites.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b-[2px] border-black bg-neutral-100 font-bold">
                  <th className="py-2.5 px-3">JUDUL HALAMAN</th>
                  <th className="py-2.5 px-3">KELAS</th>
                  <th className="py-2.5 px-3">STATUS</th>
                  <th className="py-2.5 px-3">KOMPONEN</th>
                  <th className="py-2.5 px-3">SLUG / TAUTAN</th>
                  <th className="py-2.5 px-3 text-right">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {microsites.map((m) => {
                  const isPublished = m.status === 'published'

                  return (
                    <tr key={m.id} className="hover:bg-amber-50/50">
                      <td className="py-3 px-3 font-bold text-neutral-900 font-sans text-sm">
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
                      <td className="py-3 px-3">
                        {isPublished ? (
                          <Link
                            href={`/s/${m.slug}`}
                            target="_blank"
                            className="underline text-blue-600 hover:text-blue-800 font-bold"
                          >
                            /s/{m.slug} ↗
                          </Link>
                        ) : (
                          <span className="text-neutral-400">/s/{m.slug} (draft)</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/microsites/${m.id}`}
                            className="border-[2px] border-black bg-black text-white hover:bg-neutral-800 px-3 py-1 font-bold no-underline inline-block"
                          >
                            EDIT BUILDER
                          </Link>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-neutral-500 font-mono text-xs">
            Tidak ada microsite yang sesuai dengan filter.{' '}
            <Link href="/admin/microsites" className="underline text-black font-bold">
              Reset filter
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
