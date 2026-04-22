import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.artikel.deleteMany({});
  await prisma.program.deleteMany({});

  // Admin
  const hashedPassword = await bcrypt.hash('Admin@2024', 12);
  await prisma.admin.upsert({
    where: { email: 'admin@fuji-singaraja.com' },
    update: {},
    create: {
      email: 'admin@fuji-singaraja.com',
      password: hashedPassword,
      name: 'Super Admin',
    },
  });

  // Programs
  const programs = [
    {
      nama: 'Magang Kerja di Jepang (Ginou Jisshuusei)',
      deskripsi: 'Program jalur klasik paling diminati untuk mendapatkan pengalaman kerja internasional dengan kontrak 3 tahun.',
      durasi: '6 bulan',
      biaya: 35000000,
      kurikulum: 'Minna no Nihongo 1 & 2, Irodori, Kaiwa, Kanji N5 & N4, Persiapan JFT Basic A2, Gratis interview sampai job, Jaminan berangkat, Kontrak 3 tahun, Bantuan administrasi penuh hingga berangkat.',
    },
    {
      nama: 'Specified Skilled Worker / SSW (Tokutei Ginou)',
      deskripsi: 'Jalur kerja dengan kontrak lebih panjang hingga 5 tahun dan materi teknis sesuai bidang khusus.',
      durasi: '6 bulan',
      biaya: 35000000,
      kurikulum: 'Minna no Nihongo 1 & 2, Irodori, Kaiwa, Kanji N5 & N4, Persiapan JFT Basic A2, Materi teknis bidang khusus, Sertifikat SSW, Gratis interview sampai job, Jaminan berangkat, Kontrak maks 5 tahun, Bantuan administrasi penuh hingga berangkat.',
    },
  ];

  for (const p of programs) {
    await prisma.program.create({ data: p });
  }

  // Articles
  const articles = [
    {
      judul: 'LPK Fuji Academy Singaraja: Gerbang Impian Kerja di Jepang untuk Warga Buleleng',
      slug: 'lpk-fuji-academy-singaraja-gerbang-impian-kerja-jepang',
      kategori: 'Profil LPK',
      thumbnail: 'https://picsum.photos/seed/fuji-1/800/600',
      konten: `LPK Fuji Academy Bali resmi membuka cabang di Singaraja pada 16 Maret 2023, bertempat di Jl. Udayana No.02, Banjar Jawa. Peresmian dihadiri langsung oleh Kepala Dinas Tenaga Kerja Kabupaten Buleleng, Komang Sumertajaya, serta CEO Japan Care Support Indonesia, Fujii Katsuki.

Alasan pemilihan Singaraja sebagai lokasi cabang bukan tanpa dasar. Kepala LPK Fuji Academy Singaraja, Ni Kadek Dwi Wulan Dari, mengungkapkan bahwa sekitar 80% peserta didik di cabang Denpasar berasal dari Kabupaten Buleleng. Maka, membuka cabang di Bali Utara adalah langkah logis untuk mempermudah akses masyarakat setempat.

**Apa yang ditawarkan Fuji Academy Singaraja?**

LPK ini menyediakan dua jalur utama menuju Jepang: Program Magang Kerja (Ginou Jisshuusei) dengan kontrak 3 tahun, dan Program Specified Skilled Worker (SSW/Tokutei Ginou) dengan kontrak hingga 5 tahun. Kedua program berlangsung selama 6 bulan pelatihan intensif dengan biaya Rp 35.000.000.

Kurikulum mencakup Minna no Nihongo 1 & 2, Irodori, Kaiwa, Kanji N4-N5, hingga persiapan sertifikat JFT Basic A2. Yang menarik, pihak LPK menjamin setiap peserta mendapat interview gratis dengan perusahaan Jepang hingga berhasil mendapatkan job.

**Fasilitas lengkap untuk peserta**

Peserta tidak perlu khawatir soal tempat tinggal. Fuji Academy Singaraja menyediakan asrama/mess dengan fasilitas AC, mesin cuci, dan makan 3 kali sehari — semua sudah termasuk dalam program.

Dengan rating 5.0 dari 76 ulasan Google, LPK Fuji Academy Singaraja telah membuktikan kualitasnya. Ribuan alumni telah berhasil diberangkatkan dan kini berkarir di Jepang.`,
      status: 'published',
      createdAt: new Date('2024-03-16'),
    },
    {
      judul: 'Perbedaan Program Magang (Ginou Jisshuusei) dan SSW (Tokutei Ginou) di LPK Fuji Academy',
      slug: 'perbedaan-magang-ginou-jisshuusei-dan-ssw-tokutei-ginou',
      kategori: 'Tips & Info',
      thumbnail: 'https://picsum.photos/seed/fuji-2/800/600',
      konten: `Ketika mendaftar ke LPK Fuji Academy Singaraja, kamu akan dihadapkan pada dua pilihan program utama. Keduanya sama-sama mengantarmu bekerja di Jepang, tapi memiliki perbedaan penting yang perlu kamu pahami sebelum memutuskan.

**Program Magang Kerja — Ginou Jisshuusei**

Program ini adalah jalur klasik yang paling banyak diminati. Kontrak kerja di Jepang berlangsung selama 3 tahun. Cocok untuk kamu yang ingin mendapatkan pengalaman kerja internasional dengan proses yang relatif lebih mudah. Sertifikat utama yang diraih adalah JFT Basic A2.

**Program SSW — Tokutei Ginou (Specified Skilled Worker)**

Jalur SSW dirancang untuk kamu yang ingin kontrak lebih panjang. Masa kerja bisa mencapai 5 tahun, bahkan berpotensi lebih panjang dengan perpanjangan. Kurikulum ditambah materi teknis sesuai bidang kerja khusus (misalnya Kaigo/perawatan lansia, pertanian, atau manufaktur), dan peserta diwajibkan lulus ujian sertifikasi SSW.

**Persamaan kedua program:**
- Durasi pelatihan: 6 bulan
- Biaya: Rp 35.000.000
- Kurikulum bahasa: Minna no Nihongo, Irodori, Kaiwa, Kanji N4-N5
- Sertifikat JFT Basic A2
- Gratis interview sampai dapat job
- Fasilitas asrama, makan 3x sehari, AC, mesin cuci
- Semua administrasi dibantu hingga keberangkatan

**Mana yang lebih cocok untukmu?**

Pilih Magang jika kamu ingin proses lebih cepat dan kontrak 3 tahun sudah cukup. Pilih SSW jika kamu ingin kontrak lebih panjang dan tidak keberatan dengan ujian teknis tambahan. Tim konselor Fuji Academy Singaraja siap membantumu memilih jalur terbaik — konsultasi gratis via WhatsApp di 0811-3811-3443.`,
      status: 'published',
      createdAt: new Date('2024-04-10'),
    },
    {
      judul: 'Cerita Alumni: Dari Singaraja ke Jepang Bersama Fuji Academy',
      slug: 'cerita-alumni-dari-singaraja-ke-jepang-fuji-academy',
      kategori: 'Cerita Alumni',
      thumbnail: 'https://picsum.photos/seed/fuji-3/800/600',
      konten: `"Saya sangat bersyukur dan senang bisa belajar di LPK Fuji Academy. Pengajarannya jelas, senseinya sabar, dan sangat membantu persiapan kerja ke Jepang. Berkat bimbingan di sini, saya cepat mendapatkan job." — Ulasan nyata alumni di Google Maps.

Kalimat di atas bukan sekadar testimoni. Ini adalah gambaran nyata dari perjalanan para alumni LPK Fuji Academy Singaraja yang kini telah berhasil menapaki karir di Jepang.

**Proses yang terbukti berhasil**

Selama 6 bulan pelatihan, peserta tidak hanya belajar bahasa Jepang dari buku Minna no Nihongo dan Irodori. Mereka juga menjalani simulasi kaiwa (percakapan) harian, latihan kanji, dan persiapan ujian JFT Basic A2 yang menjadi syarat keberangkatan.

Yang membedakan Fuji Academy dari LPK lain adalah jaminan interview gratis sampai peserta berhasil mendapatkan job. Artinya, meski gagal di interview pertama, peserta akan terus didampingi dan dihubungkan dengan perusahaan Jepang lainnya hingga berhasil.

**Eka Noviyanti, alumni Fuji Academy:**
"Excellent internship training, great facilities, and guaranteed travel to Japan. The admin and sensei are friendly."

**Komang Astuti, alumni Fuji Academy:**
"Recommended! Tempat belajar yang nyaman, sensei yang sabar, dan prosesnya transparan."

**Dukungan penuh hingga keberangkatan**

Fuji Academy juga membantu seluruh proses administrasi — mulai dari pengurusan dokumen, visa, hingga koordinasi dengan perusahaan di Jepang. Peserta tidak perlu pusing mengurus birokrasi sendirian. Dengan fasilitas asrama, makan 3x sehari, AC, dan mesin cuci, peserta bisa fokus belajar tanpa beban.

LPK Fuji Academy Singaraja telah meraih rating 5.0 dari 76 ulasan Google. Angka ini bukan kebetulan — ini adalah hasil kerja keras seluruh tim sensei dan staf yang berkomitmen mengantarkan setiap peserta menuju impiannya.`,
      status: 'published',
      createdAt: new Date('2024-05-20'),
    },
    {
      judul: 'JFT Basic A2: Sertifikat Wajib untuk Bekerja di Jepang dan Cara Lulus di Fuji Academy',
      slug: 'jft-basic-a2-sertifikat-kerja-jepang-cara-lulus',
      kategori: 'Tips & Info',
      thumbnail: 'https://picsum.photos/seed/fuji-4/800/600',
      konten: `Jika kamu ingin bekerja ke Jepang melalui jalur magang atau SSW, ada satu sertifikat yang hampir pasti kamu butuhkan: **JFT Basic A2** (Japanese Foundation Test for Basic Japanese).

**Apa itu JFT Basic A2?**

JFT Basic adalah tes kemampuan bahasa Jepang yang diselenggarakan oleh The Japan Foundation. Level A2 merupakan level dasar yang diakui pemerintah Jepang sebagai bukti kecakapan bahasa minimum untuk bekerja di Jepang. Tes ini mencakup empat aspek: membaca, mendengar, berbicara, dan menulis dalam konteks kehidupan sehari-hari dan dunia kerja.

**Mengapa JFT Basic penting?**

Tanpa sertifikat ini, kamu tidak bisa diikutsertakan dalam program penempatan kerja resmi ke Jepang. Tes JFT Basic diselenggarakan secara berkala di beberapa kota di Indonesia, termasuk Bali.

**Bagaimana Fuji Academy mempersiapkan peserta?**

Selama 6 bulan pelatihan di Fuji Academy Singaraja, peserta menjalani kurikulum yang dirancang khusus untuk memastikan kelulusan JFT Basic A2:

1. Minna no Nihongo 1 & 2 — fondasi tata bahasa dan kosakata
2. Irodori — bahasa Jepang kontekstual untuk kehidupan nyata
3. Kaiwa harian — percakapan aktif setiap hari
4. Kanji N5 & N4 — penguasaan karakter Jepang
5. Simulasi ujian JFT Basic — latihan soal format resmi

Dengan pendekatan ini, sebagian besar peserta Fuji Academy berhasil lulus JFT Basic A2 dan langsung melanjutkan ke tahap interview perusahaan Jepang.

Biaya ujian JFT Basic sudah termasuk dalam program pelatihan Fuji Academy. Tidak ada biaya tambahan tersembunyi.`,
      status: 'published',
      createdAt: new Date('2024-06-15'),
    },
    {
      judul: 'Kenapa Memilih LPK Fuji Academy Singaraja? Ini 7 Alasan yang Bikin Alumni Nggak Nyesel',
      slug: 'kenapa-pilih-lpk-fuji-academy-singaraja-7-alasan',
      kategori: 'Profil LPK',
      thumbnail: 'https://picsum.photos/seed/fuji-5/800/600',
      konten: `Memilih LPK yang tepat adalah keputusan besar. Salah pilih bisa membuang waktu, uang, dan kesempatan. Berikut 7 alasan nyata mengapa LPK Fuji Academy Singaraja menjadi pilihan utama warga Buleleng dan sekitarnya untuk berangkat ke Jepang.

**1. Jaminan Pasti Berangkat ke Jepang**
Bukan sekadar janji. Fuji Academy memberikan jaminan keberangkatan kepada setiap peserta yang memenuhi syarat dan lulus pelatihan. Jika interview pertama gagal, peserta tetap didampingi hingga berhasil mendapatkan job.

**2. Gratis Interview Berkali-kali**
Tidak ada biaya tambahan untuk proses interview dengan perusahaan Jepang. Peserta bisa mengikuti interview sebanyak yang diperlukan hingga berhasil — tanpa bayar lagi.

**3. Kurikulum Terstruktur dan Terbukti**
Minna no Nihongo 1 & 2, Irodori, Kaiwa, Kanji N4-N5, hingga JFT Basic A2 — semua dirancang mengikuti standar yang diakui pemerintah Jepang dan Japan Foundation.

**4. Sensei Berpengalaman dan Sabar**
Testimoni alumni konsisten menyebut sensei yang sabar, jelas dalam mengajar, dan selalu siap membantu. Rating 5.0 dari 76 ulasan Google adalah buktinya.

**5. Fasilitas Lengkap Termasuk Asrama**
Peserta dari luar kota tidak perlu khawatir. Tersedia asrama/mess dengan AC, mesin cuci, dan makan 3x sehari. Fokus belajar tanpa distraksi.

**6. Semua Administrasi Dibantu**
Dari dokumen, visa, hingga koordinasi dengan perusahaan Jepang — semua diurus oleh tim Fuji Academy. Peserta cukup fokus pada pelatihan dan persiapan diri.

**7. Terdaftar Resmi sebagai Sending Organization (SO)**
Fuji Academy Bali adalah LPK yang telah memiliki izin resmi sebagai Sending Organization (SO), P3MI, dan telah terakreditasi. Ini artinya proses penempatan kerja ke Jepang dilakukan secara legal dan terpercaya.

Tertarik bergabung? Hubungi LPK Fuji Academy Singaraja di Jl. Udayana No.02, Banjar Jawa, Singaraja, atau WhatsApp ke 0811-3811-3443. Pendaftaran dibuka sepanjang tahun.`,
      status: 'published',
      createdAt: new Date('2024-07-01'),
    },
  ];

  for (const a of articles) {
    await prisma.artikel.create({ data: a });
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
