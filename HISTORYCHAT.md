# HISTORYCHAT.md — Microsite Builder Latihan Ujian (Kelas 3–6)

> **Dokumen ini adalah sumber kebenaran tunggal proyek ini.**
> Dibuat pada: 2026-11-30 · Terakhir diperbarui: 2026-11-30
> Baca seluruh dokumen ini sebelum menyentuh apapun. Jangan berasumsi.

---

## 🧭 Konteks Proyek

**Nama Proyek:** Microsite Builder Latihan Ujian
**Pemilik:** tamatam23 (Tama)
**Status Saat Ini:** ✅ Fondasi Proyek Selesai & Terverifikasi (Build Lulus, Git Bersih) — Menunggu Input Repo & Neon DB dari User
**Tujuan Bisnis:** Dijual per sekolah (per-instance deployment), bukan SaaS multi-tenant terpusat.

### Apa ini?
Sistem dua sisi:
1. **Admin/Guru** → panel editor berbasis komponen untuk menyusun halaman materi latihan ujian
2. **Siswa SD kelas 3–6** → landing page portrait/mobile-first, tanpa login, diakses via link dari guru

Referensi inspirasi UI: microsite builder seperti **s.id** (admin = daftar komponen drag-reorder, siswa = landing page portrait).

---

## 📂 File Referensi yang Ada di Proyek Ini

| File | Lokasi | Isi |
|---|---|---|
| `PRD_Microsite_Builder...md` | (dikirim ke AI via upload) | Product Requirements Document lengkap |
| `Design.md_Microsite_Builder...md` | (dikirim ke AI via upload) | Design system: warna, tipografi, komponen |
| `Latihan_Excel_—_Tampilan_Siswa.html` | (dikirim ke AI via upload) | Mockup HTML final tampilan siswa |
| `admin-dashboard-mockup.html` | (dikirim ke AI via upload) | Mockup HTML final panel admin |
| `HISTORYCHAT.md` | root proyek | File ini |

> **Catatan:** File HTML mockup adalah referensi visual final. Ketika mulai slicing, jadikan kedua file itu sebagai acuan pixel-level, bukan hanya teks design.md.

---

## 🎯 Target Pengguna

| Pengguna | Hak Akses | Deskripsi |
|---|---|---|
| **Guru / Admin** | Login wajib | Buat microsite, susun komponen, publish, bagikan link |
| **Siswa** | Tanpa login (publik by slug) | Buka link, lihat materi, download file, tonton video |

---

## 🏫 Lingkup Konten per Kelas

| Kelas | Materi | Komponen yang dipakai |
|---|---|---|
| 3 | PowerPoint | Gambar (jpg/png/gif) + tombol download |
| 4 | Excel | Gambar + video tutorial + file download + teks deskripsi |
| 5 | Sama kelas 4 | + hero/banner + tombol/link tambahan bebas |
| 6 | Sama kelas 5 | Sama seperti kelas 5 |

**Penting:** Ini bukan 4 template terpisah. Sistem adalah **satu builder generik berbasis komponen** — konten berbeda, komponen sama.

---

## 🧩 Tipe Komponen Builder (7 Komponen)

| Komponen | Tipe DB | Deskripsi |
|---|---|---|
| Hero/Banner | `hero` | Gambar/teks pembuka halaman, background warna solid |
| Teks Judul | `teks` | Judul materi/tugas, bold besar |
| Teks Deskripsi | `deskripsi` | Penjelasan latihan, body text |
| Gambar Contoh | `gambar` | Bisa lebih dari satu, card outline |
| Video Tutorial | `video` | Embed YouTube, thumbnail + tombol play |
| Tombol/Link | `tombol` | Bisa ditambah berkali-kali, pill kuning/oranye/biru |
| Divider | `divider` | Garis dashed abu-abu pemisah section |

Setiap komponen punya: **urutan** (drag/reorder) · **toggle tampil/sembunyikan** · **edit/hapus**

---

## ⚙️ Stack Teknologi

