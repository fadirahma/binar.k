import type {
  Activity,
  Attachment,
  Course,
  Enrollment,
  Lesson,
  LMSData,
  ProgressRecord,
  Quiz,
  QuizAttempt,
  User,
} from '@/lib/types';

const VIDEO_BASE = 'https://storage.googleapis.com/gtv-videos-bucket/sample/';

function att(name: string, kilobytes: number, uploadedAt: string): Attachment {
  return { name, size: kilobytes * 1024, type: 'application/pdf', uploadedAt };
}

const users: User[] = [
  {
    id: 'u-admin',
    name: 'Admin Binar',
    email: 'admin@binar.com',
    password: 'admin123',
    role: 'admin',
    status: 'active',
    phone: '0812-2700-1001',
    bio: 'Koordinator Akademik LKP Binar Komputer Tegal',
    avatarColor: 'blue',
    joinedAt: '2025-01-06T08:00:00+07:00',
  },
  {
    id: 'u-guru1',
    name: 'Budi Santoso',
    email: 'guru@binar.com',
    password: 'guru123',
    role: 'teacher',
    status: 'active',
    phone: '0812-2700-2001',
    bio: 'S.Kom. · Pengajar Jaringan Komputer & TKJ',
    avatarColor: 'teal',
    joinedAt: '2024-07-15T08:00:00+07:00',
  },
  {
    id: 'u-guru2',
    name: 'Siti Rahmawati',
    email: 'siti@binar.com',
    password: 'guru123',
    role: 'teacher',
    status: 'active',
    phone: '0812-2700-2002',
    bio: 'S.Pd. · Pengajar Administrasi Perkantoran & Akuntansi',
    avatarColor: 'violet',
    joinedAt: '2024-08-01T08:00:00+07:00',
  },
  {
    id: 'u-guru3',
    name: 'Andi Prasetyo',
    email: 'andi@binar.com',
    password: 'guru123',
    role: 'teacher',
    status: 'active',
    phone: '0812-2700-2003',
    bio: 'M.Kom. · Pengajar Pemrograman Web',
    avatarColor: 'indigo',
    joinedAt: '2025-01-10T08:00:00+07:00',
  },
  {
    id: 'u-guru4',
    name: 'Dewi Lestari',
    email: 'dewi@binar.com',
    password: 'guru123',
    role: 'teacher',
    status: 'active',
    phone: '0812-2700-2004',
    bio: 'S.Ds. · Pengajar Desain Grafis & Multimedia',
    avatarColor: 'cyan',
    joinedAt: '2025-03-03T08:00:00+07:00',
  },
  {
    id: 'u-siswa',
    name: 'Rani Puspita',
    email: 'siswa@binar.com',
    password: 'siswa123',
    role: 'student',
    status: 'active',
    phone: '0812-2700-3001',
    bio: 'Peserta Program Intensif · Angkatan 2026',
    avatarColor: 'sky',
    joinedAt: '2026-09-01T08:00:00+07:00',
  },
  {
    id: 'u-siswa2',
    name: 'Dimas Anggara',
    email: 'dimas@binar.com',
    password: 'siswa123',
    role: 'student',
    status: 'active',
    phone: '0812-2700-3002',
    bio: 'Peserta Kursus · Angkatan 2026',
    avatarColor: 'emerald',
    joinedAt: '2026-09-03T08:00:00+07:00',
  },
  {
    id: 'u-siswa3',
    name: 'Nadia Safitri',
    email: 'nadia@binar.com',
    password: 'siswa123',
    role: 'student',
    status: 'active',
    phone: '0812-2700-3003',
    bio: 'Peserta Kursus · Angkatan 2026',
    avatarColor: 'rose',
    joinedAt: '2026-09-04T08:00:00+07:00',
  },
  {
    id: 'u-siswa4',
    name: 'Fajar Nugroho',
    email: 'fajar@binar.com',
    password: 'siswa123',
    role: 'student',
    status: 'active',
    phone: '0812-2700-3004',
    bio: 'Peserta Kursus · Angkatan 2026',
    avatarColor: 'amber',
    joinedAt: '2026-09-05T08:00:00+07:00',
  },
  {
    id: 'u-siswa5',
    name: 'Intan Permatasari',
    email: 'intan@binar.com',
    password: 'siswa123',
    role: 'student',
    status: 'active',
    phone: '0812-2700-3005',
    bio: 'Peserta Kursus · Angkatan 2026',
    avatarColor: 'violet',
    joinedAt: '2026-09-06T08:00:00+07:00',
  },
  {
    id: 'u-siswa6',
    name: 'Rizky Maulana',
    email: 'rizky@binar.com',
    password: 'siswa123',
    role: 'student',
    status: 'active',
    phone: '0812-2700-3006',
    bio: 'Peserta Kursus · Angkatan 2026',
    avatarColor: 'blue',
    joinedAt: '2026-09-07T08:00:00+07:00',
  },
  {
    id: 'u-siswa7',
    name: 'Putri Maharani',
    email: 'putri@binar.com',
    password: 'siswa123',
    role: 'student',
    status: 'active',
    phone: '0812-2700-3007',
    bio: 'Peserta Kursus · Angkatan 2026',
    avatarColor: 'teal',
    joinedAt: '2026-09-08T08:00:00+07:00',
  },
  {
    id: 'u-siswa8',
    name: 'Bagas Saputra',
    email: 'bagas@binar.com',
    password: 'siswa123',
    role: 'student',
    status: 'active',
    phone: '0812-2700-3008',
    bio: 'Peserta Kursus · Angkatan 2026',
    avatarColor: 'indigo',
    joinedAt: '2026-09-09T08:00:00+07:00',
  },
  {
    id: 'u-siswa9',
    name: 'Salsabila Azzahra',
    email: 'salsabila@binar.com',
    password: 'siswa123',
    role: 'student',
    status: 'active',
    phone: '0812-2700-3009',
    bio: 'Peserta Kursus · Angkatan 2026',
    avatarColor: 'cyan',
    joinedAt: '2026-09-10T08:00:00+07:00',
  },
  {
    id: 'u-siswa10',
    name: 'Yoga Pratama',
    email: 'yoga@binar.com',
    password: 'siswa123',
    role: 'student',
    status: 'inactive',
    phone: '0812-2700-3010',
    bio: 'Peserta Kursus · Cuti sementara',
    avatarColor: 'slate',
    joinedAt: '2026-09-11T08:00:00+07:00',
  },
];

const courses: Course[] = [
  {
    id: 'c1',
    title: 'Komputer Administrasi Perkantoran',
    description:
      'Kuasai Microsoft Word, Excel, dan PowerPoint untuk pekerjaan administrasi perkantoran modern, mulai dari surat resmi hingga laporan dan presentasi profesional.',
    category: 'Perkantoran',
    level: 'Dasar',
    teacherId: 'u-guru2',
    durationHours: 48,
    status: 'published',
    color: 'blue',
    createdAt: '2026-07-10T09:00:00+07:00',
    updatedAt: '2026-12-10T09:05:00+07:00',
  },
  {
    id: 'c2',
    title: 'Desain Grafis dengan Photoshop & CorelDRAW',
    description:
      'Pelajari prinsip desain visual dan praktik langsung membuat poster, logo, brosur, serta konten media sosial menggunakan Photoshop dan CorelDRAW.',
    category: 'Desain',
    level: 'Menengah',
    teacherId: 'u-guru4',
    durationHours: 60,
    status: 'published',
    color: 'indigo',
    createdAt: '2026-07-18T09:00:00+07:00',
    updatedAt: '2026-11-22T10:00:00+07:00',
  },
  {
    id: 'c3',
    title: 'Pemrograman Web Dasar: HTML, CSS & JavaScript',
    description:
      'Bangun fondasi pengembangan web modern: struktur HTML, styling CSS yang responsif, dan interaksi dinamis dengan JavaScript mulai dari nol.',
    category: 'Pemrograman',
    level: 'Dasar',
    teacherId: 'u-guru3',
    durationHours: 72,
    status: 'published',
    color: 'sky',
    createdAt: '2026-08-02T09:00:00+07:00',
    updatedAt: '2026-12-14T09:30:00+07:00',
  },
  {
    id: 'c4',
    title: 'Akuntansi Komputer dengan MYOB',
    description:
      'Kelola pembukuan perusahaan secara digital: jurnal umum, buku besar, laporan keuangan, hingga siklus akuntansi lengkap menggunakan MYOB.',
    category: 'Akuntansi',
    level: 'Menengah',
    teacherId: 'u-guru2',
    durationHours: 40,
    status: 'published',
    color: 'teal',
    createdAt: '2026-08-15T09:00:00+07:00',
    updatedAt: '2026-11-19T10:00:00+07:00',
  },
  {
    id: 'c5',
    title: 'Jaringan Komputer & Troubleshooting Dasar',
    description:
      'Pahami cara kerja jaringan lokal, konfigurasi alamat IP, pengkabelan, dan langkah sistematis mengatasi gangguan jaringan di lingkungan kantor.',
    category: 'Jaringan',
    level: 'Dasar',
    teacherId: 'u-guru1',
    durationHours: 36,
    status: 'published',
    color: 'cyan',
    createdAt: '2026-09-01T09:00:00+07:00',
    updatedAt: '2026-11-28T10:00:00+07:00',
  },
  {
    id: 'c6',
    title: 'Editing Video Profesional dengan Adobe Premiere Pro',
    description:
      'Produksi video yang rapi dan menarik: manajemen footage, pemotongan klip, color grading, mixing audio, hingga ekspor untuk berbagai platform digital.',
    category: 'Multimedia',
    level: 'Menengah',
    teacherId: 'u-guru4',
    durationHours: 32,
    status: 'published',
    color: 'violet',
    createdAt: '2026-09-20T09:00:00+07:00',
    updatedAt: '2026-12-04T15:00:00+07:00',
  },
  {
    id: 'c7',
    title: 'Digital Marketing & Canva untuk UMKM',
    description:
      'Rancang strategi konten dan materi promosi yang menarik dengan Canva untuk meningkatkan jangkauan pasar usaha mikro, kecil, dan menengah.',
    category: 'Bisnis',
    level: 'Dasar',
    teacherId: 'u-guru2',
    durationHours: 24,
    status: 'draft',
    color: 'navy',
    createdAt: '2026-11-25T09:00:00+07:00',
    updatedAt: '2026-11-25T09:00:00+07:00',
  },
];

