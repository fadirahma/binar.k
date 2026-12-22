# BINAR LEARNING

**Learning Management System (LMS) untuk LKP Binar Komputer Tegal**  
Tagline: _Belajar, Berkembang, Berkarya._

BINAR LEARNING adalah prototipe frontend LMS berbasis **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Lucide React**, dan **Recharts**. Seluruh data disimpan di **Local Storage** browser, sehingga aplikasi dapat dijalankan tanpa server, database, atau layanan pihak ketiga.

> **Penting:** ini adalah prototipe frontend. Autentikasi, database, penyimpanan file, email, dan layanan AI **belum** terintegrasi. Lihat bagian [Fitur yang Sudah dan Belum Berfungsi](#fitur-yang-sudah-dan-belum-berfungsi).

---

## 1. Menjalankan Project

**Kebutuhan:** Node.js 18.17 atau lebih baru (disarankan Node.js 20 LTS) dan npm.

```bash
# 1. Ekstrak ZIP (jika belum), lalu buka folder project di VS Code
# 2. Install dependency
npm install

# 3. Jalankan mode pengembangan
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

Script lain yang tersedia:

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan di port 3000 |
| `npm run build` | Membuat build produksi |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run typecheck` | Memeriksa tipe TypeScript (`tsc --noEmit`) |
| `npm run lint` | Menjalankan ESLint |

Tidak ada environment variable yang wajib diisi. File `.env.example` hanya disertakan sebagai contoh opsional untuk pengembangan berikutnya.

---

## 2. Akun Demo

| Peran | Email | Kata sandi | Isi dashboard |
| --- | --- | --- | --- |
| **Guru** | `guru@binar.com` | `guru123` | Budi Santoso — mengampu kursus Jaringan Komputer |
| **Siswa** | `siswa@binar.com` | `siswa123` | Rani Puspita — terdaftar di 4 kursus, 1 sertifikat siap |
| **Admin** | `admin@binar.com` | `admin123` | Admin Binar — akses seluruh data LMS |

Di halaman login, klik salah satu kartu akun demo untuk mengisi formulir secara otomatis, lalu tekan **Masuk ke Dashboard**.

Akun lain yang juga tersedia (kata sandi sama dengan akun demo sesuai perannya):

- Guru: `siti@binar.com`, `andi@binar.com`, `dewi@binar.com` — sandi `guru123`
- Siswa: `dimas@binar.com`, `nadia@binar.com`, `fajar@binar.com`, `intan@binar.com`, `rizky@binar.com`, `putri@binar.com`, `bagas@binar.com`, `salsabila@binar.com` — sandi `siswa123`
- Siswa nonaktif: `yoga@binar.com` — sandi `siswa123` (tidak dapat masuk)

Tombol **Reset data demo** di bawah formulir login mengembalikan seluruh data ke kondisi awal.

---

## 3. Fitur per Peran

### Login
- Login berbasis peran (guru, siswa, admin) dengan validasi email, kata sandi, dan status akun.
- Redirect otomatis ke dashboard sesuai peran. Pengguna yang sudah login dan membuka `/login` akan diarahkan ke dashboard-nya.
- Setiap halaman dashboard dilindungi oleh guard peran (`RoleShell`): pengguna tanpa sesi diarahkan ke `/login`, pengguna dengan peran berbeda diarahkan ke dashboard-nya sendiri.
- Logout dari menu pengguna di navbar, disertai pencatatan aktivitas.

### Dashboard Guru (`/guru`)
- **Dashboard statistik:** jumlah kursus, siswa terdaftar, materi & kuis, rata-rata nilai; grafik batang rata-rata nilai per kursus; donut status belajar siswa; daftar kursus dan aktivitas terbaru.
- **Manajemen kursus (`/guru/kursus`):** buat, edit, hapus, filter status (publik/draft), pencarian, dan halaman kelola kursus (`/guru/kursus/[id]`).
- **Halaman kelola kursus:** ringkasan kursus, daftar materi (tambah/edit/hapus), daftar kuis, daftar peserta dengan progres, tambah peserta dari akun siswa aktif, dan keluarkan peserta.
- **Manajemen materi (`/guru/materi`):** CRUD materi, filter per kursus, pencarian, unggah lampiran simulasi (metadata file, maks. 10 MB), URL video, durasi, dan isi materi.
- **Pembuat kuis (`/guru/kuis`, `/guru/kuis/baru`, `/guru/kuis/[quizId]`):** CRUD kuis dengan soal pilihan ganda (4 opsi), kunci jawaban, pembahasan, durasi, dan KKM.
- **Daftar siswa (`/guru/siswa`):** daftar siswa unik di kursus guru, rata-rata progres dan nilai, serta modal detail progres per kursus.
- **Pemantauan progres (`/guru/progres`):** filter kursus, status, dan pencarian; grafik rata-rata progres per kursus; tabel progres, kelulusan kuis, dan status tiap peserta.
- **Rekap nilai dan laporan (`/guru/nilai`):** statistik nilai dan kelulusan, grafik distribusi nilai, kelulusan per kursus, tab rekap per siswa dan riwayat kuis, serta **unduh laporan CSV** (file `.csv` asli, pemisah `;`, siap dibuka di Excel).

### Dashboard Siswa (`/siswa`)
- **Dashboard pembelajaran:** ringkasan kursus aktif, materi selesai, rata-rata nilai, sertifikat; kartu "Lanjutkan Belajar"; grafik progres per kursus; donut komposisi materi; daftar kuis yang perlu dikerjakan.
- **Kursus saya dan katalog (`/siswa/kursus`):** daftar kursus yang diikuti beserta progres; katalog kursus publik dengan tombol **Ambil Kursus** yang langsung mendaftarkan siswa.
- **Detail kursus (`/siswa/kursus/[courseId]`):** deskripsi, pengajar, daftar materi, daftar kuis beserta status, ringkasan progres, dan syarat sertifikat.
- **Halaman belajar (`/siswa/belajar/[courseId]`):** pemutar video (MP4/WebM langsung, embed YouTube, atau tautan eksternal), uraian materi terformat, unduh ringkasan `.txt`, navigasi materi sebelumnya/berikutnya, daftar materi, progres kursus, tautan kuis, serta tombol **Tandai Selesai / Batalkan**.
- **Kuis online (`/siswa/kuis`, `/siswa/kuis/[quizId]`):** daftar kuis dengan filter status; pengerjaan satu soal per layar dengan navigasi nomor soal, **timer hitung mundur**, konfirmasi bila ada soal kosong, **pengumpulan otomatis saat waktu habis**, **penilaian otomatis**, pembahasan jawaban, dan kesempatan mengerjakan ulang.
- **Sertifikat (`/siswa/sertifikat`, `/siswa/sertifikat/[courseId]`):** daftar sertifikat yang layak, daftar kursus dalam proses, pratinjau sertifikat, dan tombol **Cetak / Simpan PDF** melalui dialog cetak browser.

### Dashboard Admin (`/admin`)
- **Statistik keseluruhan LMS:** total pengguna, kursus, peserta terdaftar, rata-rata nilai kuis; grafik tren pendaftaran 6 bulan terakhir, donut komposisi pengguna, grafik peserta per kursus, aktivitas terbaru, dan tabel performa kursus.
- **Manajemen pengguna (`/admin/pengguna`):** CRUD seluruh akun, filter peran dan status, pencarian, ubah status aktif/nonaktif, dan reset kata sandi.
- **Manajemen guru (`/admin/guru`) dan siswa (`/admin/siswa`):** tampilan manajemen pengguna yang dikunci untuk peran tertentu.
- **Manajemen kursus (`/admin/kursus`):** lihat semua kursus, tambah/edit/hapus kursus, pilih guru pengampu, serta publikasikan atau jadikan draft langsung dari tabel.
- **Monitoring aktivitas (`/admin/aktivitas`):** log aktivitas seluruh pengguna dengan filter jenis, pencarian, dan **unduh log CSV**.

---

## 4. Fitur yang Sudah dan Belum Berfungsi

### Sudah berfungsi (nyata di prototipe)
- Login/logout berbasis peran dengan akun demo dan sesi yang tersimpan di Local Storage.
- Guard halaman per peran dan pengalihan otomatis.
- CRUD kursus, materi, kuis, pengguna, pendaftaran peserta, dan progres materi.
- Upload materi sebagai **simulasi**: file tidak diunggah; hanya nama, ukuran, jenis, dan waktu yang disimpan.
- Kuis online dengan timer, pengumpulan otomatis, penilaian otomatis, nilai terbaik, dan pembahasan.
- Perhitungan progres dan syarat sertifikat secara otomatis dari data materi dan kuis.
- Sertifikat dinamis dan pencetakan/penyimpanan PDF melalui dialog cetak browser.
- Semua data (pengguna, kursus, materi, kuis, pendaftaran, progres, nilai, aktivitas) tersimpan di Local Storage dan bertahan setelah halaman dimuat ulang.
- Ekspor CSV untuk laporan nilai, riwayat kuis, dan log aktivitas; unduh ringkasan materi `.txt`.
- Pencarian, filter, dan validasi formulir di halaman manajemen.
- Tampilan responsif dengan sidebar yang berubah menjadi menu geser di layar kecil.

### Belum berfungsi / batasan prototipe
- **Belum ada backend, database, atau API.** Data hanya ada di browser yang digunakan; tidak tersinkron antarperangkat atau antar-pengguna browser lain.
- **Autentikasi belum server-side.** Kata sandi tersimpan apa adanya di Local Storage demi kebutuhan demo. Jangan gunakan pola ini di produksi.
- **File lampiran tidak benar-benar diunggah atau diunduh.** Yang tersimpan hanya metadata. Tombol **Unduh Ringkasan** menghasilkan file `.txt` dari isi materi.
- **Video bergantung pada internet.** Video contoh menggunakan URL publik eksternal. Bila URL tidak dapat diakses, pemutar menampilkan pesan dan tautan untuk membuka video di tab baru.
- **Sertifikat belum diverifikasi server.** Nomor sertifikat dibentuk dari data lokal dan tidak memiliki tanda tangan digital atau halaman verifikasi publik.
- **Belum ada integrasi email, notifikasi push, pembayaran, atau AI.** Notifikasi di navbar hanya menampilkan aktivitas terbaru dari data lokal.
- **Ekspor PDF sertifikat memakai dialog cetak browser.** Hasil cetak bergantung pada pengaturan browser (aktifkan grafis latar belakang dan orientasi lanskap).
- **Data demo dapat hilang** bila pengguna menghapus data situs/browser atau menggunakan mode penyamaran. Gunakan tombol **Reset data demo** untuk memulihkannya.
- **Tidak ada multi-tab sync otomatis.** Perubahan di satu tab dan tab lain dapat saling menimpa saat salah satu tab menyimpan data.

---

## 5. Struktur Folder

```text
binar-learning/
├── app/
│   ├── login/
│   │   ├── layout.tsx
│   │   └── page.tsx                 # Halaman login + akun demo
│   ├── guru/                        # Area guru (dilindungi RoleShell)
│   │   ├── layout.tsx
│   │   ├── page.tsx                 # Dashboard guru
│   │   ├── kursus/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx        # Kelola kursus
│   │   ├── materi/page.tsx
│   │   ├── kuis/
│   │   │   ├── page.tsx
│   │   │   ├── baru/page.tsx
│   │   │   └── [quizId]/page.tsx
│   │   ├── siswa/page.tsx
│   │   ├── progres/page.tsx
│   │   └── nilai/page.tsx
│   ├── siswa/                       # Area siswa (dilindungi RoleShell)
│   │   ├── layout.tsx
│   │   ├── page.tsx                 # Dashboard pembelajaran
│   │   ├── kursus/
│   │   │   ├── page.tsx
│   │   │   └── [courseId]/page.tsx  # Detail kursus
│   │   ├── belajar/[courseId]/page.tsx
│   │   ├── kuis/
│   │   │   ├── page.tsx
│   │   │   └── [quizId]/page.tsx    # Pengerjaan kuis
│   │   └── sertifikat/
│   │       ├── page.tsx
│   │       └── [courseId]/page.tsx  # Sertifikat & cetak
│   ├── admin/                       # Area admin (dilindungi RoleShell)
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── pengguna/page.tsx
│   │   ├── guru/page.tsx
│   │   ├── siswa/page.tsx
│   │   ├── kursus/page.tsx
│   │   └── aktivitas/page.tsx
│   ├── globals.css
│   ├── layout.tsx                   # Root layout, metadata, font
│   ├── not-found.tsx                # Halaman 404
│   ├── page.tsx                     # Pengalihan awal sesuai sesi
│   └── providers.tsx                # ToastProvider + LMSProvider
├── components/
│   ├── admin/
│   │   ├── AdminActivity.tsx
│   │   ├── AdminCourses.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── UserFormModal.tsx
│   │   └── UserManagement.tsx
│   ├── student/
│   │   ├── CertificateView.tsx
│   │   ├── StudentCertificateDetail.tsx
│   │   ├── StudentCertificates.tsx
│   │   ├── StudentCourseDetail.tsx
│   │   ├── StudentCourses.tsx
│   │   ├── StudentDashboard.tsx
│   │   ├── StudentLearning.tsx
│   │   ├── StudentQuizList.tsx
│   │   └── StudentQuizRunner.tsx
│   ├── teacher/
│   │   ├── LessonFormModal.tsx
│   │   ├── QuizBuilder.tsx
│   │   ├── TeacherCourseDetail.tsx
│   │   ├── TeacherCourses.tsx
│   │   ├── TeacherDashboard.tsx
│   │   ├── TeacherGrades.tsx
│   │   ├── TeacherMaterials.tsx
│   │   ├── TeacherProgress.tsx
│   │   ├── TeacherQuizzes.tsx
│   │   └── TeacherStudents.tsx
│   └── shared/
│       ├── ActivityIcon.tsx
│       ├── Avatar.tsx
│       ├── Badge.tsx
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── ConfirmDialog.tsx
│       ├── CourseCover.tsx
│       ├── CourseFormModal.tsx
│       ├── DashboardShell.tsx
│       ├── EmptyState.tsx
│       ├── FormControls.tsx
│       ├── Logo.tsx
│       ├── Modal.tsx
│       ├── Navbar.tsx
│       ├── PageHeader.tsx
│       ├── Progress.tsx
│       ├── RoleShell.tsx
│       ├── SearchInput.tsx
│       ├── Sidebar.tsx
│       ├── StatCard.tsx
│       ├── Toast.tsx
│       ├── charts.tsx
│       └── navigation.ts
├── context/
│   └── LMSContext.tsx               # State global, autentikasi demo, CRUD, Local Storage
├── lib/
│   ├── constants.ts                 # Label peran, warna kursus, akun demo, institusi
│   ├── seed.ts                      # Data awal realistis (15 pengguna, 7 kursus, 28 materi, 7 kuis)
│   ├── selectors.ts                 # Perhitungan progres, nilai, sertifikat, rekap
│   ├── types.ts                     # Tipe TypeScript
│   └── utils.ts                     # Format tanggal, CSV, timer, unduhan file, dll.
├── public/
│   └── favicon.svg
├── .env.example
├── .eslintrc.json
├── .gitignore
├── next.config.mjs
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

---

## 6. Cara Kerja Data (Local Storage)

| Kunci Local Storage | Isi |
| --- | --- |
| `binar_lms_data_v1` | Seluruh data LMS: `users`, `courses`, `lessons`, `quizzes`, `enrollments`, `progress`, `attempts`, `activities` |
| `binar_lms_session_v1` | ID pengguna yang sedang login |

- Data awal dibuat oleh `createSeedData()` di `lib/seed.ts` saat pertama kali aplikasi dibuka.
- Setiap perubahan (tambah/edit/hapus, menyelesaikan materi, mengumpulkan kuis, login/logout) langsung disimpan ke Local Storage melalui `LMSContext`.
- **Reset data:** klik **Reset data demo** di halaman login, atau hapus kunci `binar_lms_data_v1` dan `binar_lms_session_v1` melalui Developer Tools → Application → Local Storage.

### Aturan perhitungan penting
- **Progres kursus** = jumlah materi selesai ÷ total materi × 100%.
- **Nilai kuis** = (jawaban benar ÷ jumlah soal) × 100, dibulatkan ke bilangan bulat terdekat.
- **Lulus kuis** bila nilai terbaik ≥ KKM kuis.
- **Sertifikat layak** bila seluruh materi selesai (progres 100%) **dan** semua kuis kursus lulus. Nilai terbaik setiap kuis yang dipakai.
- **Predikat sertifikat:** rata-rata nilai terbaik ≥ 90 "Dengan Pujian", ≥ 80 "Sangat Baik", lainnya "Baik".

---

## 7. Alur Uji Cepat

1. **Guru:** login `guru@binar.com` → buka **Kursus Saya** → **Tambah Kursus** → isi dan simpan → buka **Materi** → tambahkan materi dengan lampiran simulasi → buka **Kuis** → **Buat Kuis** dengan beberapa soal → cek **Progres** dan **Nilai & Laporan**, lalu unduh CSV.
2. **Siswa:** login `siswa@binar.com` → **Kursus Saya** → ambil kursus dari katalog → **Lanjutkan Belajar** → tandai materi selesai → kerjakan kuis di **Kuis Saya** → lihat nilai otomatis dan pembahasan → buka **Sertifikat** untuk kursus yang sudah tuntas → **Cetak / Simpan PDF**.
3. **Admin:** login `admin@binar.com` → lihat dashboard → **Pengguna** untuk tambah/edit/hapus akun (akun sendiri, admin aktif terakhir, dan guru yang masih mengampu kursus dilindungi) → **Kursus** untuk publikasi/draft → **Aktivitas** untuk melihat dan mengunduh log.

---

## 8. Catatan Pengembangan

- Semua komponen yang memakai state, hook, atau API browser diberi direktif `'use client'`.
- Komponen bersama berada di `components/shared`, sedangkan komponen khusus peran berada di `components/teacher`, `components/student`, dan `components/admin`.
- Logika bisnis dan perhitungan murni dipisahkan di `lib/selectors.ts`; akses penyimpanan dan mutasi data dipusatkan di `context/LMSContext.tsx`.
- Untuk menjadikan aplikasi produksi, ganti `LMSContext` dengan API backend, pindahkan autentikasi ke server, gunakan hashing kata sandi, dan simpan file di object storage.