| Layer | Teknologi | Versi | Catatan |
|---|---|---|---|
| Framework | Next.js (App Router) | 16.x | Di-deploy ke Vercel |
| UI | React | 19.x | — |
| Language | TypeScript | 5.x | — |
| Styling | Tailwind CSS | 4.x | — |
| ORM | **Prisma** | **6.x** | ⚠️ JANGAN upgrade ke v7/v8 |
| Database | Neon (Serverless Postgres) | — | Pakai pooled + direct URL |
| File Storage | Vercel Blob | — | `downloadUrl` untuk force-download |
| Auth Admin | `bcryptjs` + `iron-session` | — | Custom session, tanpa OAuth |
| Package Manager | **pnpm** | 12.x | ⚠️ JANGAN pakai npm/yarn |
| Design Quality | Impeccable | 4.11.x | Belum diinstall |
| Motion & Polish | Emil Kowalski Skills | 20 skills | Belum diinstall |
| Deployment | Vercel | — | Belum di-setup |
| Version Control | GitHub | — | Belum di-setup |

---

## 🗃️ Skema Database (Neon / Postgres)

```sql
-- Tabel 1: Akun guru/admin
users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,        -- bcryptjs
  nama_lengkap  TEXT,
  role          TEXT DEFAULT 'guru',  -- 'admin' | 'guru'
  dibuat_at     TIMESTAMPTZ DEFAULT now()
);

-- Tabel 2: Satu microsite = satu halaman latihan per kelas/topik
microsites (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul         TEXT NOT NULL,
  kelas         TEXT NOT NULL,        -- '3','4','5','6'
  slug          TEXT UNIQUE NOT NULL, -- dipakai di URL publik: /s/[slug]
  status        TEXT DEFAULT 'draft', -- 'draft' | 'published'
  dibuat_oleh   UUID REFERENCES users(id),
  dibuat_at     TIMESTAMPTZ DEFAULT now(),
  diupdate_at   TIMESTAMPTZ,
  published_at  TIMESTAMPTZ
);

-- Tabel 3: Isi microsite berurutan
komponen (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  microsite_id  UUID REFERENCES microsites(id) ON DELETE CASCADE,
  urutan        INT NOT NULL,
  tipe          TEXT NOT NULL,        -- 'hero','teks','gambar','video','tombol','divider'
  konten        JSONB NOT NULL,       -- fleksibel per tipe komponen
  tampil        BOOLEAN DEFAULT true
);

CREATE INDEX ON microsites(slug);
CREATE INDEX ON komponen(microsite_id, urutan);
```

**Kenapa JSONB untuk `konten`?** Agar tiap tipe komponen bisa punya struktur berbeda (url gambar, youtubeId, label+url tombol, dsb) tanpa ubah struktur tabel.

---

## 🔗 API Endpoints

### Publik (tanpa login)
| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/public/microsite/[slug]` | Ambil microsite + komponen `tampil=true`, urut `urutan`. 404 jika draft atau tidak ada |
| GET | `/api/public/microsites?kelas=X` | Daftar microsite published per kelas (untuk homepage pilih kelas) |

### Admin (butuh sesi login)
| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/login` | Login guru/admin |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/admin/microsites` | Daftar semua microsite |
| POST | `/api/admin/microsites` | Buat microsite baru (judul, kelas) → status draft |
| GET | `/api/admin/microsites/[id]` | Detail + komponen untuk editor |
| PATCH | `/api/admin/microsites/[id]` | Update judul/kelas/slug |
| POST | `/api/admin/microsites/[id]/publish` | Ubah status → published |
| DELETE | `/api/admin/microsites/[id]` | Hapus (komponen ikut CASCADE) |
| POST | `/api/admin/microsites/[id]/komponen` | Tambah komponen baru |
| PATCH | `/api/admin/komponen/[id]` | Edit konten / toggle tampil |
| PATCH | `/api/admin/microsites/[id]/komponen/reorder` | Update urutan sekaligus (array `{id, urutan}`) |
| DELETE | `/api/admin/komponen/[id]` | Hapus komponen |
| POST | `/api/admin/upload` | Upload file ke Vercel Blob → return `url` + `downloadUrl` |

---

## 🎨 Design System

### Dua Dunia Visual yang Sengaja Berbeda

#### 👦 Sisi Siswa — Playful & Rounded
| Token | Hex | Fungsi |
|---|---|---|
| `--yellow` | `#F4C446` | CTA utama, tombol download (primary) |
| `--coral` | `#EA8056` | Aksi sekunder, link luar (secondary) |
| `--blue` | `#62B7E6` | Aksi tersier, hero background (tertiary) |
| `--border` | `#000000` | Semua outline 2.5px solid |
| `--text-muted` | `#9B9B9B` | Teks sekunder, label kecil |
| `--bg` | `#F2F2F2` | Background halaman |
| `--surface` | `#FFFFFF` | Background card |