const lessons: Lesson[] = [
  {
    id: 'l1',
    courseId: 'c1',
    title: 'Mengenal Antarmuka Microsoft Word',
    description: 'Memahami bagian-bagian jendela Word dan cara menyimpan dokumen dengan benar.',
    content: `## Tujuan Pembelajaran
Setelah mempelajari materi ini, peserta mampu:
- Mengenali bagian-bagian jendela Microsoft Word.
- Menggunakan tab dan grup perintah pada Ribbon.
- Menyimpan dokumen dalam berbagai format.

## Mengenal Jendela Word
Microsoft Word adalah pengolah kata yang menjadi standar administrasi perkantoran. Saat dokumen baru dibuka, Anda akan melihat Quick Access Toolbar di kiri atas, Ribbon berisi tab Home, Insert, Layout, dan lainnya, serta area kerja dokumen di bagian tengah.

## Langkah Praktik
- Buka Microsoft Word, lalu pilih Blank Document.
- Ketik judul surat dan atur rata tengah dengan Ctrl + E.
- Simpan dokumen dengan Ctrl + S, lalu pilih format .docx.
- Untuk menyimpan salinan dengan nama lain, gunakan F12 atau File > Save As.

## Poin Penting
Ribbon bersifat kontekstual. Tab tertentu seperti Table Design hanya muncul saat objek terkait dipilih. Biasakan menyimpan dokumen secara berkala dengan Ctrl + S.`,
    videoUrl: `${VIDEO_BASE}BigBuckBunny.mp4`,
    durationMinutes: 45,
    order: 1,
    attachment: att('Modul-01-Mengenal-Antarmuka-Word.pdf', 860, '2026-07-10T09:00:00+07:00'),
    createdAt: '2026-07-10T09:00:00+07:00',
    updatedAt: '2026-07-10T09:00:00+07:00',
  },
  {
    id: 'l2',
    courseId: 'c1',
    title: 'Format Dokumen dan Surat Resmi',
    description: 'Menerapkan format surat resmi, margin, penomoran, dan tabel sederhana.',
    content: `## Tujuan Pembelajaran
- Menyusun surat resmi sesuai kaidah administrasi perkantoran.
- Mengatur margin, spasi, dan penomoran halaman.
- Membuat tabel data sederhana di Word.

## Struktur Surat Resmi
Surat resmi terdiri atas kepala surat, nomor surat, tanggal, alamat tujuan, salam pembuka, isi surat, salam penutup, serta nama dan jabatan penandatangan. Gunakan font yang mudah dibaca seperti Arial atau Times New Roman ukuran 11–12 pt.

## Langkah Praktik
- Atur margin melalui Layout > Margins > Custom Margins (kiri 3 cm, kanan 2,5 cm).
- Gunakan Ctrl + Enter untuk membuat halaman baru tanpa menekan Enter berulang kali.
- Buat tabel data dengan Insert > Table, lalu atur lebar kolom.
- Simpan sebagai PDF melalui File > Save As bila surat siap dikirim.

## Poin Penting
Konsistensi format membuat dokumen terlihat profesional. Periksa ejaan dengan F7 sebelum dokumen dicetak atau dikirim.`,
    videoUrl: `${VIDEO_BASE}ElephantsDream.mp4`,
    durationMinutes: 50,
    order: 2,
    attachment: att('Template-Surat-Resmi-Binar.docx', 420, '2026-07-10T09:00:00+07:00'),
    createdAt: '2026-07-10T09:00:00+07:00',
    updatedAt: '2026-07-10T09:00:00+07:00',
  },
  {
    id: 'l3',
    courseId: 'c1',
    title: 'Dasar Microsoft Excel: Rumus & Fungsi',
    description: 'Menggunakan rumus dasar, referensi sel, dan fungsi populer di Excel.',
    content: `## Tujuan Pembelajaran
- Memahami perbedaan sel, baris, dan kolom.
- Menulis rumus aritmetika dan fungsi dasar.
- Menggunakan referensi sel relatif dan absolut.

## Mengenal Rumus Excel
Setiap rumus di Excel selalu diawali tanda sama dengan (=). Contoh sederhana: =A2+B2 akan menjumlahkan isi sel A2 dan B2. Fungsi hadir untuk mempercepat pekerjaan, misalnya =SUM(C2:C10) untuk menjumlahkan rentang dan =AVERAGE(C2:C10) untuk menghitung rata-rata.

## Langkah Praktik
- Buat tabel belanja dengan kolom Barang, Jumlah, Harga, dan Total.
- Isi rumus =B2*C2 pada kolom Total, lalu salin ke bawah dengan fill handle.
- Gunakan =SUM(D2:D10) untuk menghitung grand total.
- Tekan F4 untuk mengubah referensi menjadi absolut, contoh $C$1.

## Poin Penting
Pesan error seperti #DIV/0! atau #VALUE! biasanya muncul karena data kosong atau tipe data tidak sesuai. Periksa kembali rumus dan sumber datanya.`,
    videoUrl: `${VIDEO_BASE}ForBiggerBlazes.mp4`,
    durationMinutes: 60,
    order: 3,
    attachment: att('Latihan-Rumus-Excel-Dasar.xlsx', 310, '2026-07-10T09:00:00+07:00'),
    createdAt: '2026-07-10T09:00:00+07:00',
    updatedAt: '2026-07-10T09:00:00+07:00',
  },
  {
    id: 'l4',
    courseId: 'c1',
    title: 'Mengolah Data dan Membuat Grafik di Excel',
    description: 'Mengurutkan data, menggunakan filter, dan menyajikan data dalam grafik.',
    content: `## Tujuan Pembelajaran
- Mengurutkan dan memfilter data dengan benar.
- Menggunakan fitur Freeze Panes agar tabel mudah dibaca.
- Membuat grafik kolom dan grafik garis dari data penjualan.

## Menyiapkan Data yang Rapi
Data yang baik memiliki satu baris judul kolom dan tidak mengandung baris kosong di tengah tabel. Hindari sel bergabung (merge) di dalam area data karena dapat mengganggu proses sortir dan filter.

## Langkah Praktik
- Pilih salah satu sel di tabel, lalu buka Data > Filter.
- Gunakan Sort A–Z untuk mengurutkan berdasarkan nama atau nilai.
- Pilih rentang data, lalu buka Insert > Recommended Charts.
- Pilih Clustered Column untuk membandingkan kategori atau Line untuk melihat tren.

## Poin Penting
Grafik yang baik memiliki judul, label sumbu, dan satuan yang jelas. Gunakan warna yang konsisten agar pesan data mudah dipahami.`,
    videoUrl: `${VIDEO_BASE}ForBiggerEscapes.mp4`,
    durationMinutes: 55,
    order: 4,
    attachment: null,
    createdAt: '2026-07-10T09:00:00+07:00',
    updatedAt: '2026-07-10T09:00:00+07:00',
  },
  {
    id: 'l5',
    courseId: 'c1',
    title: 'Presentasi Profesional dengan PowerPoint',
    description: 'Merancang slide yang komunikatif dan melakukan presentasi dengan percaya diri.',
    content: `## Tujuan Pembelajaran
- Membuat slide dengan struktur pembuka, isi, dan penutup.
- Menerapkan prinsip desain sederhana: sedikit teks, kontras cukup.
- Menggunakan Slide Master agar tampilan konsisten.

## Prinsip Slide yang Baik
Satu slide sebaiknya menyampaikan satu gagasan utama. Gunakan maksimal enam baris teks dengan enam kata per baris. Pilih kombinasi warna dengan kontras tinggi dan gunakan gambar yang relevan untuk memperkuat pesan.

## Langkah Praktik
- Buka PowerPoint dan pilih tema yang bersih.
- Atur tampilan melalui View > Slide Master untuk mengubah font dan warna sekaligus.
- Tambahkan grafik atau SmartArt untuk menyajikan data dan alur.
- Simulasikan presentasi dengan Slide Show (F5), lalu simpan sebagai .pptx atau .pdf.

## Poin Penting
Presentasi yang baik adalah percakapan, bukan pembacaan slide. Latih alur cerita dan siapkan jawaban untuk pertanyaan yang mungkin muncul.`,
    videoUrl: `${VIDEO_BASE}ForBiggerFun.mp4`,
    durationMinutes: 45,
    order: 5,
    attachment: att('Panduan-Slide-Presentasi.pdf', 740, '2026-07-10T09:00:00+07:00'),
    createdAt: '2026-07-10T09:00:00+07:00',
    updatedAt: '2026-07-10T09:00:00+07:00',
  },
  {
    id: 'l6',
    courseId: 'c2',
    title: 'Prinsip Dasar Desain Visual',
    description: 'Mengenal keseimbangan, kontras, hierarki, dan konsistensi dalam desain.',
    content: `## Tujuan Pembelajaran
- Menjelaskan prinsip keseimbangan, kontras, hierarki, dan repetisi.
- Memilih warna dan tipografi yang sesuai dengan pesan.
- Mengevaluasi desain sederhana berdasarkan prinsip tersebut.

## Empat Prinsip Utama
Keseimbangan (balance) mengatur bobot visual di kanvas. Kontras membantu elemen penting menonjol. Hierarki memandu mata pembaca dari informasi terpenting ke pendukung. Repetisi menjaga konsistensi warna, bentuk, dan gaya huruf.

## Langkah Praktik
- Tentukan tujuan komunikasi sebelum memilih elemen visual.
- Pilih palet 2–3 warna utama dan satu warna aksen.
- Batasi jenis font menjadi dua: satu untuk judul, satu untuk isi.
- Beri ruang kosong (white space) agar desain tidak terasa penuh.

## Poin Penting
Desain yang baik bukan yang paling banyak elemennya, melainkan yang paling mudah dipahami. Selalu uji desain dari sudut pandang audiens.`,
    videoUrl: `${VIDEO_BASE}ForBiggerJoyrides.mp4`,
    durationMinutes: 40,
    order: 1,
    attachment: att('Lembar-Prinsip-Desain-Visual.pdf', 650, '2026-07-18T09:00:00+07:00'),
    createdAt: '2026-07-18T09:00:00+07:00',
    updatedAt: '2026-07-18T09:00:00+07:00',
  },
  {
    id: 'l7',
    courseId: 'c2',
    title: 'Mengenal Tools Adobe Photoshop',
    description: 'Menjelajahi antarmuka Photoshop, layer, seleksi, dan penyimpanan proyek.',
    content: `## Tujuan Pembelajaran
- Mengenali area kerja dan panel utama Photoshop.
- Menggunakan layer untuk menyusun elemen desain.
- Menyimpan proyek dalam format PSD dan gambar akhir.

## Area Kerja Photoshop
Photoshop bekerja dengan konsep raster, yaitu gambar berbasis piksel. Panel Layers menampilkan urutan tumpukan objek; objek paling atas akan menutupi objek di bawahnya. Toolbar di sisi kiri menyediakan Move, Marquee, Lasso, Brush, Type, dan lainnya.

## Langkah Praktik
- Buat dokumen baru dengan ukuran 1080 x 1080 piksel, resolusi 72 ppi, mode RGB.
- Ubah nama layer dengan klik dua kali agar mudah dikelola.
- Gunakan Ctrl + J untuk menduplikasi layer sebelum mengedit.
- Simpan file kerja sebagai .psd dan hasil akhir sebagai .png atau .jpg.

## Poin Penting
Biasakan bekerja non-destruktif: gunakan layer terpisah dan layer mask daripada menghapus piksel secara permanen.`,
    videoUrl: `${VIDEO_BASE}ForBiggerMeltdowns.mp4`,
    durationMinutes: 50,
    order: 2,
    attachment: null,
    createdAt: '2026-07-18T09:00:00+07:00',
    updatedAt: '2026-07-18T09:00:00+07:00',
  },
  {
    id: 'l8',
    courseId: 'c2',
    title: 'Membuat Poster dengan Layer & Masking',
    description: 'Menyusun poster promosi dengan layer, masking, dan penyesuaian warna.',
    content: `## Tujuan Pembelajaran
- Menyusun komposisi poster dengan hierarki yang jelas.
- Menggunakan layer mask untuk memadukan gambar.
- Melakukan penyesuaian warna dasar dengan adjustment layer.

## Alur Membuat Poster
Mulai dari sketsa kasar di kertas atau kanvas digital. Tentukan fokus utama, biasanya judul dan gambar. Setelah itu susun latar, gambar utama, lapisan warna, teks, dan elemen pendukung seperti logo atau informasi kontak.

## Langkah Praktik
- Buat layer Background dan tambahkan gradasi warna.
- Tempatkan gambar utama, lalu tambahkan Layer Mask dan sembunyikan bagian tepi dengan Brush hitam.
- Tambahkan Adjustment Layer seperti Brightness/Contrast agar warna menyatu.
- Gunakan Type Tool untuk judul, lalu atur ukuran dan jarak antarhuruf.

## Poin Penting
Tekan Ctrl + T untuk mengubah ukuran dan posisi elemen secara proporsional. Periksa keterbacaan teks dari jarak pandang calon pembaca.`,
    videoUrl: `${VIDEO_BASE}Sintel.mp4`,
    durationMinutes: 55,
    order: 3,
    attachment: att('Aset-Latihan-Poster.zip', 4200, '2026-07-18T09:00:00+07:00'),
    createdAt: '2026-07-18T09:00:00+07:00',
    updatedAt: '2026-07-18T09:00:00+07:00',
  },
  {
    id: 'l9',
    courseId: 'c2',
    title: 'Vektor dan Tipografi di CorelDRAW',
    description: 'Membuat logo dan ilustrasi vektor serta mengatur tipografi dengan rapi.',
    content: `## Tujuan Pembelajaran
- Membedakan grafis vektor dan raster.
- Membuat bentuk dasar dan menggabungkannya dengan Shape Tool.
- Mengatur tipografi dan konversi teks menjadi kurva.

## Mengenal Grafis Vektor
Grafis vektor tersusun dari titik dan garis matematis sehingga tetap tajam saat diperbesar. CorelDRAW banyak digunakan untuk logo, kemasan, dan ilustrasi. Objek vektor dapat diedit simpulnya dengan Shape Tool (F10).

## Langkah Praktik
- Buat dokumen baru, lalu gambar bentuk dasar dengan Ellipse atau Rectangle Tool.
- Gabungkan beberapa bentuk menggunakan Weld atau Trim pada panel Shaping.
- Tambahkan teks dengan Text Tool, atur jenis dan ukuran huruf.
- Sebelum dikirim ke percetakan, konversi teks menjadi kurva dengan Ctrl + Q.

## Poin Penting
Simpan file master dalam format .cdr. Untuk kebutuhan pertukaran file, gunakan format .svg atau .pdf agar tampilan tetap terjaga.`,
    videoUrl: `${VIDEO_BASE}SubaruOutbackOnStreetAndDirt.mp4`,
    durationMinutes: 50,
    order: 4,
    attachment: null,
    createdAt: '2026-07-18T09:00:00+07:00',
    updatedAt: '2026-07-18T09:00:00+07:00',
  },
  {
    id: 'l10',
    courseId: 'c2',
    title: 'Desain Konten Media Sosial',
    description: 'Membuat feed dan story yang konsisten untuk identitas visual sebuah brand.',
    content: `## Tujuan Pembelajaran
- Menentukan ukuran kanvas untuk feed, carousel, dan story.
- Menjaga konsistensi identitas visual di setiap unggahan.
- Mengekspor desain dengan kualitas optimal untuk media sosial.

## Ukuran yang Umum Digunakan
Feed persegi menggunakan 1080 x 1080 piksel, portrait 1080 x 1350 piksel, dan story 1080 x 1920 piksel. Simpan template dalam folder terpisah agar mudah digunakan ulang.

## Langkah Praktik
- Tentukan palet warna, font, dan gaya foto brand.
- Buat template feed dengan area aman (safe zone) minimal 80 piksel dari tepi.
- Gunakan teks singkat dengan satu ajakan bertindak (call to action).
- Ekspor dengan File > Export > Export As, pilih JPG kualitas tinggi atau PNG.

## Poin Penting
Konsistensi lebih penting daripada banyaknya variasi. Sebelum mengunggah, periksa kembali ejaan, ukuran teks, dan kontras warna terhadap latar.`,
    videoUrl: `${VIDEO_BASE}TearsOfSteel.mp4`,
    durationMinutes: 45,
    order: 5,
    attachment: att('Template-Feed-Media-Sosial.pdf', 980, '2026-07-18T09:00:00+07:00'),
    createdAt: '2026-07-18T09:00:00+07:00',
    updatedAt: '2026-07-18T09:00:00+07:00',
  },
  {
    id: 'l11',
    courseId: 'c3',
    title: 'Pengenalan HTML dan Struktur Dokumen',
    description: 'Memahami peran HTML dan kerangka dasar halaman web.',
    content: `## Tujuan Pembelajaran
- Menjelaskan fungsi HTML dalam pembuatan halaman web.
- Menulis kerangka dasar dokumen HTML dengan benar.
- Menggunakan tag heading, paragraf, dan list.

## Apa Itu HTML?
HTML (HyperText Markup Language) adalah bahasa markup yang menyusun struktur dan makna konten halaman web. HTML bukan bahasa pemrograman karena tidak memiliki logika; ia memberi tahu browser elemen apa yang sedang ditampilkan.

## Kerangka Dasar
Setiap dokumen HTML memiliki deklarasi DOCTYPE, elemen html, head untuk metadata, dan body untuk konten yang tampil di browser. Judul halaman ditulis di dalam elemen title pada bagian head.

## Langkah Praktik
- Buat file bernama index.html.
- Tulis kerangka dasar, lalu tambahkan h1 untuk judul utama.
- Tambahkan dua paragraf dengan tag p dan daftar dengan tag ul serta li.
- Buka file di browser untuk melihat hasilnya.

## Poin Penting
Gunakan tag sesuai maknanya. Judul utama cukup satu h1 per halaman, sedangkan h2 dan h3 digunakan untuk subbagian.`,
    videoUrl: `${VIDEO_BASE}BigBuckBunny.mp4`,
    durationMinutes: 40,
    order: 1,
    attachment: att('Modul-01-Struktur-HTML.pdf', 720, '2026-08-02T09:00:00+07:00'),
    createdAt: '2026-08-02T09:00:00+07:00',
    updatedAt: '2026-08-02T09:00:00+07:00',
  },
  {
    id: 'l12',
    courseId: 'c3',
    title: 'Membuat Konten dengan Tag HTML',
    description: 'Menggunakan tautan, gambar, tabel, dan formulir sederhana.',
    content: `## Tujuan Pembelajaran
- Membuat tautan ke halaman lain dengan tag a.
- Menampilkan gambar dengan tag img dan atribut alt.
- Menyusun tabel dan formulir dasar.

## Tag Penting untuk Konten
Tautan dibuat dengan tag a dan atribut href, misalnya menuju halaman kontak. Gambar menggunakan tag img dengan atribut src, alt, width, dan height. Atribut alt penting untuk aksesibilitas dan tampilan saat gambar gagal dimuat.

## Langkah Praktik
- Tambahkan tautan menuju halaman lain dan tautan dengan target="_blank".
- Sisipkan gambar dari folder yang sama dengan proyek.
- Buat tabel tiga kolom menggunakan table, thead, tbody, tr, th, dan td.
- Buat formulir sederhana dengan form, label, input, dan button.

## Poin Penting
Selalu tutup tag dengan benar dan jaga struktur bersarang. Gunakan validator HTML untuk memeriksa kesalahan penulisan.`,
    videoUrl: `${VIDEO_BASE}ElephantsDream.mp4`,
    durationMinutes: 50,
    order: 2,
    attachment: null,
    createdAt: '2026-08-02T09:00:00+07:00',
    updatedAt: '2026-08-02T09:00:00+07:00',
  },
  {
    id: 'l13',
    courseId: 'c3',
    title: 'Dasar CSS: Warna, Font, dan Box Model',
    description: 'Mengatur tampilan halaman dengan selector, properti warna, dan box model.',
    content: `## Tujuan Pembelajaran
- Menghubungkan file CSS eksternal ke dokumen HTML.
- Menggunakan selector elemen, kelas, dan id.
- Memahami konsep box model: content, padding, border, dan margin.

## Menghubungkan CSS
Cara paling rapi adalah membuat file terpisah bernama style.css dan menghubungkannya di dalam head dengan tag link yang memiliki rel="stylesheet" dan href="style.css". Dengan begitu satu file CSS dapat mengatur banyak halaman.

## Box Model
Setiap elemen HTML dianggap sebagai kotak. Konten berada di tengah, dibungkus padding, lalu border, dan di luar border terdapat margin. Secara default, width dan height hanya menghitung konten; gunakan box-sizing: border-box agar pengukuran lebih mudah.

## Langkah Praktik
- Buat file style.css dan tautkan ke index.html.
- Atur warna latar body dan font-family utama.
- Beri kelas pada paragraf pembuka, lalu atur warna dan ukuran hurufnya.
- Tambahkan padding dan border pada sebuah kotak, lalu bandingkan dengan margin.

## Poin Penting
Gunakan satuan rem untuk ukuran huruf agar mudah menyesuaikan skala tampilan. Hindari terlalu banyak selector id untuk styling; utamakan kelas.`,
    videoUrl: `${VIDEO_BASE}ForBiggerBlazes.mp4`,
    durationMinutes: 55,
    order: 3,
    attachment: att('Lembar-Cheatsheet-CSS.pdf', 540, '2026-08-02T09:00:00+07:00'),
    createdAt: '2026-08-02T09:00:00+07:00',
    updatedAt: '2026-08-02T09:00:00+07:00',
  },
  {
    id: 'l14',
    courseId: 'c3',
    title: 'Layout Responsif dengan Flexbox',
    description: 'Menggunakan Flexbox dan media query untuk layout yang rapi di berbagai layar.',
    content: `## Tujuan Pembelajaran
- Menggunakan display: flex untuk menyusun elemen dalam satu baris atau kolom.
- Mengatur perataan dengan justify-content dan align-items.
- Menerapkan media query untuk tampilan mobile.

## Konsep Flexbox
Flexbox adalah model layout satu dimensi. Dengan mengaktifkan display: flex pada elemen induk, anak-anak elemen menjadi flex item yang dapat diatur jarak dan perataannya. Properti gap memudahkan pemberian jarak antarit em tanpa margin tambahan.

## Langkah Praktik
- Buat navigasi dengan logo di kiri dan menu di kanan menggunakan justify-content: space-between.
- Susun tiga kartu layanan dalam satu baris dengan gap 24 piksel.
- Aktifkan flex-wrap: wrap agar kartu turun ke baris baru saat ruang tidak cukup.
- Tambahkan media query max-width: 768px dan ubah arah flex menjadi kolom.

## Poin Penting
Gunakan persentase atau satuan fleksibel, bukan lebar tetap, agar layout tetap rapi di layar kecil. Uji tampilan dengan mengubah ukuran jendela browser.`,
    videoUrl: `${VIDEO_BASE}ForBiggerEscapes.mp4`,
    durationMinutes: 60,
    order: 4,
    attachment: null,
    createdAt: '2026-08-02T09:00:00+07:00',
    updatedAt: '2026-08-02T09:00:00+07:00',
  },
  {
    id: 'l15',
    courseId: 'c3',
    title: 'Dasar JavaScript: Variabel dan Fungsi',
    description: 'Menulis logika dasar dengan variabel, tipe data, percabangan, dan fungsi.',
    content: `## Tujuan Pembelajaran
- Mendeklarasikan variabel dengan const dan let.
- Menggunakan fungsi untuk membungkus logika yang dapat dipakai ulang.
- Menangani percabangan dengan if dan operator perbandingan.

## Variabel dan Tipe Data
JavaScript memiliki tipe data primitif seperti string, number, boolean, null, dan undefined. Gunakan const untuk nilai yang tidak berubah dan let untuk nilai yang dapat berubah. Hindari var pada kode modern.

## Fungsi
Fungsi adalah blok kode bernama yang dapat dipanggil kapan saja. Fungsi dapat menerima parameter dan mengembalikan nilai dengan kata kunci return. Arrow function memberikan sintaks yang lebih ringkas untuk fungsi sederhana.

## Langkah Praktik
- Tulis fungsi hitungDiskon(harga, persen) yang mengembalikan nilai potongan.
- Gunakan if untuk memeriksa apakah persen berada antara 0 dan 100.
- Tampilkan hasil perhitungan dengan console.log.
- Uji fungsi dengan beberapa contoh data.

## Poin Penting
Beri nama variabel dan fungsi yang jelas. Kode yang mudah dibaca lebih mudah diperbaiki daripada kode yang singkat tetapi membingungkan.`,
    videoUrl: `${VIDEO_BASE}ForBiggerFun.mp4`,
    durationMinutes: 55,
    order: 5,
    attachment: att('Latihan-JavaScript-Dasar.html', 180, '2026-08-02T09:00:00+07:00'),
    createdAt: '2026-08-02T09:00:00+07:00',
    updatedAt: '2026-08-02T09:00:00+07:00',
  },
  {
    id: 'l16',
    courseId: 'c3',
    title: 'Interaksi DOM dan Studi Kasus',
    description: 'Membuat halaman interaktif dengan memanipulasi DOM dan menangani event.',
    content: `## Tujuan Pembelajaran
- Menjelaskan pengertian DOM (Document Object Model).
- Memilih elemen dengan getElementById dan querySelector.
- Menangani event klik serta mengubah konten halaman.

## Mengenal DOM
Saat halaman dimuat, browser mengubah HTML menjadi struktur objek yang disebut DOM. JavaScript dapat membaca dan mengubah struktur tersebut: mengganti teks, menambah kelas CSS, atau membuat elemen baru.

## Studi Kasus: Daftar Tugas
Kita akan membuat daftar tugas sederhana. Pengguna mengetik tugas di input, menekan tombol Tambah, lalu tugas muncul sebagai item baru. Tombol Selesai pada setiap item mengubah gaya item menjadi dicoret.

## Langkah Praktik
- Siapkan input, tombol Tambah, dan elemen ul kosong di HTML.
- Pilih elemen dengan document.getElementById.
- Tambahkan event listener click pada tombol Tambah.
- Buat elemen li baru dengan document.createElement, isi teksnya, lalu tambahkan ke daftar dengan appendChild.

## Poin Penting
Pastikan skrip dimuat setelah elemen HTML tersedia, misalnya dengan meletakkan tag script sebelum penutup body atau menggunakan atribut defer.`,
    videoUrl: `${VIDEO_BASE}ForBiggerJoyrides.mp4`,
    durationMinutes: 60,
    order: 6,
    attachment: att('Studi-Kasus-Daftar-Tugas.zip', 260, '2026-08-02T09:00:00+07:00'),
    createdAt: '2026-08-02T09:00:00+07:00',
    updatedAt: '2026-08-02T09:00:00+07:00',
  },
  {
    id: 'l17',
    courseId: 'c4',
    title: 'Mengenal Akuntansi dan Siklus Pembukuan',
    description: 'Memahami persamaan dasar akuntansi dan tahapan siklus akuntansi.',
    content: `## Tujuan Pembelajaran
- Menjelaskan persamaan dasar akuntansi.
- Mengenali jenis akun: harta, utang, modal, pendapatan, dan beban.
- Memahami urutan siklus akuntansi.

## Persamaan Dasar Akuntansi
Seluruh pencatatan keuangan bertumpu pada persamaan Harta = Utang + Modal. Setiap transaksi selalu memengaruhi minimal dua akun agar persamaan tetap seimbang. Inilah dasar dari sistem pencatatan berpasangan (double entry).

## Siklus Akuntansi
Siklus dimulai dari bukti transaksi, pencatatan ke jurnal umum, pemindahan ke buku besar, penyusunan neraca saldo, jurnal penyesuaian, laporan keuangan, hingga jurnal penutup.

## Poin Penting
Akun pendapatan dan beban memengaruhi modal. Pendapatan menambah modal, sedangkan beban mengurangi modal. Pahami arah saldo normal setiap akun sebelum mencatat transaksi.`,
    videoUrl: `${VIDEO_BASE}ForBiggerMeltdowns.mp4`,
    durationMinutes: 40,
    order: 1,
    attachment: att('Ringkasan-Siklus-Akuntansi.pdf', 480, '2026-08-15T09:00:00+07:00'),
    createdAt: '2026-08-15T09:00:00+07:00',
    updatedAt: '2026-08-15T09:00:00+07:00',
  },
  {
    id: 'l18',
    courseId: 'c4',
    title: 'Menyiapkan Data Perusahaan di MYOB',
    description: 'Membuat file perusahaan baru dan mengatur daftar akun di MYOB.',
    content: `## Tujuan Pembelajaran
- Membuat file perusahaan baru melalui menu Create New Company File.
- Mengatur periode akuntansi dan mata uang.
- Menyesuaikan daftar akun (Chart of Accounts) sesuai kebutuhan.

## Membuat File Perusahaan
Buka MYOB Accounting, pilih Create New Company File, lalu isi identitas perusahaan, periode pembukuan, dan mata uang Rupiah (IDR). Setelah itu MYOB akan membantu menyusun daftar akun standar yang dapat disesuaikan.

## Langkah Praktik
- Siapkan nama perusahaan, alamat, dan tanggal mulai pembukuan.
- Pilih kategori industri yang paling mendekati, misalnya jasa atau dagang.
- Periksa daftar akun: pastikan akun Kas, Bank, Piutang, Utang, Modal, Pendapatan, dan Beban tersedia.
- Simpan file dengan nama yang jelas, misalnya BinarJaya-2026.myo.

## Poin Penting
Struktur daftar akun yang rapi akan memudahkan pelaporan. Jangan menghapus akun standar yang mungkin masih dipakai otomatis oleh MYOB.`,
    videoUrl: `${VIDEO_BASE}Sintel.mp4`,
    durationMinutes: 45,
    order: 2,
    attachment: att('Daftar-Akun-Contoh-MYOB.pdf', 390, '2026-08-15T09:00:00+07:00'),
    createdAt: '2026-08-15T09:00:00+07:00',
    updatedAt: '2026-08-15T09:00:00+07:00',
  },
  {
    id: 'l19',
    courseId: 'c4',
    title: 'Mencatat Transaksi ke Jurnal Umum',
    description: 'Mencatat transaksi penjualan, pembelian, pembayaran, dan penyesuaian.',
    content: `## Tujuan Pembelajaran
- Mengidentifikasi akun yang didebit dan dikredit dari setiap transaksi.
- Mencatat transaksi melalui modul Banking, Sales, dan Purchases di MYOB.
- Memeriksa keseimbangan jurnal.

## Aturan Debit dan Kredit
Harta dan beban bertambah di debit, berkurang di kredit. Utang, modal, dan pendapatan bertambah di kredit, berkurang di debit. Setiap transaksi harus memiliki total debit yang sama dengan total kredit.

## Contoh Transaksi
Perusahaan menerima pembayaran jasa sebesar Rp2.500.000 tunai. Pencatatan: Kas (debit) Rp2.500.000 dan Pendapatan Jasa (kredit) Rp2.500.000. Di MYOB, transaksi ini dapat dicatat lewat modul Banking > Receive Money.

## Langkah Praktik
- Catat lima transaksi contoh dari modul praktik.
- Periksa laporan Journal setelah semua transaksi dimasukkan.
- Pastikan tidak ada selisih antara total debit dan kredit.

## Poin Penting
Teliti memilih akun dan tanggal transaksi. Kesalahan dapat diperbaiki dengan jurnal penyesuaian atau koreksi, bukan dengan menghapus jejak audit.`,
    videoUrl: `${VIDEO_BASE}SubaruOutbackOnStreetAndDirt.mp4`,
    durationMinutes: 50,
    order: 3,
    attachment: att('Soal-Praktik-Transaksi-MYOB.pdf', 610, '2026-08-15T09:00:00+07:00'),
    createdAt: '2026-08-15T09:00:00+07:00',
    updatedAt: '2026-08-15T09:00:00+07:00',
  },
  {
    id: 'l20',
    courseId: 'c4',
    title: 'Laporan Keuangan dan Analisis Sederhana',
    description: 'Menghasilkan laporan laba rugi, neraca, dan arus kas dari MYOB.',
    content: `## Tujuan Pembelajaran
- Menghasilkan laporan laba rugi dan neraca melalui menu Reports.
- Membaca angka penting dalam laporan keuangan.
- Menyusun analisis sederhana untuk pengambilan keputusan.

## Jenis Laporan Utama
Laporan Laba Rugi menunjukkan pendapatan dan beban selama satu periode. Neraca menampilkan posisi harta, utang, dan modal pada tanggal tertentu. Laporan Arus Kas memperlihatkan pergerakan kas dari aktivitas operasi, investasi, dan pendanaan.

## Langkah Praktik
- Buka Reports > Accounts dan pilih Profit & Loss.
- Atur periode laporan, lalu tampilkan dan periksa total pendapatan serta beban.
- Buka Balance Sheet dan pastikan total harta sama dengan total utang dan modal.
- Bandingkan laba bersih antarbulan untuk melihat kecenderungan.

## Poin Penting
Laporan yang akurat bergantung pada pencatatan yang tertib. Lakukan rekonsiliasi bank dan periksa saldo akun secara berkala.`,
    videoUrl: `${VIDEO_BASE}TearsOfSteel.mp4`,
    durationMinutes: 45,
    order: 4,
    attachment: att('Contoh-Laporan-Keuangan.pdf', 520, '2026-08-15T09:00:00+07:00'),
    createdAt: '2026-08-15T09:00:00+07:00',
    updatedAt: '2026-08-15T09:00:00+07:00',
  },
  {
    id: 'l21',
    courseId: 'c5',
    title: 'Konsep Dasar Jaringan Komputer',
    description: 'Mengenal jenis jaringan, topologi, dan perangkat jaringan utama.',
    content: `## Tujuan Pembelajaran
- Membedakan LAN, MAN, dan WAN.
- Menjelaskan fungsi router, switch, access point, dan modem.
- Mengenali topologi jaringan yang umum digunakan.

## Jenis dan Perangkat Jaringan
LAN menghubungkan perangkat dalam area terbatas seperti laboratorium komputer. Switch menghubungkan perangkat dalam satu jaringan lokal, router menghubungkan jaringan yang berbeda, dan access point menyediakan koneksi nirkabel.

## Langkah Praktik
- Gambarkan topologi star untuk laboratorium dengan delapan komputer.
- Tentukan perangkat yang dibutuhkan: switch, router, dan kabel.
- Buat tabel perbandingan fungsi switch dan router.
- Diskusikan kelebihan dan kekurangan topologi star dibanding bus.

## Poin Penting
Pemahaman konsep memudahkan troubleshooting. Sebelum memperbaiki jaringan, pastikan Anda mengetahui alur koneksi dari komputer pengguna hingga ke internet.`,
    videoUrl: `${VIDEO_BASE}BigBuckBunny.mp4`,
    durationMinutes: 40,
    order: 1,
    attachment: att('Modul-Konsep-Dasar-Jaringan.pdf', 830, '2026-09-01T09:00:00+07:00'),
    createdAt: '2026-09-01T09:00:00+07:00',
    updatedAt: '2026-09-01T09:00:00+07:00',
  },
  {
    id: 'l22',
    courseId: 'c5',
    title: 'Konfigurasi IP Address dan Subnetting Dasar',
    description: 'Mengatur alamat IP statis dan dinamis serta memahami subnet mask.',
    content: `## Tujuan Pembelajaran
- Membedakan IP publik dan IP privat.
- Mengonfigurasi alamat IP statis pada komputer.
- Menghitung jumlah host pada subnet sederhana.

## Alamat IP Privat
Rentang IP privat yang umum digunakan adalah 192.168.x.x, 172.16.x.x–172.31.x.x, dan 10.x.x.x. Alamat ini tidak dirutekan langsung di internet sehingga aman untuk jaringan lokal.

## Langkah Praktik
- Buka Network Connections, pilih adapter, lalu IPv4 Properties.
- Isi IP 192.168.10.21, subnet mask 255.255.255.0, dan gateway 192.168.10.1.
- Uji koneksi dengan ping ke gateway.
- Bandingkan hasilnya dengan mode DHCP otomatis.

## Poin Penting
Dua perangkat dalam satu subnet tidak boleh memiliki alamat IP yang sama. Subnet mask /24 (255.255.255.0) menyediakan 254 alamat host yang dapat digunakan.`,
    videoUrl: `${VIDEO_BASE}ElephantsDream.mp4`,
    durationMinutes: 50,
    order: 2,
    attachment: null,
    createdAt: '2026-09-01T09:00:00+07:00',
    updatedAt: '2026-09-01T09:00:00+07:00',
  },
  {
    id: 'l23',
    courseId: 'c5',
    title: 'Pengkabelan dan Perangkat Jaringan',
    description: 'Mengenal kabel UTP, konektor RJ45, dan urutan pemasangan kabel straight.',
    content: `## Tujuan Pembelajaran
- Mengenali jenis kabel jaringan dan fungsinya.
- Menyusun urutan warna kabel straight dan crossover.
- Menguji kabel menggunakan LAN tester.

## Kabel UTP dan RJ45
Kabel UTP kategori 5e atau 6 banyak digunakan untuk jaringan lokal. Kabel straight digunakan untuk menghubungkan perangkat berbeda (komputer ke switch), sedangkan kabel crossover untuk perangkat sejenis (komputer ke komputer) pada jaringan lama.

## Urutan Kabel Straight
Putih Oranye, Oranye, Putih Hijau, Biru, Putih Biru, Hijau, Putih Cokelat, Cokelat. Kedua ujung kabel menggunakan urutan yang sama.

## Langkah Praktik
- Kupas ujung kabel sekitar 2 cm, lalu luruskan dan urutkan kabel.
- Potong rata dan masukkan ke konektor RJ45 hingga semua pin terlihat.
- Crimping dengan tang crimping hingga terkunci.
- Uji kedua ujung kabel dengan LAN tester.

## Poin Penting
Periksa kembali urutan warna sebelum melakukan crimping. Kabel yang tidak terpasang sempurna menyebabkan koneksi tidak stabil.`,
    videoUrl: `${VIDEO_BASE}ForBiggerBlazes.mp4`,
    durationMinutes: 45,
    order: 3,
    attachment: att('Diagram-Urutan-Kabel-UTP.pdf', 350, '2026-09-01T09:00:00+07:00'),
    createdAt: '2026-09-01T09:00:00+07:00',
    updatedAt: '2026-09-01T09:00:00+07:00',
  },
  {
    id: 'l24',
    courseId: 'c5',
    title: 'Troubleshooting Jaringan Secara Sistematis',
    description: 'Menggunakan perintah dasar dan langkah diagnostik untuk mengatasi gangguan jaringan.',
    content: `## Tujuan Pembelajaran
- Menggunakan perintah ipconfig, ping, dan tracert.
- Melakukan diagnostik dari lapisan fisik ke lapisan aplikasi.
- Mendokumentasikan temuan gangguan.

## Langkah Diagnostik Dasar
Mulailah dari hal yang paling dekat: periksa kabel, lampu indikator, dan status adapter. Setelah itu periksa alamat IP dengan ipconfig, uji gateway dengan ping, lalu uji alamat internet seperti 8.8.8.8. Gunakan tracert untuk melihat titik putus koneksi.

## Studi Kasus
Seorang pengguna tidak dapat membuka internet, tetapi komputer lain di ruangan yang sama dapat terhubung. Kemungkinan penyebab: kabel pengguna longgar, IP konflik, atau pengaturan DNS salah. Periksa adapter, lakukan ipconfig /release dan /renew, lalu uji kembali.

## Poin Penting
Catat setiap langkah dan hasilnya. Dokumentasi membantu menemukan pola masalah dan mempercepat perbaikan berikutnya.`,
    videoUrl: `${VIDEO_BASE}ForBiggerEscapes.mp4`,
    durationMinutes: 50,
    order: 4,
    attachment: att('Checklist-Troubleshooting-Jaringan.pdf', 410, '2026-11-28T10:00:00+07:00'),
    createdAt: '2026-09-01T09:00:00+07:00',
    updatedAt: '2026-11-28T10:00:00+07:00',
  },
  {
    id: 'l25',
    courseId: 'c6',
    title: 'Alur Kerja Editing Video',
    description: 'Memahami tahapan produksi video dan manajemen file proyek di Premiere Pro.',
    content: `## Tujuan Pembelajaran
- Menjelaskan tahapan pra-produksi, produksi, dan pasca-produksi.
- Menyiapkan struktur folder proyek yang rapi.
- Membuat proyek baru dan mengimpor footage.

## Tiga Tahap Produksi
Pra-produksi mencakup perencanaan, naskah, dan storyboard. Produksi adalah proses pengambilan gambar. Pasca-produksi meliputi editing, color grading, mixing audio, dan ekspor. Editor yang baik memahami ketiganya agar hasil akhir sesuai tujuan.

## Langkah Praktik
- Buat folder Proyek, Footage, Audio, dan Export.
- Buka Premiere Pro, pilih New Project, lalu tentukan lokasi penyimpanan.
- Impor footage dengan Ctrl + I dan atur bin berdasarkan jenis file.
- Buat sequence baru dengan pengaturan yang sesuai video sumber.

## Poin Penting
Jangan memindahkan file footage setelah proyek dibuat karena Premiere Pro akan kehilangan tautan media. Gunakan fitur Project Manager untuk mengarsipkan proyek.`,
    videoUrl: `${VIDEO_BASE}ForBiggerFun.mp4`,
    durationMinutes: 35,
    order: 1,
    attachment: att('Panduan-Struktur-Folder-Proyek.pdf', 300, '2026-09-20T09:00:00+07:00'),
    createdAt: '2026-09-20T09:00:00+07:00',
    updatedAt: '2026-09-20T09:00:00+07:00',
  },
  {
    id: 'l26',
    courseId: 'c6',
    title: 'Memotong dan Menyusun Timeline',
    description: 'Melakukan trimming, ripple delete, dan menyusun alur cerita di timeline.',
    content: `## Tujuan Pembelajaran
- Menggunakan Razor Tool dan ripple delete secara efektif.
- Menyusun klip berdasarkan naskah atau storyboard.
- Menambahkan transisi sederhana tanpa berlebihan.

## Bekerja di Timeline
Timeline adalah tempat klip video, audio, dan grafis disusun. Gunakan shortcut C untuk Razor Tool, V untuk Selection Tool, dan W untuk ripple trim. Ripple delete (Shift + Delete) menghapus klip dan menutup celah secara otomatis.

## Langkah Praktik
- Susun klip utama sesuai urutan cerita.
- Potong bagian yang tidak perlu, lalu rapikan celah dengan ripple delete.
- Tambahkan transisi Cross Dissolve hanya pada pergantian adegan.
- Gunakan marker (M) untuk menandai bagian yang perlu ditinjau.

## Poin Penting
Potongan yang rapi terasa alami bagi penonton. Hindari transisi berlebihan karena dapat mengalihkan perhatian dari isi video.`,
    videoUrl: `${VIDEO_BASE}ForBiggerJoyrides.mp4`,
    durationMinutes: 45,
    order: 2,
    attachment: null,
    createdAt: '2026-09-20T09:00:00+07:00',
    updatedAt: '2026-09-20T09:00:00+07:00',
  },
  {
    id: 'l27',
    courseId: 'c6',
    title: 'Color Grading dan Audio Mixing',
    description: 'Memperbaiki warna dengan Lumetri Color dan menyeimbangkan level audio.',
    content: `## Tujuan Pembelajaran
- Melakukan koreksi warna dasar dengan Lumetri Color.
- Mengatur level audio agar suara jelas dan seimbang.
- Menggunakan keyframe untuk transisi audio yang halus.

## Color Grading
Color grading dimulai dari koreksi netral: atur exposure, white balance, dan kontras. Setelah itu baru berikan gaya warna sesuai suasana video. Panel Lumetri Color menyediakan Basic Correction, Creative, Curves, dan Color Wheels.

## Audio Mixing
Pastikan suara utama (dialog) berada di depan. Musik latar diturunkan saat ada dialog, biasanya 12–18 dB di bawah suara utama. Perhatikan indikator audio pada Audio Track Mixer; hindari puncak di atas 0 dB agar tidak terjadi distorsi.

## Langkah Praktik
- Terapkan Lumetri Color pada adjustment layer agar berlaku untuk semua klip.
- Gunakan Essential Sound untuk menandai klip sebagai Dialogue atau Music.
- Tambahkan keyframe volume untuk fade in dan fade out.
- Dengarkan hasil mixing dengan headphone sebelum ekspor.

## Poin Penting
Warna dan suara yang konsisten membuat video terasa profesional. Bandingkan hasil di beberapa perangkat sebelum dipublikasikan.`,
    videoUrl: `${VIDEO_BASE}Sintel.mp4`,
    durationMinutes: 50,
    order: 3,
    attachment: att('Panduan-Lumetri-Color-dan-Audio.pdf', 680, '2026-12-04T15:00:00+07:00'),
    createdAt: '2026-09-20T09:00:00+07:00',
    updatedAt: '2026-12-04T15:00:00+07:00',
  },
  {
    id: 'l28',
    courseId: 'c6',
    title: 'Ekspor Video untuk Media Sosial',
    description: 'Mengatur format, resolusi, dan bitrate ekspor sesuai platform tujuan.',
    content: `## Tujuan Pembelajaran
- Memilih format H.264 untuk ekspor universal.
- Mengatur resolusi dan bitrate sesuai platform.
- Memeriksa hasil ekspor sebelum diunggah.

## Pengaturan Ekspor
Untuk media sosial, gunakan format H.264 dengan container MP4. Video vertikal 1080 x 1920 piksel cocok untuk Reels, TikTok, dan Shorts. Bitrate 8–12 Mbps memberikan kualitas baik dengan ukuran file yang wajar.

## Langkah Praktik
- Tekan Ctrl + M untuk membuka jendela Export.
- Pilih Format H.264, lalu preset High Quality 1080p HD.
- Sesuaikan bitrate target bila diperlukan, lalu tentukan nama dan lokasi file.
- Klik Export dan periksa hasilnya dengan pemutar media.

## Poin Penting
Selalu tonton hasil ekspor dari awal hingga akhir. Periksa sinkronisasi audio, teks yang terpotong, dan bagian yang mungkin hitam sesaat.`,
    videoUrl: `${VIDEO_BASE}TearsOfSteel.mp4`,
    durationMinutes: 35,
    order: 4,
    attachment: null,
    createdAt: '2026-09-20T09:00:00+07:00',
    updatedAt: '2026-09-20T09:00:00+07:00',
  },
];

