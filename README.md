# RuangAjar

Aplikasi e-learning berbahasa Indonesia untuk sekolah dan perguruan tinggi. Siswa dan mahasiswa dapat mengumpulkan tugas dari beranda. Guru dan dosen dapat mengoreksi satu tugas untuk seluruh kelas secara berurutan.

## Fitur

| Peserta | Pengajar |
| --- | --- |
| Tenggat lintas kelas, pengiriman teks dan lampiran | Antrean koreksi per mata kuliah dan tugas |
| Kalender, presensi, materi dan forum | Rubrik, umpan balik dan perbandingan jawaban teks |
| Kuis dengan timer dan penyimpanan berkala | Bank soal, token, opsi SEB dan pengawasan kamera |
| Nilai pribadi dan komentar | Rekap per peserta, ekspor CSV dan unduhan ZIP |

Baca [panduan pengguna](PANDUAN.md) untuk alur kedua peran dan batasan sistem.

## Menjalankan demo lokal

Gunakan Node.js 22.18.0 dan npm. Dari direktori proyek, jalankan langkah berikut untuk instalasi pertama dengan basis data kosong.

```sh
npm ci
npm run build
npm run db:local
npm run dev -- --host 127.0.0.1 --port 5186
```

Buka [ruang demo lokal](http://127.0.0.1:5186/signin-with-chatgpt?return_to=/) dan gunakan foto profil untuk memilih peran. Untuk pemakaian berikutnya, cukup jalankan perintah terakhir. Jalankan migrasi awal satu kali saja per basis data kosong.

## Pemeriksaan kode

```sh
npm test
npm run typecheck
npm run build
```

GitHub Actions menjalankan pemeriksaan pada perubahan di cabang `main` dan pull request. Uji server memakai SQLite dalam memori. Cakupannya meliputi hak akses, pemisahan tugas dengan judul sama, penghitungan nilai, penguncian ujian serta validasi token dan konfigurasi SEB.

## Struktur proyek

| Lokasi | Isi |
| --- | --- |
| `app/Dashboard.jsx` | Beranda, kelas, tugas dan penilaian |
| `app/Exam.jsx` | Antarmuka peserta ujian |
| `app/api/route.js`, `lib/portal.js` | Autentikasi, pemeriksaan izin dan logika aplikasi |
| `db/`, `drizzle/` | Skema dan migrasi D1 |
| `worker/`, `vite.config.ts` | Vinext, React dan Cloudflare Workers |

## Hosting dan privasi

- Proyek memerlukan server untuk autentikasi, basis data D1 (`DB`) dan penyimpanan berkas R2 (`BUCKET`). GitHub Pages hanya menyajikan berkas statis dan tidak menjalankan layanan tersebut.
- Repositori ini berisi kode dan data demo fiktif. Konfigurasi hosting sengaja tidak memuat ID situs privat. Penerbitan ke Sites memerlukan pengaitan ke proyek dan penyiapan autentikasi yang sesuai. Push ke GitHub tidak mengubah situs aktif.
- Jangan membuka server pengembangan ke internet. Identitas lokal disimulasikan. Pada produksi hanya percayai identitas yang telah diverifikasi oleh layanan autentikasi situs.
- Jangan commit identitas peserta, data ujian asli, berkas pengumpulan, konfigurasi SEB, token, atau isi penyimpanan lokal.
- Kamera nonaktif secara bawaan. Periksa persetujuan, kebijakan institusi, perangkat SEB dan kapasitas server sebelum penggunaan resmi.