- **Border radius:** card `22px`, tombol `999px` (pill penuh)
- **Font heading:** Baloo 2 / Quicksand (bold)
- **Font body:** Nunito / Poppins
- **Dark mode:** support via `prefers-color-scheme` + `data-theme="dark"`

#### 👩‍🏫 Sisi Admin — Tegas & Sharp
| Token | Hex | Fungsi |
|---|---|---|
| `--yellow` | `#FBE87F` | Aksen utama, item aktif sidebar, logo area |
| `--border` | `#000000` | Semua border 2px solid |
| `--salmon` | `#F08F8E` | Area chart (data viz) |
| `--teal` | `#73CCC6` | Bar chart (data viz sekunder) |
| `--bg` | `#F9FAFD` | Background halaman |
| `--surface` | `#FFFFFF` | Background card/sidebar |

- **Border radius: 0 (ZERO)** — semua sudut TAJAM, tidak ada rounded sama sekali
- **Tombol:** `background: #000` + `color: #fff` — solid hitam
- **Font label/angka:** `Courier New` monospace
- **Font heading:** KAPITAL SEMUA, bold

---

## 📐 Layout Halaman

### 1. Homepage "Pilih Kelas" (`/`)
- Grid 2×2 card besar, tiap kelas warna berbeda
- Klik kelas → redirect ke microsite published kelas itu
- Kalau >1 microsite aktif per kelas → tampil daftar pilihan singkat

### 2. Halaman Siswa (`/s/[slug]`)
- Max-width 430px, centered (portrait/mobile)
- Scroll vertikal: Hero → Gambar Contoh → Video → Divider → Tombol Download
- Komponen dirender sesuai urutan + status `tampil=true` dari DB

### 3. Panel Admin
- **Sidebar kiri** (220px): Logo kuning → nav "DASHBOARD" (Overview, Daftar Microsite, Tambah Baru) → nav "AKUN" (Guru & Akses, Pengaturan)
- **Topbar:** judul halaman + search + avatar
- **Overview:** 4 KPI card (Total, Published, Draft, Kelas Aktif) + 2 chart (Aktivitas Publish area chart, Microsite per Kelas bar chart)
- **Editor microsite:** daftar komponen dengan toggle tampil (ikon mata), drag-reorder, tombol aksi

---

## 🔄 Alur Pengguna

### Guru/Admin:
1. Login ke `/admin` → redirect ke `/admin/dashboard`
2. Lihat daftar microsite (Draft/Published)
3. Buat microsite baru → isi judul & kelas
4. Tambah komponen → atur urutan → isi konten → toggle tampil
5. Klik **Publish** → status jadi Published → dapat link `/s/[slug]`
6. Bagikan link ke siswa (pendekkan manual via s.id atau sejenisnya)

### Siswa:
1. Buka link dari guru
2. Lihat halaman portrait berisi komponen sesuai urutan
3. Klik tombol download → file otomatis terdownload (Vercel Blob `downloadUrl`)
4. Klik tombol video → tonton di halaman yang sama (embed YouTube)

---

## 🚫 Out of Scope (Versi Pertama — JANGAN dibuat dulu)

- ❌ Sistem pembayaran / langganan
- ❌ Analytics / laporan akses siswa
- ❌ Multi-tenant terpusat (1 sistem untuk banyak sekolah) → tiap sekolah deployment terpisah
- ❌ Login untuk siswa
- ❌ Shortlink otomatis (guru pendekkan manual pakai s.id)