const quizzes: Quiz[] = [
  {
    id: 'q1',
    courseId: 'c1',
    title: 'Evaluasi Akhir Komputer Administrasi Perkantoran',
    description: 'Uji pemahaman tentang Microsoft Word, Excel, dan PowerPoint.',
    durationMinutes: 15,
    passingScore: 75,
    createdAt: '2026-07-12T09:00:00+07:00',
    updatedAt: '2026-07-12T09:00:00+07:00',
    questions: [
      {
        id: 'q1-1',
        text: 'Perintah untuk menyimpan dokumen Microsoft Word dengan nama baru adalah...',
        options: ['Ctrl + S', 'F12 (Save As)', 'Ctrl + P', 'Ctrl + N'],
        correctIndex: 1,
        explanation: 'F12 membuka dialog Save As sehingga dokumen dapat disimpan dengan nama atau lokasi baru.',
      },
      {
        id: 'q1-2',
        text: 'Fungsi SUM di Microsoft Excel digunakan untuk...',
        options: ['Mencari nilai terbesar', 'Menjumlahkan sekumpulan angka', 'Menghitung rata-rata', 'Mengurutkan data'],
        correctIndex: 1,
        explanation: 'SUM menjumlahkan semua angka dalam rentang sel yang dipilih, misalnya =SUM(B2:B10).',
      },
      {
        id: 'q1-3',
        text: 'Format file presentasi bawaan Microsoft PowerPoint adalah...',
        options: ['.docx', '.xlsx', '.pptx', '.pdf'],
        correctIndex: 2,
        explanation: 'PowerPoint menyimpan presentasi dalam format .pptx. Format .pdf hanya hasil ekspor.',
      },
      {
        id: 'q1-4',
        text: 'Bagian Word yang berisi kumpulan perintah seperti Font, Paragraph, dan Styles disebut...',
        options: ['Quick Access Toolbar', 'Ribbon', 'Status Bar', 'Ruler'],
        correctIndex: 1,
        explanation: 'Ribbon berisi tab dan grup perintah utama. Quick Access Toolbar berisi tombol cepat seperti Save dan Undo.',
      },
    ],
  },
  {
    id: 'q2',
    courseId: 'c2',
    title: 'Evaluasi Akhir Desain Grafis',
    description: 'Uji pemahaman prinsip desain, Photoshop, dan CorelDRAW.',
    durationMinutes: 15,
    passingScore: 70,
    createdAt: '2026-07-20T09:00:00+07:00',
    updatedAt: '2026-07-20T09:00:00+07:00',
    questions: [
      {
        id: 'q2-1',
        text: 'Prinsip desain yang berkaitan dengan keseimbangan bobot visual disebut...',
        options: ['Kontras', 'Keseimbangan (balance)', 'Repetisi', 'Hierarki'],
        correctIndex: 1,
        explanation: 'Keseimbangan mengatur distribusi bobot visual agar desain terasa stabil, baik simetris maupun asimetris.',
      },
      {
        id: 'q2-2',
        text: 'Format gambar yang mendukung transparansi dan paling umum untuk logo adalah...',
        options: ['JPG', 'PNG', 'BMP', 'TIFF'],
        correctIndex: 1,
        explanation: 'PNG mendukung latar transparan sehingga cocok untuk logo dan elemen grafis di atas latar berbeda.',
      },
      {
        id: 'q2-3',
        text: 'Di Adobe Photoshop, panel yang digunakan untuk mengatur urutan lapisan adalah...',
        options: ['Layers', 'Swatches', 'Brushes', 'Actions'],
        correctIndex: 0,
        explanation: 'Panel Layers menampilkan tumpukan lapisan dan mengatur objek mana yang tampil di depan.',
      },
      {
        id: 'q2-4',
        text: 'Perangkat lunak yang berbasis vektor untuk membuat ilustrasi dan logo adalah...',
        options: ['Adobe Photoshop', 'CorelDRAW', 'Adobe Premiere Pro', 'Microsoft Excel'],
        correctIndex: 1,
        explanation: 'CorelDRAW bekerja dengan objek vektor yang tetap tajam saat diperbesar. Photoshop berbasis raster.',
      },
    ],
  },
  {
    id: 'q3',
    courseId: 'c3',
    title: 'Kuis 1: HTML & CSS Dasar',
    description: 'Evaluasi materi struktur HTML, tag konten, dan dasar CSS.',
    durationMinutes: 10,
    passingScore: 70,
    createdAt: '2026-08-05T09:00:00+07:00',
    updatedAt: '2026-08-05T09:00:00+07:00',
    questions: [
      {
        id: 'q3-1',
        text: 'Tag HTML yang digunakan untuk membuat paragraf adalah...',
        options: ['<p>', '<h1>', '<div>', '<span>'],
        correctIndex: 0,
        explanation: 'Tag <p> menandai sebuah paragraf. <h1> untuk judul utama, sedangkan <div> dan <span> adalah wadah umum.',
      },
      {
        id: 'q3-2',
        text: 'Atribut yang tepat untuk menautkan file CSS eksternal pada tag link adalah...',
        options: ['src="style.css"', 'href="style.css"', 'link="style.css"', 'rel="style.css"'],
        correctIndex: 1,
        explanation: 'Tag link menggunakan atribut href untuk lokasi file dan rel="stylesheet" untuk menandai jenisnya.',
      },
      {
        id: 'q3-3',
        text: 'Properti CSS yang mengatur jarak antara konten dan batas elemen (border) adalah...',
        options: ['margin', 'padding', 'border-spacing', 'gap'],
        correctIndex: 1,
        explanation: 'Padding adalah ruang di dalam border. Margin adalah ruang di luar border.',
      },
      {
        id: 'q3-4',
        text: 'Nilai display yang paling umum digunakan untuk membuat layout satu dimensi (baris atau kolom) adalah...',
        options: ['block', 'inline', 'flex', 'table'],
        correctIndex: 2,
        explanation: 'display: flex mengaktifkan Flexbox, yaitu model layout satu dimensi untuk mengatur item dalam baris atau kolom.',
      },
    ],
  },
  {
    id: 'q4',
    courseId: 'c3',
    title: 'Kuis 2: JavaScript & DOM',
    description: 'Evaluasi materi variabel, fungsi, dan interaksi DOM.',
    durationMinutes: 10,
    passingScore: 70,
    createdAt: '2026-08-06T09:00:00+07:00',
    updatedAt: '2026-12-14T09:30:00+07:00',
    questions: [
      {
        id: 'q4-1',
        text: 'Kata kunci untuk mendeklarasikan variabel yang nilainya dapat diubah kembali adalah...',
        options: ['const', 'let', 'define', 'final'],
        correctIndex: 1,
        explanation: 'let mendeklarasikan variabel yang dapat diisi ulang. const tidak dapat diisi ulang setelah inisialisasi.',
      },
      {
        id: 'q4-2',
        text: 'Perintah yang tepat untuk menampilkan teks "Halo, Binar!" di konsol browser adalah...',
        options: ['print("Halo, Binar!")', 'echo "Halo, Binar!"', 'console.log("Halo, Binar!")', 'document.write("Halo, Binar!")'],
        correctIndex: 2,
        explanation: 'console.log menampilkan pesan di konsol developer tools. document.write menulis langsung ke halaman.',
      },
      {
        id: 'q4-3',
        text: 'Method yang digunakan untuk memilih satu elemen berdasarkan atribut id adalah...',
        options: ['document.getElementById("judul")', 'document.querySelectorAll("#judul")', 'document.getId("judul")', 'document.element("judul")'],
        correctIndex: 0,
        explanation: 'getElementById memilih elemen berdasarkan id. querySelectorAll mengembalikan semua elemen yang cocok dalam bentuk NodeList.',
      },
      {
        id: 'q4-4',
        text: 'Nama event JavaScript yang terjadi saat pengguna menekan dan melepas tombol mouse pada sebuah elemen adalah...',
        options: ['press', 'select', 'tap', 'click'],
        correctIndex: 3,
        explanation: 'Event click dipicu ketika elemen diklik. Di JavaScript, event ini umum ditangani dengan addEventListener("click", ...).',
      },
    ],
  },
  {
    id: 'q5',
    courseId: 'c4',
    title: 'Evaluasi Akhir Akuntansi MYOB',
    description: 'Uji pemahaman persamaan akuntansi, pencatatan transaksi, dan laporan keuangan.',
    durationMinutes: 15,
    passingScore: 75,
    createdAt: '2026-08-17T09:00:00+07:00',
    updatedAt: '2026-08-17T09:00:00+07:00',
    questions: [
      {
        id: 'q5-1',
        text: 'Persamaan dasar akuntansi yang benar adalah...',
        options: ['Harta = Modal - Utang', 'Harta = Utang + Modal', 'Harta + Utang = Modal', 'Modal = Harta + Utang'],
        correctIndex: 1,
        explanation: 'Harta (aset) dibiayai oleh utang (kewajiban) dan modal (ekuitas), sehingga Harta = Utang + Modal.',
      },
      {
        id: 'q5-2',
        text: 'Menu di MYOB yang digunakan untuk mencatat transaksi penjualan kredit adalah...',
        options: ['Banking', 'Purchases', 'Sales', 'Inventory'],
        correctIndex: 2,
        explanation: 'Modul Sales digunakan untuk mencatat penjualan, termasuk penjualan kredit yang menambah piutang usaha.',
      },
      {
        id: 'q5-3',
        text: 'Laporan yang menunjukkan posisi harta, utang, dan modal pada tanggal tertentu adalah...',
        options: ['Laporan Laba Rugi', 'Neraca (Balance Sheet)', 'Laporan Arus Kas', 'Jurnal Umum'],
        correctIndex: 1,
        explanation: 'Neraca melaporkan posisi keuangan pada satu titik waktu. Laporan laba rugi mencakup satu periode.',
      },
      {
        id: 'q5-4',
        text: 'Akun berikut yang bertambah di sisi kredit adalah...',
        options: ['Kas', 'Peralatan', 'Pendapatan Jasa', 'Beban Gaji'],
        correctIndex: 2,
        explanation: 'Pendapatan dan utang bertambah di kredit. Harta dan beban bertambah di debit.',
      },
    ],
  },
  {
    id: 'q6',
    courseId: 'c5',
    title: 'Evaluasi Akhir Jaringan Komputer',
    description: 'Uji pemahaman perangkat jaringan, alamat IP, dan troubleshooting.',
    durationMinutes: 15,
    passingScore: 70,
    createdAt: '2026-09-03T09:00:00+07:00',
    updatedAt: '2026-09-03T09:00:00+07:00',
    questions: [
      {
        id: 'q6-1',
        text: 'Perangkat yang menghubungkan beberapa jaringan berbeda dan meneruskan paket berdasarkan alamat IP adalah...',
        options: ['Hub', 'Router', 'Switch', 'Repeater'],
        correctIndex: 1,
        explanation: 'Router bekerja pada lapisan jaringan (layer 3) dan menghubungkan jaringan yang berbeda melalui alamat IP.',
      },
      {
        id: 'q6-2',
        text: 'Alamat IP 192.168.1.10 termasuk dalam kelas...',
        options: ['Kelas A', 'Kelas B', 'Kelas C', 'Kelas D'],
        correctIndex: 2,
        explanation: 'Oktet pertama 192 berada pada rentang 192–223, yang termasuk kelas C dengan subnet mask bawaan /24.',
      },
      {
        id: 'q6-3',
        text: 'Protokol yang digunakan untuk memberikan alamat IP secara otomatis kepada perangkat dalam jaringan adalah...',
        options: ['DNS', 'DHCP', 'FTP', 'HTTP'],
        correctIndex: 1,
        explanation: 'DHCP (Dynamic Host Configuration Protocol) membagikan alamat IP, gateway, dan DNS secara otomatis.',
      },
      {
        id: 'q6-4',
        text: 'Perintah dasar yang digunakan untuk menguji apakah komputer dapat terhubung ke perangkat lain adalah...',
        options: ['ipconfig', 'netstat', 'ping', 'nslookup'],
        correctIndex: 2,
        explanation: 'ping mengirim paket ICMP ke alamat tujuan dan menampilkan apakah balasan diterima beserta waktu tempuhnya.',
      },
    ],
  },
  {
    id: 'q7',
    courseId: 'c6',
    title: 'Evaluasi Akhir Editing Video',
    description: 'Uji pemahaman alur kerja editing, color grading, audio, dan ekspor.',
    durationMinutes: 15,
    passingScore: 70,
    createdAt: '2026-09-22T09:00:00+07:00',
    updatedAt: '2026-09-22T09:00:00+07:00',
    questions: [
      {
        id: 'q7-1',
        text: 'Panel di Adobe Premiere Pro yang digunakan untuk menyusun klip video dan audio adalah...',
        options: ['Project', 'Effect Controls', 'Timeline', 'Media Browser'],
        correctIndex: 2,
        explanation: 'Timeline adalah tempat klip disusun berdasarkan urutan waktu. Panel Project menyimpan daftar aset.',
      },
      {
        id: 'q7-2',
        text: 'Panel yang digunakan untuk melakukan koreksi dan grading warna di Premiere Pro adalah...',
        options: ['Lumetri Color', 'Essential Graphics', 'Audio Clip Mixer', 'Effect Controls'],
        correctIndex: 0,
        explanation: 'Lumetri Color menyediakan Basic Correction, Creative, Curves, dan Color Wheels untuk grading.',
      },
      {
        id: 'q7-3',
        text: 'Format ekspor yang paling umum dan efisien untuk diunggah ke media sosial adalah...',
        options: ['AVI', 'ProRes 4444', 'BMP', 'H.264 (MP4)'],
        correctIndex: 3,
        explanation: 'H.264 dalam container MP4 menghasilkan file relatif kecil dengan kualitas baik dan didukung banyak platform.',
      },
      {
        id: 'q7-4',
        text: 'Audio yang diputar di belakang suara utama untuk membangun suasana disebut...',
        options: ['Voice over', 'Musik latar (backsound)', 'Foley', 'Sound effect'],
        correctIndex: 1,
        explanation: 'Musik latar atau backsound mengisi suasana di belakang dialog. Volumenya harus diturunkan saat ada suara utama.',
      },
    ],
  },
];

