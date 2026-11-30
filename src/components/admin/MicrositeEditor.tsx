'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import ComponentRenderer, { KomponenItem } from '@/components/microsite/ComponentRenderer'

interface MicrositeData {
  id: string
  judul: string
  kelas: string
  slug: string
  status: string
  publishedAt: string | Date | null
  komponens: KomponenItem[]
}

interface MicrositeEditorProps {
  initialData: MicrositeData
}

export default function MicrositeEditor({ initialData }: MicrositeEditorProps) {
  const router = useRouter()
  const [microsite, setMicrosite] = useState<MicrositeData>(initialData)
  const [saving, setSaving] = useState(false)
  const [editingKomponen, setEditingKomponen] = useState<KomponenItem | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor')

  // Publish / Unpublish Toggle
  const handleTogglePublish = async () => {
    setSaving(true)
    const newStatus = microsite.status === 'published' ? 'draft' : 'published'

    try {
      const res = await fetch(`/api/admin/microsites/${microsite.id}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (data.success) {
        setMicrosite((prev) => ({
          ...prev,
          status: newStatus,
          publishedAt: data.data.publishedAt,
        }))
        router.refresh()
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  // Toggle Tampil Komponen
  const handleToggleTampil = async (komponen: KomponenItem) => {
    const updatedTampil = !komponen.tampil

    // Optimistic update
    setMicrosite((prev) => ({
      ...prev,
      komponens: prev.komponens.map((k) =>
        k.id === komponen.id ? { ...k, tampil: updatedTampil } : k
      ),
    }))

    try {
      await fetch(`/api/admin/komponen/${komponen.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tampil: updatedTampil }),
      })
    } catch (e) {
      console.error(e)
      router.refresh()
    }
  }

  // Pindahkan Urutan (Naik / Turun)
  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= microsite.komponens.length) return

    const newKomponens = [...microsite.komponens]
    const temp = newKomponens[index]
    newKomponens[index] = newKomponens[targetIndex]
    newKomponens[targetIndex] = temp

    // Update urutan nilai
    const reorderedItems = newKomponens.map((k, idx) => ({
      ...k,
      urutan: idx + 1,
    }))

    setMicrosite((prev) => ({ ...prev, komponens: reorderedItems }))

    try {
      await fetch(`/api/admin/microsites/${microsite.id}/komponen/reorder`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: reorderedItems.map((k) => ({ id: k.id, urutan: k.urutan })),
        }),
      })
    } catch (e) {
      console.error(e)
      router.refresh()
    }
  }

  // Hapus Komponen
  const handleDeleteKomponen = async (id: string) => {
    if (!confirm('Apakah kamu yakin ingin menghapus komponen ini?')) return

    setMicrosite((prev) => ({
      ...prev,
      komponens: prev.komponens.filter((k) => k.id !== id),
    }))

    try {
      await fetch(`/api/admin/komponen/${id}`, { method: 'DELETE' })
    } catch (e) {
      console.error(e)
      router.refresh()
    }
  }

  // Tambah Komponen Baru
  const handleAddComponent = async (tipe: string) => {
    setIsAddModalOpen(false)
    setSaving(true)

    try {
      const res = await fetch(`/api/admin/microsites/${microsite.id}/komponen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipe }),
      })
      const data = await res.json()
      if (data.success) {
        setMicrosite((prev) => ({
          ...prev,
          komponens: [...prev.komponens, data.data],
        }))
        // Langsung buka modal edit untuk komponen yang baru ditambahkan
        setEditingKomponen(data.data)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  // Simpan Konten Komponen yang Diedit
  const handleSaveKomponenContent = async (updatedKonten: any) => {
    if (!editingKomponen) return
    setSaving(true)

    try {
      const res = await fetch(`/api/admin/komponen/${editingKomponen.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ konten: updatedKonten }),
      })
      const data = await res.json()
      if (data.success) {
        setMicrosite((prev) => ({
          ...prev,
          komponens: prev.komponens.map((k) =>
            k.id === editingKomponen.id ? { ...k, konten: updatedKonten } : k
          ),
        }))
        setEditingKomponen(null)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  const isPublished = microsite.status === 'published'

  return (
    <div className="flex flex-col gap-5">
      {/* Top Header Editor */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-[2px] border-black bg-white p-4">
        <div>
          <div className="text-xs font-mono text-neutral-500 flex items-center gap-2 mb-1">
            <Link href="/admin/microsites" className="underline hover:text-black">
              ← DAFTAR
            </Link>
            <span>/</span>
            <span className="font-bold uppercase">KELAS {microsite.kelas}</span>
            <span>/</span>
            <span className="text-neutral-400 font-mono">/s/{microsite.slug}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black uppercase text-neutral-900 m-0">
            {microsite.judul}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Badge */}
          <div
            className={`border-[2px] text-xs font-mono font-bold px-3 py-1.5 ${
              isPublished
                ? 'border-emerald-800 bg-emerald-100 text-emerald-900'
                : 'border-amber-800 bg-amber-100 text-amber-900'
            }`}
          >
            {isPublished ? '✓ PUBLISHED' : '✎ DRAFT'}
          </div>

          {/* Tombol Publish / Unpublish */}
          <button
            onClick={handleTogglePublish}
            disabled={saving}
            className={`border-[2px] border-black px-4 py-1.5 text-xs font-bold font-mono cursor-pointer transition-colors ${
              isPublished
                ? 'bg-neutral-100 hover:bg-neutral-200 text-black'
                : 'bg-[#FBE87F] hover:bg-yellow-400 text-black font-black'
            }`}
          >
            {isPublished ? 'BATAL PUBLISH' : '🚀 PUBLISH SEKARANG'}
          </button>

          {/* Tombol Lihat Pratinjau Siswa */}
          {isPublished && (
            <Link
              href={`/s/${microsite.slug}`}
              target="_blank"
              className="border-[2px] border-black bg-black text-white hover:bg-neutral-800 px-3 py-1.5 text-xs font-bold font-mono no-underline inline-block"
            >
              BUKA LINK SISWA ↗
            </Link>
          )}
        </div>
      </div>

      {/* Tabs untuk mobile (Editor vs Preview) */}
      <div className="flex xl:hidden border-[2px] border-black bg-white font-mono text-xs font-bold">
        <button
          onClick={() => setActiveTab('editor')}
          className={`flex-1 py-2.5 text-center cursor-pointer ${
            activeTab === 'editor' ? 'bg-[#FBE87F] text-black font-black' : ''
          }`}
        >
          DAFTAR KOMPONEN ({microsite.komponens.length})
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`flex-1 py-2.5 text-center cursor-pointer border-l-[2px] border-black ${
            activeTab === 'preview' ? 'bg-[#FBE87F] text-black font-black' : ''
          }`}
        >
          LIVE PREVIEW SISWA 📱
        </button>
      </div>

      {/* Grid 2 Kolom (Kiri: Builder Komponen, Kanan: Live Mobile Preview) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Builder Komponen */}
        <div
          className={`xl:col-span-7 flex flex-col gap-4 ${
            activeTab === 'preview' ? 'hidden xl:flex' : 'flex'
          }`}
        >
          {/* Action Bar Tambah Komponen */}
          <div className="border-[2px] border-black bg-white p-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase m-0">SUSUNAN KOMPONEN</h3>
              <p className="text-[11px] font-mono text-neutral-500 m-0">
                Atur urutan, edit konten, atau sembunyikan komponen materi
              </p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="border-[2px] border-black bg-[#FBE87F] hover:bg-yellow-400 text-black px-3.5 py-2 text-xs font-black font-mono cursor-pointer"
            >
              + TAMBAH KOMPONEN
            </button>
          </div>

          {/* List Komponen */}
          <div className="flex flex-col gap-2.5">
            {microsite.komponens.map((komponen, index) => {
              const isFirst = index === 0
              const isLast = index === microsite.komponens.length - 1

              return (
                <div
                  key={komponen.id}
                  className={`border-[2px] border-black p-3.5 flex items-center justify-between gap-3 transition-colors ${
                    komponen.tampil ? 'bg-white' : 'bg-neutral-100 opacity-60'
                  }`}
                >
                  {/* Left: Reorder & Info */}
                  <div className="flex items-center gap-3">
                    {/* Urutan Controls */}
                    <div className="flex flex-col gap-0.5 font-mono">
                      <button
                        onClick={() => handleMoveOrder(index, 'up')}
                        disabled={isFirst}
                        className="w-6 h-5 border border-black bg-white hover:bg-neutral-100 flex items-center justify-center text-[10px] disabled:opacity-30 cursor-pointer"
                        title="Geser ke atas"
                      >
                        ▲
                      </button>
                      <button
                        onClick={() => handleMoveOrder(index, 'down')}
                        disabled={isLast}
                        className="w-6 h-5 border border-black bg-white hover:bg-neutral-100 flex items-center justify-center text-[10px] disabled:opacity-30 cursor-pointer"
                        title="Geser ke bawah"
                      >
                        ▼
                      </button>
                    </div>

                    {/* Badge Tipe */}
                    <div className="border-[2px] border-black px-2 py-1 text-[11px] font-mono font-black uppercase bg-[#FBE87F]">
                      {komponen.tipe}
                    </div>

                    {/* Ringkasan Konten */}
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate text-neutral-900">
                        {komponen.konten.judul ||
                          komponen.konten.label ||
                          komponen.konten.teks ||
                          (komponen.tipe === 'tombol'
                            ? `${komponen.konten.buttons?.length || 1} Tombol / Link`
                            : komponen.tipe === 'divider'
                            ? 'Garis Pembatas'
                            : komponen.tipe)}
                      </div>
                      <div className="text-[11px] font-mono text-neutral-500">
                        Urutan #{komponen.urutan} ·{' '}
                        {komponen.tampil ? 'Tampil di siswa' : 'Disembunyikan'}
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-1.5 font-mono text-xs">
                    {/* Toggle Show/Hide */}
                    <button
                      onClick={() => handleToggleTampil(komponen)}
                      className="border-[2px] border-black px-2.5 py-1 bg-white hover:bg-neutral-100 cursor-pointer"
                      title={komponen.tampil ? 'Sembunyikan' : 'Tampilkan'}
                    >
                      {komponen.tampil ? '👁️ TAMPIL' : '🙈 SEMBUNYI'}
                    </button>

                    {/* Edit Konten */}
                    {komponen.tipe !== 'divider' && (
                      <button
                        onClick={() => setEditingKomponen(komponen)}
                        className="border-[2px] border-black px-2.5 py-1 bg-black text-white hover:bg-neutral-800 cursor-pointer font-bold"
                      >
                        ✎ EDIT
                      </button>
                    )}

                    {/* Hapus */}
                    <button
                      onClick={() => handleDeleteKomponen(komponen.id)}
                      className="border-[2px] border-black px-2 py-1 bg-white hover:bg-red-50 text-red-600 cursor-pointer"
                      title="Hapus komponen"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Kolom Kanan: Live Mobile Preview */}
        <div
          className={`xl:col-span-5 flex-col items-center sticky top-5 ${
            activeTab === 'editor' ? 'hidden xl:flex' : 'flex'
          }`}
        >
          <div className="border-[2px] border-black bg-white p-2.5 mb-2 w-full max-w-[430px] flex items-center justify-between text-xs font-mono font-bold">
            <span>LIVE PREVIEW (SISWA)</span>
            <span className="text-neutral-400">430px PORTRAIT</span>
          </div>

          {/* Bingkai Smartphone Portrait */}
          <div className="w-full max-w-[430px] border-[3px] border-black rounded-[32px] p-4 bg-[#F2F2F2] shadow-xl overflow-hidden min-h-[600px] max-h-[820px] overflow-y-auto">
            {/* Speaker notch */}
            <div className="w-20 h-3 bg-black rounded-full mx-auto mb-4" />

            {/* Renderer Siswa */}
            <ComponentRenderer komponens={microsite.komponens} />
          </div>
        </div>
      </div>

      {/* Modal Tambah Komponen Baru */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white border-[2px] border-black p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b-[2px] border-black font-mono">
              <h3 className="text-sm font-black uppercase m-0">PILIH TIPE KOMPONEN</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-7 h-7 border-[2px] border-black flex items-center justify-center font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
              {[
                { tipe: 'hero', label: '🖼️ Hero / Banner', desc: 'Judul besar pembuka' },
                { tipe: 'teks', label: '✍️ Teks Judul', desc: 'Nama tugas / materi' },
                { tipe: 'deskripsi', label: '📝 Teks Deskripsi', desc: 'Instruksi & panduan' },
                { tipe: 'gambar', label: '📸 Gambar Contoh', desc: 'Tampilan soal / hasil' },
                { tipe: 'video', label: '🎬 Video Tutorial', desc: 'Embed player YouTube' },
                { tipe: 'tombol', label: '🔘 Tombol / Download', desc: 'Link download & tugas' },
                { tipe: 'divider', label: '➖ Divider', desc: 'Garis pembatas bagian' },
              ].map((item) => (
                <button
                  key={item.tipe}
                  onClick={() => handleAddComponent(item.tipe)}
                  className="p-3 border-[2px] border-black bg-neutral-50 hover:bg-[#FBE87F] text-left cursor-pointer transition-colors"
                >
                  <div className="font-black text-neutral-900 mb-0.5">{item.label}</div>
                  <div className="text-[10px] text-neutral-500">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Konten Komponen */}
      {editingKomponen && (
        <EditKomponenModal
          komponen={editingKomponen}
          onClose={() => setEditingKomponen(null)}
          onSave={handleSaveKomponenContent}
          saving={saving}
        />
      )}
    </div>
  )
}

// Subkomponen Form Edit Konten Komponen
function EditKomponenModal({
  komponen,
  onClose,
  onSave,
  saving,
}: {
  komponen: KomponenItem
  onClose: () => void
  onSave: (konten: any) => void
  saving: boolean
}) {
  const [formData, setFormData] = useState<any>({ ...komponen.konten })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border-[2px] border-black p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b-[2px] border-black font-mono">
          <div>
            <h3 className="text-sm font-black uppercase m-0">
              EDIT KOMPONEN: {komponen.tipe.toUpperCase()}
            </h3>
            <p className="text-[11px] text-neutral-500 m-0">Sesuaikan isi dan tampilan</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 border-[2px] border-black flex items-center justify-center font-bold text-xs"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs font-mono">
          {/* Form Hero */}
          {komponen.tipe === 'hero' && (
            <>
              <div>
                <label className="block font-bold mb-1">EMOJI / ICON</label>
                <input
                  type="text"
                  value={formData.icon || ''}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  placeholder="📊 atau 🎨 atau 💻"
                  className="w-full p-2 border-[2px] border-black text-sm"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">JUDUL HERO</label>
                <input
                  type="text"
                  required
                  value={formData.judul || ''}
                  onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                  className="w-full p-2 border-[2px] border-black text-sm"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">SUBJUDUL</label>
                <input
                  type="text"
                  value={formData.subjudul || ''}
                  onChange={(e) => setFormData({ ...formData, subjudul: e.target.value })}
                  className="w-full p-2 border-[2px] border-black text-sm"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">WARNA LATAR HERO</label>
                <div className="flex gap-2">
                  {['blue', 'coral', 'yellow'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFormData({ ...formData, warna: c })}
                      className={`flex-1 py-2 border-[2px] border-black font-bold uppercase ${
                        formData.warna === c ? 'bg-black text-white' : 'bg-neutral-100'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Form Teks */}
          {komponen.tipe === 'teks' && (
            <>
              <div>
                <label className="block font-bold mb-1">JUDUL BAGIAN</label>
                <input
                  type="text"
                  value={formData.judul || ''}
                  onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                  className="w-full p-2 border-[2px] border-black text-sm"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">ISI TEKS / DESKRIPSI</label>
                <textarea
                  rows={4}
                  value={formData.isi || ''}
                  onChange={(e) => setFormData({ ...formData, isi: e.target.value })}
                  className="w-full p-2 border-[2px] border-black text-sm font-sans"
                />
              </div>
            </>
          )}

          {/* Form Deskripsi */}
          {komponen.tipe === 'deskripsi' && (
            <>
              <div>
                <label className="block font-bold mb-1">LABEL KECIL (UPPERCASE)</label>
                <input
                  type="text"
                  value={formData.label || ''}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                  className="w-full p-2 border-[2px] border-black text-sm"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">ISI DESKRIPSI</label>
                <textarea
                  rows={4}
                  value={formData.teks || ''}
                  onChange={(e) => setFormData({ ...formData, teks: e.target.value })}
                  className="w-full p-2 border-[2px] border-black text-sm font-sans"
                />
              </div>
            </>
          )}

          {/* Form Gambar */}
          {komponen.tipe === 'gambar' && (
            <>
              <div>
                <label className="block font-bold mb-1">LABEL BAGIAN</label>
                <input
                  type="text"
                  value={formData.label || ''}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                  placeholder="CONTOH TAMPILAN SOAL"
                  className="w-full p-2 border-[2px] border-black text-sm"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">URL GAMBAR (HTTPS)</label>
                <input
                  type="url"
                  value={formData.url || ''}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  placeholder="https://.../contoh.png"
                  className="w-full p-2 border-[2px] border-black text-sm font-sans"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">KETERANGAN / CAPTION</label>
                <input
                  type="text"
                  value={formData.caption || ''}
                  onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  placeholder="Perhatikan format tabel di atas"
                  className="w-full p-2 border-[2px] border-black text-sm font-sans"
                />
              </div>
            </>
          )}

          {/* Form Video */}
          {komponen.tipe === 'video' && (
            <>
              <div>
                <label className="block font-bold mb-1">LABEL BAGIAN</label>
                <input
                  type="text"
                  value={formData.label || ''}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                  placeholder="VIDEO TUTORIAL"
                  className="w-full p-2 border-[2px] border-black text-sm"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">LINK YOUTUBE (URL LENGKAP)</label>
                <input
                  type="url"
                  value={formData.youtubeUrl || ''}
                  onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full p-2 border-[2px] border-black text-sm font-sans"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">JUDUL VIDEO / CAPTION</label>
                <input
                  type="text"
                  value={formData.caption || ''}
                  onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  placeholder="Cara Menggunakan Rumus SUM & AVERAGE"
                  className="w-full p-2 border-[2px] border-black text-sm font-sans"
                />
              </div>
            </>
          )}

          {/* Form Tombol / Download */}
          {komponen.tipe === 'tombol' && (
            <>
              <div>
                <label className="block font-bold mb-1">LABEL BAGIAN TOMBOL</label>
                <input
                  type="text"
                  value={formData.label || ''}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                  placeholder="DOWNLOAD & LINK LATIHAN"
                  className="w-full p-2 border-[2px] border-black text-sm"
                />
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <span className="font-bold">DAFTAR TOMBOL:</span>
                {(formData.buttons || []).map((btn: any, bIdx: number) => (
                  <div key={bIdx} className="p-3 border-[2px] border-black bg-neutral-50 flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <span className="font-black">Tombol #{bIdx + 1}</span>
                      {formData.buttons.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const newBtns = formData.buttons.filter((_: any, i: number) => i !== bIdx)
                            setFormData({ ...formData, buttons: newBtns })
                          }}
                          className="text-red-600 underline font-bold"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                    <div>
                      <label className="block mb-0.5">Teks Tombol</label>
                      <input
                        type="text"
                        value={btn.text || ''}
                        onChange={(e) => {
                          const newBtns = [...formData.buttons]
                          newBtns[bIdx] = { ...newBtns[bIdx], text: e.target.value }
                          setFormData({ ...formData, buttons: newBtns })
                        }}
                        placeholder="📥 Unduh File Latihan (.xlsx)"
                        className="w-full p-1.5 border border-black bg-white"
                      />
                    </div>
                    <div>
                      <label className="block mb-0.5">URL Target / Link Download</label>
                      <input
                        type="text"
                        value={btn.url || ''}
                        onChange={(e) => {
                          const newBtns = [...formData.buttons]
                          newBtns[bIdx] = { ...newBtns[bIdx], url: e.target.value }
                          setFormData({ ...formData, buttons: newBtns })
                        }}
                        placeholder="https://.../latihan.xlsx"
                        className="w-full p-1.5 border border-black bg-white font-sans"
                      />
                    </div>
                    <div className="flex gap-4 items-center">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(btn.isDownload)}
                          onChange={(e) => {
                            const newBtns = [...formData.buttons]
                            newBtns[bIdx] = { ...newBtns[bIdx], isDownload: e.target.checked }
                            setFormData({ ...formData, buttons: newBtns })
                          }}
                        />
                        <span>Force Download File</span>
                      </label>
                      <div className="flex items-center gap-1">
                        <span>Warna:</span>
                        <select
                          value={btn.variant || 'primary'}
                          onChange={(e) => {
                            const newBtns = [...formData.buttons]
                            newBtns[bIdx] = { ...newBtns[bIdx], variant: e.target.value }
                            setFormData({ ...formData, buttons: newBtns })
                          }}
                          className="border border-black bg-white p-1"
                        >
                          <option value="primary">Kuning (Primary)</option>
                          <option value="secondary">Coral (Secondary)</option>
                          <option value="tertiary">Biru (Tertiary)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    const newBtns = [
                      ...(formData.buttons || []),
                      { text: '🔗 Link Baru', url: '', variant: 'secondary' },
                    ]
                    setFormData({ ...formData, buttons: newBtns })
                  }}
                  className="py-1.5 border-[2px] border-black bg-white hover:bg-neutral-100 font-bold"
                >
                  + Tambah Tombol Lain
                </button>
              </div>
            </>
          )}

          {/* Action Modal */}
          <div className="pt-3 border-t-[2px] border-black flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="border-[2px] border-black px-4 py-2 bg-white hover:bg-neutral-100 font-bold"
            >
              BATAL
            </button>
            <button
              type="submit"
              disabled={saving}
              className="border-[2px] border-black px-5 py-2 bg-black text-white hover:bg-neutral-800 font-bold"
            >
              {saving ? 'MENYIMPAN...' : 'SIMPAN PERUBAHAN'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
