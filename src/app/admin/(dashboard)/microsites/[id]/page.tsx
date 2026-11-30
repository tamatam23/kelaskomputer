import React from 'react'
import { notFound } from 'next/navigation'
import db from '@/lib/db'
import MicrositeEditor from '@/components/admin/MicrositeEditor'
import { KomponenItem } from '@/components/microsite/ComponentRenderer'

export const dynamic = 'force-dynamic'

interface EditorPageProps {
  params: Promise<{ id: string }>
}

export default async function AdminMicrositeEditorPage({
  params,
}: EditorPageProps) {
  const { id } = await params

  const microsite = await db.microsite.findUnique({
    where: { id },
    include: {
      komponens: {
        orderBy: { urutan: 'asc' },
      },
    },
  })

  if (!microsite) {
    notFound()
  }

  return (
    <MicrositeEditor
      initialData={{
        id: microsite.id,
        judul: microsite.judul,
        kelas: microsite.kelas,
        slug: microsite.slug,
        status: microsite.status,
        publishedAt: microsite.publishedAt,
        komponens: microsite.komponens as unknown as KomponenItem[],
      }}
    />
  )
}