const enrollments: Enrollment[] = [
  { id: 'e1', studentId: 'u-siswa', courseId: 'c1', enrolledAt: '2026-09-05T10:00:00+07:00' },
  { id: 'e2', studentId: 'u-siswa', courseId: 'c2', enrolledAt: '2026-09-12T10:00:00+07:00' },
  { id: 'e3', studentId: 'u-siswa', courseId: 'c3', enrolledAt: '2026-09-08T10:00:00+07:00' },
  { id: 'e4', studentId: 'u-siswa', courseId: 'c4', enrolledAt: '2026-10-01T10:00:00+07:00' },
  { id: 'e5', studentId: 'u-siswa2', courseId: 'c3', enrolledAt: '2026-09-10T10:00:00+07:00' },
  { id: 'e6', studentId: 'u-siswa2', courseId: 'c2', enrolledAt: '2026-10-02T10:00:00+07:00' },
  { id: 'e7', studentId: 'u-siswa2', courseId: 'c5', enrolledAt: '2026-11-05T10:00:00+07:00' },
  { id: 'e8', studentId: 'u-siswa3', courseId: 'c1', enrolledAt: '2026-09-08T10:00:00+07:00' },
  { id: 'e9', studentId: 'u-siswa3', courseId: 'c4', enrolledAt: '2026-09-15T10:00:00+07:00' },
  { id: 'e10', studentId: 'u-siswa4', courseId: 'c3', enrolledAt: '2026-09-20T10:00:00+07:00' },
  { id: 'e11', studentId: 'u-siswa4', courseId: 'c5', enrolledAt: '2026-10-12T10:00:00+07:00' },
  { id: 'e12', studentId: 'u-siswa5', courseId: 'c2', enrolledAt: '2026-09-18T10:00:00+07:00' },
  { id: 'e13', studentId: 'u-siswa5', courseId: 'c6', enrolledAt: '2026-11-03T10:00:00+07:00' },
  { id: 'e14', studentId: 'u-siswa6', courseId: 'c1', enrolledAt: '2026-10-05T10:00:00+07:00' },
  { id: 'e15', studentId: 'u-siswa6', courseId: 'c3', enrolledAt: '2026-10-20T10:00:00+07:00' },
  { id: 'e16', studentId: 'u-siswa7', courseId: 'c4', enrolledAt: '2026-10-08T10:00:00+07:00' },
  { id: 'e17', studentId: 'u-siswa7', courseId: 'c1', enrolledAt: '2026-10-25T10:00:00+07:00' },
  { id: 'e18', studentId: 'u-siswa8', courseId: 'c5', enrolledAt: '2026-11-01T10:00:00+07:00' },
  { id: 'e19', studentId: 'u-siswa8', courseId: 'c2', enrolledAt: '2026-11-12T10:00:00+07:00' },
  { id: 'e20', studentId: 'u-siswa9', courseId: 'c1', enrolledAt: '2026-09-22T10:00:00+07:00' },
  { id: 'e21', studentId: 'u-siswa9', courseId: 'c2', enrolledAt: '2026-09-25T10:00:00+07:00' },
  { id: 'e22', studentId: 'u-siswa9', courseId: 'c3', enrolledAt: '2026-10-15T10:00:00+07:00' },
];

