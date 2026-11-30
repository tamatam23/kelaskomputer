# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Guru / Administrator Sekolah**:
   - **Situasi**: Menjelang ujian akhir semester / tugas harian, guru butuh cara cepat dan praktis menyusun materi latihan, panduan, video tutorial, dan file tugas untuk siswa tanpa ketergantungan pada platform pihak ketiga (seperti s.id) atau setup rumit.
   - **Tugas (Job to be done)**: Login ke dashboard admin, membuat halaman microsite baru per kelas/topik, menambah/mengatur ulang/menyembunyikan komponen (hero, gambar, video, deskripsi, tombol unduh), lalu mempublikasikan dan menyalin tautan siap bagi.

2. **Siswa SD (Kelas 3–6)**:
   - **Situasi**: Belajar mandiri dari rumah melalui smartphone / laptop lewat link yang dibagikan guru di grup WhatsApp / web sekolah.
   - **Tugas (Job to be done)**: Membuka link materi latihan tanpa perlu login atau registrasi akun, membaca petunjuk, menonton video tutorial YouTube, dan mengunduh file latihan (Word, Excel, PowerPoint, gambar) dalam satu klik langsung (*force download*).

## Product Purpose

Membangun aplikasi web mandiri (*self-hosted per-instance*) berbasis Next.js dan serverless Postgres (Neon) yang menyediakan:
- **Editor komponen microsite yang terstruktur dan cepat** untuk guru/admin.
- **Landing page berorientasi mobile (portrait 430px) yang ramah anak, playful, dan aksesibel** untuk siswa tanpa login.
- **Model bisnis siap jual per sekolah**, menggantikan ketergantungan pada layanan shortlink/microsite builder eksternal dengan solusi bermerek mandiri (*white-label/school-branded*).

## Positioning

Satu-satunya microsite builder spesifik latihan ujian sekolah dasar dengan:
- **Zero friction untuk siswa**: 100% tanpa login, akses publik by slug (`/s/[slug]`), force-download otomatis untuk dokumen latihan.
- **Dual Visual Worlds yang terencana**: Tampilan siswa cerah, ber-outline tebal ramah anak (*illustrative/sketchy playful book style*); dashboard admin tegas, data-dense, bersudut tajam (*zero-radius/utilitarian*) untuk produktivitas guru.
- **Multi-Class Navigation**: Direktori pemilihan kelas (Kelas 3, 4, 5, 6) di root domain (`/`) sebagai pelengkap tautan langsung.

## Operating Context

- **Distribusi Link Siswa**: Dibagikan via WhatsApp grup kelas atau tautan website sekolah. Sebagian besar diakses lewat layar smartphone (mobile portrait) dan browser modern.
- **Manajemen Guru**: Diakses via laptop/desktop di lingkungan sekolah atau rumah untuk menyusun soal dan file latihan sebelum ujian.
- **Infrastruktur**: Next.js App Router di-deploy ke Vercel, database serverless Neon Postgres, dan asset/file latihan di Vercel Blob.

## Capabilities and Constraints

### Capabilities (Confirmed)
- **Komponen Builder Fleksibel**: Hero/Banner, Teks Judul, Teks Deskripsi, Gambar Contoh, Video Tutorial (YouTube Embed), Tombol/Link Download, Divider Garis Putus-putus.
- **Kontrol Komponen**: Urutan komponen dinamis (reorder), toggle tampil/sembunyi (*eye icon*), edit konten JSONB, dan hapus.
- **Status Publikasi**: Draft vs Published.
- **Pilih Kelas**: Homepage publik dengan navigasi 4 kelas (3, 4, 5, 6).
- **Autentikasi Guru**: Custom session terenkripsi (`iron-session` + `bcryptjs`).

### Constraints & Out of Scope (v1)
- Tanpa sistem pembayaran / langganan berulang (penjualan per instans sekolah).
- Tanpa analytics/pelacakan mendalam untuk siswa.
- Tanpa login siswa (wajib akses terbuka).
- Tanpa pemendekan link otomatis bawaan (dilakukan manual via shortlink eksternal jika dibutuhkan).

## Brand Commitments

- **Bahasa Desain Siswa**: Outline tebal 2.5px solid hitam, warna solid cerah (`#F4C446` kuning CTA, `#EA8056` coral aksen, `#62B7E6` biru info), sudut membulat ramah anak (radius 22px card, full-pill tombol). Tipografi ramah (*sans-serif playful*).
- **Bahasa Desain Admin**: Border 2px hitam solid, sudut tajam (zero radius), tombol hitam teks putih, aksen kuning mustard (`#FBE87F`), font monospace (`Courier New` / code style) untuk label dan angka statistik.

## Evidence on Hand

- Dokumen PRD v1 (`PRD_Microsite_Builder...md`).
- Dokumen Design System (`Design.md_Microsite_Builder...md`).
- Mockup HTML Pixel-Level:
  - Siswa: `Latihan_Excel_—_Tampilan_Siswa.html` (Mobile 430px).
  - Admin: `admin-dashboard-mockup.html` (Dashboard desktop layout).
- Database Schema: `prisma/schema.prisma` (Tabel `users`, `microsites`, `komponen` aktif tersinkronisasi ke Neon DB).

## Product Principles

1. **Zero Barrier for Students**: Siswa SD tidak boleh dipersulit dengan login, captcha, atau pop-up. Materi dan tombol unduh harus dapat diakses seketika begitu halaman terbuka.
2. **Intentional Dual Aesthetics**: Jangan mencampur gaya visual siswa ke admin atau sebaliknya. Siswa menikmati pengalaman playful dan hangat; guru membutuhkan alat kerja yang padat, presisi, dan fungsional.
3. **Rock-Solid Force Download**: Tombol unduh file latihan (`.docx`, `.xlsx`, `.pptx`, gambar) harus memicu download langsung ke perangkat tanpa membuka pratinjau mentah yang membingungkan siswa.
4. **Resilient Component-Driven Architecture**: Semua konten tersimpan dalam struktur JSONB terstandarisasi, memungkinkan guru menambah variasi konten tanpa mengubah skema basis data.

## Accessibility & Inclusion

- Target pengguna siswa sekolah dasar: ukuran target sentuh tombol minimal 48px, kontras teks judul dan tombol terhadap background memenuhi standar WCAG AA.
- Dukungan tema otomatis (Light & Dark mode) untuk kenyamanan visual di perangkat siswa maupun guru.