---

## 📋 Status Eksekusi Fondasi Proyek (SOP `fullstack-nextjs-foundation`)

- [x] **Tahap 1:** Scaffold Next.js 16.4.6, React 19.3.0, Tailwind 4.3.3, TypeScript 5.9.3 → Google Fonts dibersihkan dari `layout.tsx` → `pnpm-workspace.yaml` diatur untuk Prisma & esbuild.
- [x] **Tahap 2:** Pasang Prisma ORM 6.19.3 (aman dari breaking changes v7/v8) → `schema.prisma` (User, Microsite, Komponen) + singleton `src/lib/db.ts` + `.env` & `.env.example` + script DB di `package.json`. Prisma Client ter-generate (`✔ Generated Prisma Client (v6.19.3)`).
- [x] **Tahap 3:** Buat `vercel.json` dan pastikan script `"postinstall": "prisma generate"` aktif di `package.json`.
- [x] **Tahap 4:** Git branch di-rename ke `main`, initial foundation commit dibuat (`feat: initialize kelaskomputer foundation...`). Working tree clean.
- [x] **Tahap 5:** Impeccable (4.12.0) & Emil Kowalski (20 design & motion skills) berhasil diinstall di `.agents/skills/`.
- [x] **Tahap 6:** Verifikasi build produksi via `pnpm build --webpack` **LULUS (Exit code 0)**.
- [x] **Tahap Tambahan Selesai:**
  - [x] Remote GitHub ditambahkan & push berhasil (`https://github.com/tamatam23/kelaskomputer`)
  - [x] Skema Prisma disinkronkan ke Neon DB via `pnpm db:push` (`users`, `microsites`, `komponen` aktif)