interface ProgressSeed {
  studentId: string;
  courseId: string;
  lessons: Array<[string, string]>;
  lastLessonId: string;
}

const progressSeeds: ProgressSeed[] = [
  {
    studentId: 'u-siswa',
    courseId: 'c1',
    lessons: [
      ['l1', '2026-12-10T19:20:00+07:00'],
      ['l2', '2026-12-14T20:05:00+07:00'],
    ],
    lastLessonId: 'l2',
  },
  {
    studentId: 'u-siswa',
    courseId: 'c2',
    lessons: [
      ['l6', '2026-12-09T18:30:00+07:00'],
      ['l7', '2026-12-12T19:45:00+07:00'],
      ['l8', '2026-12-15T20:10:00+07:00'],
    ],
    lastLessonId: 'l8',
  },
  {
    studentId: 'u-siswa',
    courseId: 'c3',
    lessons: [
      ['l11', '2026-10-05T19:00:00+07:00'],
      ['l12', '2026-10-12T19:30:00+07:00'],
      ['l13', '2026-10-20T20:00:00+07:00'],
      ['l14', '2026-11-03T19:45:00+07:00'],
      ['l15', '2026-11-24T20:00:00+07:00'],
      ['l16', '2026-12-08T20:15:00+07:00'],
    ],
    lastLessonId: 'l16',
  },
  {
    studentId: 'u-siswa',
    courseId: 'c4',
    lessons: [
      ['l17', '2026-11-10T19:20:00+07:00'],
      ['l18', '2026-11-18T19:40:00+07:00'],
      ['l19', '2026-11-26T20:00:00+07:00'],
      ['l20', '2026-12-06T19:40:00+07:00'],
    ],
    lastLessonId: 'l20',
  },
  {
    studentId: 'u-siswa2',
    courseId: 'c3',
    lessons: [
      ['l11', '2026-09-15T19:00:00+07:00'],
      ['l12', '2026-09-22T19:00:00+07:00'],
      ['l13', '2026-10-06T19:00:00+07:00'],
      ['l14', '2026-10-27T19:00:00+07:00'],
      ['l15', '2026-11-28T19:00:00+07:00'],
    ],
    lastLessonId: 'l15',
  },
  {
    studentId: 'u-siswa2',
    courseId: 'c2',
    lessons: [
      ['l6', '2026-10-10T19:00:00+07:00'],
      ['l7', '2026-11-15T19:00:00+07:00'],
    ],
    lastLessonId: 'l7',
  },
  {
    studentId: 'u-siswa2',
    courseId: 'c5',
    lessons: [['l21', '2026-11-08T19:00:00+07:00']],
    lastLessonId: 'l21',
  },
  {
    studentId: 'u-siswa3',
    courseId: 'c1',
    lessons: [
      ['l1', '2026-10-03T09:00:00+07:00'],
      ['l2', '2026-10-10T09:00:00+07:00'],
      ['l3', '2026-10-24T09:00:00+07:00'],
      ['l4', '2026-11-30T09:00:00+07:00'],
    ],
    lastLessonId: 'l4',
  },
  {
    studentId: 'u-siswa3',
    courseId: 'c4',
    lessons: [
      ['l17', '2026-10-18T09:00:00+07:00'],
      ['l18', '2026-11-20T09:00:00+07:00'],
    ],
    lastLessonId: 'l18',
  },
  {
    studentId: 'u-siswa4',
    courseId: 'c3',
    lessons: [
      ['l11', '2026-09-25T19:00:00+07:00'],
      ['l12', '2026-10-02T19:00:00+07:00'],
      ['l13', '2026-10-09T19:00:00+07:00'],
      ['l14', '2026-10-16T19:00:00+07:00'],
      ['l15', '2026-10-30T19:00:00+07:00'],
      ['l16', '2026-11-10T19:00:00+07:00'],
    ],
    lastLessonId: 'l16',
  },
  {
    studentId: 'u-siswa4',
    courseId: 'c5',
    lessons: [
      ['l21', '2026-10-15T19:00:00+07:00'],
      ['l22', '2026-10-29T19:00:00+07:00'],
      ['l23', '2026-12-01T19:00:00+07:00'],
    ],
    lastLessonId: 'l23',
  },
  {
    studentId: 'u-siswa5',
    courseId: 'c2',
    lessons: [
      ['l6', '2026-10-05T19:00:00+07:00'],
      ['l7', '2026-10-19T19:00:00+07:00'],
      ['l8', '2026-11-22T19:00:00+07:00'],
    ],
    lastLessonId: 'l8',
  },
  {
    studentId: 'u-siswa5',
    courseId: 'c6',
    lessons: [
      ['l25', '2026-11-10T19:00:00+07:00'],
      ['l26', '2026-12-04T19:00:00+07:00'],
    ],
    lastLessonId: 'l26',
  },
  {
    studentId: 'u-siswa6',
    courseId: 'c1',
    lessons: [
      ['l1', '2026-10-12T19:00:00+07:00'],
      ['l2', '2026-10-26T19:00:00+07:00'],
      ['l3', '2026-11-18T19:00:00+07:00'],
    ],
    lastLessonId: 'l3',
  },
  {
    studentId: 'u-siswa6',
    courseId: 'c3',
    lessons: [
      ['l11', '2026-10-23T19:00:00+07:00'],
      ['l12', '2026-11-05T19:00:00+07:00'],
    ],
    lastLessonId: 'l12',
  },
  {
    studentId: 'u-siswa7',
    courseId: 'c4',
    lessons: [
      ['l17', '2026-10-14T19:00:00+07:00'],
      ['l18', '2026-10-22T19:00:00+07:00'],
      ['l19', '2026-11-05T19:00:00+07:00'],
      ['l20', '2026-11-29T19:00:00+07:00'],
    ],
    lastLessonId: 'l20',
  },
  {
    studentId: 'u-siswa7',
    courseId: 'c1',
    lessons: [
      ['l1', '2026-10-28T19:00:00+07:00'],
      ['l2', '2026-11-11T19:00:00+07:00'],
      ['l3', '2026-12-02T19:00:00+07:00'],
    ],
    lastLessonId: 'l3',
  },
  {
    studentId: 'u-siswa8',
    courseId: 'c5',
    lessons: [
      ['l21', '2026-11-09T19:00:00+07:00'],
      ['l22', '2026-11-20T19:00:00+07:00'],
    ],
    lastLessonId: 'l22',
  },
  {
    studentId: 'u-siswa8',
    courseId: 'c2',
    lessons: [['l6', '2026-11-20T19:30:00+07:00']],
    lastLessonId: 'l6',
  },
  {
    studentId: 'u-siswa9',
    courseId: 'c1',
    lessons: [
      ['l1', '2026-09-25T09:00:00+07:00'],
      ['l2', '2026-10-02T09:00:00+07:00'],
      ['l3', '2026-10-09T09:00:00+07:00'],
      ['l4', '2026-10-16T09:00:00+07:00'],
      ['l5', '2026-10-30T09:00:00+07:00'],
    ],
    lastLessonId: 'l5',
  },
  {
    studentId: 'u-siswa9',
    courseId: 'c2',
    lessons: [
      ['l6', '2026-09-28T09:00:00+07:00'],
      ['l7', '2026-10-12T09:00:00+07:00'],
      ['l8', '2026-10-26T09:00:00+07:00'],
      ['l9', '2026-11-25T09:00:00+07:00'],
    ],
    lastLessonId: 'l9',
  },
  {
    studentId: 'u-siswa9',
    courseId: 'c3',
    lessons: [['l11', '2026-10-20T09:00:00+07:00']],
    lastLessonId: 'l11',
  },
];

