import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding demo data into Neon DB...')

  // 1. Buat / Update user demo admin
  // Password default: admin123
  const passwordHash = await bcrypt.hash('admin123', 10)
  const user = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      passwordHash,
      namaLengkap: 'Bapak Tama, S.Kom',
    },
    create: {
      username: 'admin',
      passwordHash,
      namaLengkap: 'Bapak Tama, S.Kom',
      role: 'admin',
    },
  })

  // 2. Buat demo microsite Kelas 4 (sesuai file mockup Latihan_Excel_—_Tampilan_Siswa.html)
  const slug = 'latihan-excel-kelas-4'
  const existingMicrosite = await prisma.microsite.findUnique({
    where: { slug },
  })

  if (existingMicrosite) {
    await prisma.microsite.delete({
      where: { slug },
    })
  }

  const microsite = await prisma.microsite.create({
    data: {
      judul: 'Latihan Excel: Rumus SUM & AVERAGE',
      kelas: '4',
      slug,
      status: 'published',
      dibuatOleh: user.id,
      publishedAt: new Date(),
      komponens: {
        create: [
          {
            urutan: 1,
            tipe: 'hero',
            konten: {
              icon: '📊',
              judul: 'Latihan Excel',
              subjudul: 'Kelas 4 · Semester 1',
              warna: 'blue',
            },
            tampil: true,
          },
          {
            urutan: 2,
            tipe: 'teks',
            konten: {
              judul: 'Asesmen Latihan: Rumus SUM & AVERAGE',
              isi: 'Yuk latihan rumus dasar Excel di rumah! Lihat contoh soal, tonton video tutorialnya, lalu download file latihan di bawah ya. 👇',
            },
            tampil: true,
          },
          {
            urutan: 3,
            tipe: 'gambar',
            konten: {
              label: 'CONTOH TAMPILAN SOAL',
              caption: 'Perhatikan format kolom dan rumus yang diminta',
            },
            tampil: true,
          },
          {
            urutan: 4,
            tipe: 'video',
            konten: {
              label: 'VIDEO TUTORIAL',
              caption: 'Cara Pakai Rumus SUM & AVERAGE',
              youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            },
            tampil: true,
          },
          {
            urutan: 5,
            tipe: 'divider',
            konten: {},
            tampil: true,
          },
          {
            urutan: 6,
            tipe: 'tombol',
            konten: {
              label: 'DOWNLOAD & LINK LATIHAN',
              buttons: [
                {
                  text: '📥 Download File Latihan (.xlsx)',
                  url: 'https://example.com/files/latihan-excel.xlsx',
                  variant: 'primary',
                  isDownload: true,
                },
                {
                  text: '▶️ Tonton Playlist Video',
                  url: 'https://youtube.com',
                  variant: 'secondary',
                },
                {
                  text: '🔗 Upload Tugas di Sini',
                  url: 'https://forms.google.com',
                  variant: 'tertiary',
                },
              ],
            },
            tampil: true,
          },
        ],
      },
    },
  })

  // 3. Tambahkan 1 demo microsite untuk Kelas 3
  await prisma.microsite.upsert({
    where: { slug: 'animasi-powerpoint-kelas-3' },
    update: {},
    create: {
      judul: 'Animasi Gerak PowerPoint',
      kelas: '3',
      slug: 'animasi-powerpoint-kelas-3',
      status: 'published',
      dibuatOleh: user.id,
      publishedAt: new Date(),
      komponens: {
        create: [
          {
            urutan: 1,
            tipe: 'hero',
            konten: {
              icon: '🎨',
              judul: 'Animasi PowerPoint',
              subjudul: 'Kelas 3 · Semester 1',
              warna: 'coral',
            },
            tampil: true,
          },
          {
            urutan: 2,
            tipe: 'teks',
            konten: {
              judul: 'Tugas: Membuat Animasi Bintang Jatuh',
              isi: 'Halo adik-adik kelas 3! Download file presentasi contoh di bawah ini, lalu ikuti langkah animasinya ya.',
            },
            tampil: true,
          },
          {
            urutan: 3,
            tipe: 'tombol',
            konten: {
              label: 'FILE BAHAN LATIHAN',
              buttons: [
                {
                  text: '📥 Unduh Bahan Presentasi (.pptx)',
                  url: 'https://example.com/files/bahan-ppt-kelas3.pptx',
                  variant: 'primary',
                  isDownload: true,
                },
              ],
            },
            tampil: true,
          },
        ],
      },
    },
  })

  console.log('Seeding completed successfully! Demo microsites created:')
  console.log(`- /s/${microsite.slug} (Kelas 4)`)
  console.log(`- /s/animasi-powerpoint-kelas-3 (Kelas 3)`)
}

main()
  .catch((e) => {
    console.error('Error during seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