- [ ] **Langkah Selanjutnya:**
  - [ ] Sambungkan ke Vercel dan pasang Environment Variables (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`)
  - [ ] Inisialisasi Impeccable context (`PRODUCT.md`) & mulai slicing UI

---

## ⚠️ Peringatan Keras (Jangan Sampai Lupa)

> **JANGAN push `.env` ke GitHub.** Berisi credential DB aktif. `.gitignore` sudah ada tapi tetap cek.

> **JANGAN upgrade Prisma ke v7/v8.** Breaking changes besar. Pakai Prisma 6.x saja.

> **JANGAN pakai Turbopack di Windows lokal.** Bug symlink pnpm. Pakai `pnpm build --webpack`.

> **JANGAN import Google Fonts via `next/font/google`.** Sandbox tidak ada internet saat build lokal.

> **JANGAN pakai npm atau yarn.** Package manager = `pnpm`. Selalu bypass sandbox untuk `pnpm install/add`.

> **`pnpm db:push` butuh internet.** Jalankan dengan bypass sandbox.

> **Gunakan `DATABASE_URL_UNPOOLED` sebagai `directUrl` di schema.prisma.** Neon pooler tidak support DDL.

---

## 📁 Struktur Folder Target (setelah fondasi selesai)

```
kelaskomputer/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout (tanpa Google Fonts)
│   │   ├── page.tsx                # Homepage "Pilih Kelas"
│   │   ├── s/[slug]/               # Halaman publik siswa
│   │   │   └── page.tsx
│   │   ├── admin/                  # Panel admin (protected)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx            # Dashboard/overview
│   │   │   ├── login/page.tsx
│   │   │   └── microsites/
│   │   │       ├── page.tsx        # Daftar microsite
│   │   │       ├── new/page.tsx    # Buat baru
│   │   │       └── [id]/page.tsx   # Editor komponen
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── login/route.ts
│   │       │   └── logout/route.ts
│   │       ├── public/
│   │       │   └── microsite/[slug]/route.ts
│   │       └── admin/
│   │           ├── microsites/
│   │           │   └── [id]/
│   │           │       ├── route.ts
│   │           │       ├── publish/route.ts
│   │           │       └── komponen/
│   │           │           ├── route.ts
│   │           │           └── reorder/route.ts
│   │           ├── komponen/[id]/route.ts
│   │           └── upload/route.ts
│   └── lib/
│       └── db.ts                   # Prisma singleton
├── prisma/
│   └── schema.prisma               # 3 tabel: users, microsites, komponen
├── .env                            # SECRET - jangan push ke GitHub!
├── .env.example                    # Template publik
├── vercel.json
├── pnpm-workspace.yaml
├── HISTORYCHAT.md                  # File ini
└── package.json
```

---

## 🔑 Credential & URL (ISI SETELAH SETUP)

| Item | Value |
|---|---|
| GitHub Repo | `https://github.com/tamatam23/kelaskomputer` |
| Vercel URL | `https://[nama-proyek].vercel.app` ← ISI |
| Neon Console | `https://console.neon.tech` ← login pakai akun Tama |
| `DATABASE_URL` | Lihat `.env` (jangan tulis di sini) |
| `DATABASE_URL_UNPOOLED` | Lihat `.env` (jangan tulis di sini) |

---

## 📌 Catatan Teknis Penting Lainnya

- **Satu deployment = satu sekolah.** Tidak ada multi-tenant. Kalau jualan ke sekolah B, deploy ulang instance baru.
- **Role `admin` vs `guru`** sudah ada di skema tapi di versi awal diperlakukan sama — semua yang login bisa kelola semua microsite di sekolah itu.
- **Slug microsite** adalah identifier publik URL: `/s/[slug]`. Format bebas tapi unik per deployment. Contoh: `ppt-kelas3-smt1`.
- **Force download** via Vercel Blob `downloadUrl` (`?download=1`) — perlu diuji per tipe file saat implementasi.
- **Vercel Postgres tidak dipakai** — pakai Neon langsung karena lebih fleksibel dan bukan vendor lock-in Vercel.
- **Postgres tidak bisa diakses dari client-side React** — semua query DB harus lewat Next.js Route Handler (server-side).

---

## 🗺️ Status Proyek Terkini (Semua Modul Inti Berhasil Dibangun!)

1. ✅ PRD selesai dan disepakati (`PRD_Microsite_Builder...md`)
2. ✅ Design system selesai (`Design.md`)
3. ✅ Mockup HTML pixel-level dipelajari (Siswa: playful outline, Admin: sharp utilitarian)
4. ✅ SOP Fondasi dijalankan & build terverifikasi lulus (Next.js 16 + Prisma 6 + Tailwind 4)
5. ✅ Database Neon Postgres disinkronkan via `pnpm db:push` (`users`, `microsites`, `komponen`)
6. ✅ Repo GitHub terhubung & sinkron: `https://github.com/tamatam23/kelaskomputer`
7. ✅ Inisialisasi Impeccable context (`PRODUCT.md`)
8. ✅ **Homepage "Pilih Kelas" (`/`)** & API route `GET /api/public/microsites`
9. ✅ **Halaman Publik Siswa (`/s/[slug]`)** & API route `GET /api/public/microsite/[slug]` dengan dynamic component renderer (Hero, Teks, Deskripsi, Gambar, Video YouTube, Tombol force-download, Divider) + Custom 404 page
10. ✅ **Autentikasi Guru/Admin (`iron-session` + `bcryptjs`)**: `POST /api/auth/login`, `POST /api/auth/logout`, halaman `/admin/login`
11. ✅ **Dashboard Admin (`/admin`)**: 4 KPI card terhubung database riil, SVG charts (Aktivitas Publish & Microsite per Kelas), daftar microsite terkini
12. ✅ **Manajemen Microsite (`/admin/microsites` & `/admin/microsites/new`)**: filter kelas/status/pencarian, form buat baru dengan auto-slug
13. ✅ **Live Component Builder Editor (`/admin/microsites/[id]`)**: CRUD komponen (7 tipe), drag-reorder urutan, toggle tampil/sembunyi, modal edit konten, dan live mobile phone simulator 430px real-time
14. ✅ **Semua build produksi lulus (Exit code 0)** dan seluruh commit telah di-push ke GitHub.