const progress: ProgressRecord[] = progressSeeds.map((seed, index) => {
  const completedAt: Record<string, string> = {};
  seed.lessons.forEach(([lessonId, at]) => {
    completedAt[lessonId] = at;
  });
  const updatedAt = seed.lessons[seed.lessons.length - 1]?.[1] ?? '2026-09-01T09:00:00+07:00';
  return {
    id: `p${index + 1}`,
    studentId: seed.studentId,
    courseId: seed.courseId,
    completedLessonIds: seed.lessons.map(([lessonId]) => lessonId),
    completedAt,
    lastLessonId: seed.lastLessonId,
    updatedAt,
  };
});

const attempts: QuizAttempt[] = [
  {
    id: 'a1',
    quizId: 'q3',
    studentId: 'u-siswa',
    answers: [0, 1, 1, 0],
    correctCount: 3,
    totalQuestions: 4,
    score: 75,
    submittedAt: '2026-10-22T20:00:00+07:00',
  },
  {
    id: 'a2',
    quizId: 'q4',
    studentId: 'u-siswa',
    answers: [1, 2, 0, 3],
    correctCount: 4,
    totalQuestions: 4,
    score: 100,
    submittedAt: '2026-12-10T19:45:00+07:00',
  },
  {
    id: 'a3',
    quizId: 'q5',
    studentId: 'u-siswa',
    answers: [1, 0, 1, 0],
    correctCount: 2,
    totalQuestions: 4,
    score: 50,
    submittedAt: '2026-12-12T20:10:00+07:00',
  },
  {
    id: 'a4',
    quizId: 'q3',
    studentId: 'u-siswa2',
    answers: [0, 1, 1, 0],
    correctCount: 3,
    totalQuestions: 4,
    score: 75,
    submittedAt: '2026-10-14T19:10:00+07:00',
  },
  {
    id: 'a5',
    quizId: 'q3',
    studentId: 'u-siswa4',
    answers: [0, 1, 1, 2],
    correctCount: 4,
    totalQuestions: 4,
    score: 100,
    submittedAt: '2026-11-10T20:00:00+07:00',
  },
  {
    id: 'a6',
    quizId: 'q4',
    studentId: 'u-siswa4',
    answers: [1, 2, 0, 0],
    correctCount: 3,
    totalQuestions: 4,
    score: 75,
    submittedAt: '2026-12-05T19:30:00+07:00',
  },
  {
    id: 'a7',
    quizId: 'q6',
    studentId: 'u-siswa4',
    answers: [0, 0, 1, 2],
    correctCount: 2,
    totalQuestions: 4,
    score: 50,
    submittedAt: '2026-12-11T18:50:00+07:00',
  },
  {
    id: 'a8',
    quizId: 'q2',
    studentId: 'u-siswa5',
    answers: [1, 1, 0, 0],
    correctCount: 3,
    totalQuestions: 4,
    score: 75,
    submittedAt: '2026-11-24T20:00:00+07:00',
  },
  {
    id: 'a9',
    quizId: 'q7',
    studentId: 'u-siswa5',
    answers: [2, 0, 3, 0],
    correctCount: 3,
    totalQuestions: 4,
    score: 75,
    submittedAt: '2026-12-06T10:15:00+07:00',
  },
  {
    id: 'a10',
    quizId: 'q3',
    studentId: 'u-siswa6',
    answers: [0, 0, 0, 2],
    correctCount: 2,
    totalQuestions: 4,
    score: 50,
    submittedAt: '2026-11-20T19:20:00+07:00',
  },
  {
    id: 'a11',
    quizId: 'q1',
    studentId: 'u-siswa6',
    answers: [1, 1, 2, 0],
    correctCount: 3,
    totalQuestions: 4,
    score: 75,
    submittedAt: '2026-12-03T20:00:00+07:00',
  },
  {
    id: 'a12',
    quizId: 'q1',
    studentId: 'u-siswa3',
    answers: [1, 1, 2, 1],
    correctCount: 4,
    totalQuestions: 4,
    score: 100,
    submittedAt: '2026-11-28T10:00:00+07:00',
  },
  {
    id: 'a13',
    quizId: 'q5',
    studentId: 'u-siswa3',
    answers: [1, 2, 1, 2],
    correctCount: 4,
    totalQuestions: 4,
    score: 100,
    submittedAt: '2026-12-09T19:00:00+07:00',
  },
  {
    id: 'a14',
    quizId: 'q5',
    studentId: 'u-siswa7',
    answers: [1, 2, 1, 2],
    correctCount: 4,
    totalQuestions: 4,
    score: 100,
    submittedAt: '2026-12-01T20:00:00+07:00',
  },
  {
    id: 'a15',
    quizId: 'q1',
    studentId: 'u-siswa7',
    answers: [0, 1, 2, 1],
    correctCount: 3,
    totalQuestions: 4,
    score: 75,
    submittedAt: '2026-12-04T19:30:00+07:00',
  },
  {
    id: 'a16',
    quizId: 'q1',
    studentId: 'u-siswa9',
    answers: [1, 1, 2, 1],
    correctCount: 4,
    totalQuestions: 4,
    score: 100,
    submittedAt: '2026-11-01T09:00:00+07:00',
  },
  {
    id: 'a17',
    quizId: 'q2',
    studentId: 'u-siswa9',
    answers: [1, 1, 0, 1],
    correctCount: 4,
    totalQuestions: 4,
    score: 100,
    submittedAt: '2026-11-27T19:00:00+07:00',
  },
  {
    id: 'a18',
    quizId: 'q3',
    studentId: 'u-siswa9',
    answers: [0, 1, 1, 1],
    correctCount: 3,
    totalQuestions: 4,
    score: 75,
    submittedAt: '2026-11-02T19:00:00+07:00',
  },
  {
    id: 'a19',
    quizId: 'q4',
    studentId: 'u-siswa9',
    answers: [0, 2, 0, 1],
    correctCount: 2,
    totalQuestions: 4,
    score: 50,
    submittedAt: '2026-12-07T19:00:00+07:00',
  },
  {
    id: 'a20',
    quizId: 'q6',
    studentId: 'u-siswa8',
    answers: [1, 2, 1, 2],
    correctCount: 4,
    totalQuestions: 4,
    score: 100,
    submittedAt: '2026-12-03T18:00:00+07:00',
  },
];

const activities: Activity[] = [
  {
    id: 'act1',
    actorId: 'u-siswa',
    actorName: 'Rani Puspita',
    actorRole: 'student',
    type: 'auth',
    action: 'Masuk ke sistem',
    detail: 'Memulai sesi belajar di BINAR LEARNING',
    timestamp: '2026-12-16T08:12:00+07:00',
  },
  {
    id: 'act2',
    actorId: 'u-siswa',
    actorName: 'Rani Puspita',
    actorRole: 'student',
    type: 'progress',
    action: 'Menyelesaikan materi',
    detail: 'Membuat Poster dengan Layer & Masking — Desain Grafis dengan Photoshop & CorelDRAW',
    timestamp: '2026-12-15T20:10:00+07:00',
  },
  {
    id: 'act3',
    actorId: 'u-siswa',
    actorName: 'Rani Puspita',
    actorRole: 'student',
    type: 'progress',
    action: 'Menyelesaikan materi',
    detail: 'Format Dokumen dan Surat Resmi — Komputer Administrasi Perkantoran',
    timestamp: '2026-12-14T20:05:00+07:00',
  },
  {
    id: 'act4',
    actorId: 'u-guru3',
    actorName: 'Andi Prasetyo',
    actorRole: 'teacher',
    type: 'quiz',
    action: 'Memperbarui kuis',
    detail: 'Kuis 2: JavaScript & DOM — menambahkan pembahasan soal',
    timestamp: '2026-12-14T09:30:00+07:00',
  },
  {
    id: 'act5',
    actorId: 'u-admin',
    actorName: 'Admin Binar',
    actorRole: 'admin',
    type: 'user',
    action: 'Memperbarui data pengguna',
    detail: 'Putri Maharani — memperbarui nomor telepon',
    timestamp: '2026-12-13T16:20:00+07:00',
  },
  {
    id: 'act6',
    actorId: 'u-siswa',
    actorName: 'Rani Puspita',
    actorRole: 'student',
    type: 'quiz',
    action: 'Menyelesaikan kuis',
    detail: 'Evaluasi Akhir Akuntansi MYOB dengan nilai 50 (belum lulus)',
    timestamp: '2026-12-12T20:10:00+07:00',
  },
  {
    id: 'act7',
    actorId: 'u-siswa',
    actorName: 'Rani Puspita',
    actorRole: 'student',
    type: 'progress',
    action: 'Menyelesaikan materi',
    detail: 'Mengenal Tools Adobe Photoshop — Desain Grafis dengan Photoshop & CorelDRAW',
    timestamp: '2026-12-12T19:45:00+07:00',
  },
  {
    id: 'act8',
    actorId: 'u-siswa4',
    actorName: 'Fajar Nugroho',
    actorRole: 'student',
    type: 'quiz',
    action: 'Menyelesaikan kuis',
    detail: 'Evaluasi Akhir Jaringan Komputer dengan nilai 50 (belum lulus)',
    timestamp: '2026-12-11T18:50:00+07:00',
  },
  {
    id: 'act9',
    actorId: 'u-guru2',
    actorName: 'Siti Rahmawati',
    actorRole: 'teacher',
    type: 'course',
    action: 'Memperbarui kursus',
    detail: 'Komputer Administrasi Perkantoran — memperbarui deskripsi kursus',
    timestamp: '2026-12-10T09:05:00+07:00',
  },
  {
    id: 'act10',
    actorId: 'u-siswa',
    actorName: 'Rani Puspita',
    actorRole: 'student',
    type: 'quiz',
    action: 'Menyelesaikan kuis',
    detail: 'Kuis 2: JavaScript & DOM dengan nilai 100 (lulus)',
    timestamp: '2026-12-10T19:45:00+07:00',
  },
  {
    id: 'act11',
    actorId: 'u-siswa3',
    actorName: 'Nadia Safitri',
    actorRole: 'student',
    type: 'quiz',
    action: 'Menyelesaikan kuis',
    detail: 'Evaluasi Akhir Akuntansi MYOB dengan nilai 100 (lulus)',
    timestamp: '2026-12-09T19:00:00+07:00',
  },
  {
    id: 'act12',
    actorId: 'u-siswa',
    actorName: 'Rani Puspita',
    actorRole: 'student',
    type: 'progress',
    action: 'Menyelesaikan materi',
    detail: 'Interaksi DOM dan Studi Kasus — Pemrograman Web Dasar: HTML, CSS & JavaScript',
    timestamp: '2026-12-08T20:15:00+07:00',
  },
  {
    id: 'act13',
    actorId: 'u-siswa9',
    actorName: 'Salsabila Azzahra',
    actorRole: 'student',
    type: 'quiz',
    action: 'Menyelesaikan kuis',
    detail: 'Kuis 2: JavaScript & DOM dengan nilai 50 (belum lulus)',
    timestamp: '2026-12-07T19:00:00+07:00',
  },
  {
    id: 'act14',
    actorId: 'u-siswa5',
    actorName: 'Intan Permatasari',
    actorRole: 'student',
    type: 'quiz',
    action: 'Menyelesaikan kuis',
    detail: 'Evaluasi Akhir Editing Video dengan nilai 75 (lulus)',
    timestamp: '2026-12-06T10:15:00+07:00',
  },
  {
    id: 'act15',
    actorId: 'u-siswa4',
    actorName: 'Fajar Nugroho',
    actorRole: 'student',
    type: 'quiz',
    action: 'Menyelesaikan kuis',
    detail: 'Kuis 2: JavaScript & DOM dengan nilai 75 (lulus)',
    timestamp: '2026-12-05T19:30:00+07:00',
  },
  {
    id: 'act16',
    actorId: 'u-guru4',
    actorName: 'Dewi Lestari',
    actorRole: 'teacher',
    type: 'lesson',
    action: 'Menambahkan materi',
    detail: 'Panduan Lumetri Color dan Audio Mixing — Editing Video Profesional dengan Adobe Premiere Pro',
    timestamp: '2026-12-04T15:00:00+07:00',
  },
];

export function createSeedData(): LMSData {
  return {
    users: users.map((user) => ({ ...user })),
    courses: courses.map((course) => ({ ...course })),
    lessons: lessons.map((lesson) => ({ ...lesson, attachment: lesson.attachment ? { ...lesson.attachment } : null })),
    quizzes: quizzes.map((quiz) => ({
      ...quiz,
      questions: quiz.questions.map((question) => ({ ...question, options: [...question.options] })),
    })),
    enrollments: enrollments.map((enrollment) => ({ ...enrollment })),
    progress: progress.map((record) => ({
      ...record,
      completedLessonIds: [...record.completedLessonIds],
      completedAt: { ...record.completedAt },
    })),
    attempts: attempts.map((attempt) => ({ ...attempt, answers: [...attempt.answers] })),
    activities: activities.map((activity) => ({ ...activity })),
  };
}
