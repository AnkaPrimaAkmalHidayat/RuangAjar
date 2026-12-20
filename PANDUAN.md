# RuangAjar

Portal belajar untuk satu kelompok per ruang. Semua waktu memakai WIB. Akun pengajar mengelola seluruh kelas di ruangnya. Buat ruang terpisah bagi kelompok peserta berbeda.

## Mulai dalam mode demo

1. Klik foto profil di kanan atas. Pilih Perguruan Tinggi atau Sekolah, lalu pilih Mahasiswa, Siswa, Dosen, atau Guru.
2. Di **Beranda → Tenggat Tugas**, pilih tugas untuk membaca instruksi. Isi jawaban atau unggah satu berkas hingga 10 MB. Pilih **Kumpulkan tugas**. Periksa tab **Dikumpulkan** untuk melihat waktu kirim, memperbarui jawaban selama masih dibuka, dan membaca umpan balik.
3. Ganti ke peran pengajar di ruang demo yang sama. Buka tugas dan pilih nama pengirim. Beri nilai 0–100 untuk tiap kriteria. Nilai akhir memakai rata-rata berbobot sama. Persentase kemiripan memakai kecocokan kelompok tiga kata antarjawaban teks untuk tugas yang sama. Tinjau jawaban asli. Berkas dan internet tidak dipindai.
4. Uji kuis contoh di **Ujian**. Gunakan nomor demo yang tampil pada kolom identitas. Percobaan hanya satu kali per akun peserta di setiap ujian. Gunakan kembali soal dari bank soal untuk sesi baru.

## Koreksi tugas per mata kuliah

1. Pilih profil **Dosen** atau **Guru** di ruang demo. Di **Ruang mengajar**, pilih mata kuliah atau mata pelajaran. Angka pada menu **Koreksi tugas** menunjukkan berapa jawaban yang perlu dinilai. Antrean di beranda membuka tugas tertentu secara langsung.
2. Pada halaman mata kuliah, setiap baris menunjukkan satu tugas beserta tenggat, jumlah pengumpulan dan jumlah peserta yang belum mengirim. Pilih **Buat tugas** untuk menerbitkan tugas baru dengan kelas tersebut sudah dipilih.
3. Klik judul tugas atau **Koreksi**. Saring daftar dengan **Perlu dinilai**, **Dinilai**, **Belum kirim** atau **Terlambat**. Cari peserta berdasarkan nama, NIS atau NIM. Teks dan lampiran yang muncul sesuai dengan peserta dan tugas yang dipilih.
4. Isi setiap kriteria, tulis masukan, lalu pilih **Simpan & lanjut** untuk berpindah ke jawaban lain yang belum dinilai dalam daftar yang sama. Jika tersisa satu jawaban, pilih **Simpan nilai**. Draf bisa ditinjau kembali saat berganti peserta di tugas yang sama. Simpan sebelum berpindah halaman atau tugas. Pilih nilai yang sudah masuk untuk memperbaikinya.
5. **Unduh jawaban ZIP** dari halaman mata kuliah untuk seluruh tugas atau dari halaman koreksi untuk satu tugas. Arsip dipisah per tugas dan peserta. Batas total lampiran sekali unduh adalah 100 MB.
6. **Rekap nilai** menampilkan peserta per baris, dengan tugas dan ujian pada kolom tersendiri. Pilih mata kuliah di atas tabel, lalu **Unduh CSV** untuk data yang terlihat sesuai pencarian. **Rekap CSV** di halaman satu tugas juga memuat waktu pengiriman, nilai setiap kriteria dan komentar untuk semua peserta.

Peserta aktif dalam satu ruang mengikuti semua mata kuliah di ruang itu. Gunakan ruang terpisah untuk rombongan belajar berbeda. Contoh jawaban tambahan hanya tersedia di ruang demo.

## Kelompok belajar

- Situs privat hanya dapat dibuka pemilik sampai akses situs diberikan kepada peserta. Gunakan akun terpisah. Kode ruang tidak memberikan izin masuk ke situs.
- Buka profil, pilih **Buat ruang**, tentukan nama dan jenjang. Buat kelas melalui **Kelas Saya**. Masukkan nama pengajar. Kode ruang tersedia melalui **Pengaturan**.
- Peserta memilih **Gabung** dari profil. Masukkan kode ruang, nama, dan nomor induk. Pengajar memeriksa data berdasarkan daftar resmi dan menyetujui peserta di Pengaturan. Peserta memilih Gabung kembali dengan kode sama. Di perangkat baru, gunakan akun dan kode yang sama.
- **Kelas Saya** memuat materi dan pertemuan. Buat pertemuan melalui **Kalender** dengan waktu dan tautan HTTPS opsional menuju layanan video sekolah. Peserta mengisi presensi selama kelas berjalan.
- **Tugas** memuat formulir pembuatan tugas beserta tenggat, lampiran, kriteria, dan kebijakan keterlambatan. Pilih notifikasi lonceng untuk pengingat di dalam aplikasi. Gunakan **Nilai** untuk melihat rekap dan mengunduh CSV.
- **Asisten AI** mencoba model LanguageModel lokal yang sudah tersedia di browser. Jika tidak tersedia atau bahasa tidak didukung, aplikasi mencocokkan kata kunci dengan materi atau mengurutkan tugas. Tidak ada layanan AI berbayar yang dikonfigurasi.

## Pelaksanaan ujian

1. Pengajar memilih **Ujian → Buat ujian**. Isi waktu buka dan tutup, durasi, token, ambang penguncian, serta soal dengan empat pilihan dan satu jawaban benar. Bagikan token melalui kanal resmi sekolah. Ujian yang diterbitkan masuk bank soal.
2. Untuk SEB, instal Safe Exam Browser pada perangkat ujian. Siapkan profil dengan alamat awal berupa URL akar situs, izinkan alur masuk yang diperlukan, lalu atur perlindungan konfigurasi serta pembatasan aplikasi di SEB. Simpan profil .seb, salin Config Key ke formulir ujian dan bagikan berkas .seb terlindungi secara terpisah. Perbarui kunci jika profil berubah. Sistem memeriksa Config Key pada permintaan ujian melalui header atau JavaScript API. Uji akses situs privat dari SEB sebelum hari ujian. Lihat [dokumentasi resmi](https://safeexambrowser.org/developer/seb-config-key.html).
3. Kamera nonaktif secara bawaan. Bila diwajibkan pengajar, peserta harus menyetujui dan memberi izin browser. Aplikasi mengirim gambar JPEG 240 × 180 setiap enam detik tanpa audio. Pengajar melihat gambar terakhir saat memantau. Gambar kedaluwarsa setelah maksimum 15 detik. Baris kedaluwarsa dihapus ketika ada pembacaan atau pemantauan berikutnya. Pengumpulan normal menghapus gambar. Periksa kebijakan cadangan penyedia dan izin institusi sebelum mengaktifkan kamera, terutama untuk peserta di bawah umur. Sediakan jalur alternatif.
4. Peserta memakai NIS atau NIM yang disetujui dan token, lalu tetap di tab yang sama. Satu sesi dibatasi dengan identitas sesi browser, tanpa pengenalan wajah atau pengikatan perangkat keras. Gunakan laptop yang mendukung layar penuh. Jangan menutup tab. Muat ulang di tab yang sama bila perlu.
5. Pengajar memilih **Pantau ujian**. Data diperbarui setiap empat detik. Perpindahan fokus, keluar layar penuh, dan percobaan salin-tempel dapat tercatat. Kendala koneksi atau izin perangkat dapat memicu peringatan. Periksa log, lalu buka kunci jika diperlukan. Timer tetap berjalan. Catatan tidak otomatis mengurangi nilai.
6. Jawaban dikirim ke server saat dipilih dan disinkronkan berkala. Setelah waktu habis, server menolak perubahan dan menghitung nilai dari jawaban tersimpan pada permintaan berikutnya. Periksa indikator penyimpanan. Koneksi terputus dapat menyebabkan jawaban terakhir belum tersimpan.

## Batas penggunaan

Versi ini untuk uji coba terbatas. Aplikasi web biasa tidak dapat memblokir seluruh aplikasi lain atau perangkat kedua. Identitas diperiksa menggunakan akun situs, persetujuan daftar peserta, dan nomor induk. Sebelum ujian resmi, lakukan simulasi multiakun, uji beban, perangkat SEB dan kamera, serta telaah privasi. Satu ruang menyimpan maksimum sekitar 1,8 MB data terstruktur, di luar lampiran. Sebelum pemakaian berskala besar, pisahkan data per peserta, siapkan kebijakan penghapusan berkas dan pemulihan sesi serta audit keamanan.

## Menjalankan kode sumber

Gunakan Node.js 22.18 atau lebih baru. Buka terminal di folder proyek setelah ekstraksi. Lingkungan lokal memakai identitas simulasi dan penyimpanan terpisah dari situs privat.

1. Jalankan `npm ci`, lalu `npm run build`.
2. Untuk basis data lokal baru, jalankan satu kali `node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_glamorous_sasquatch.sql`.
3. Jalankan `npm run dev -- --host 127.0.0.1 --port 5186`. Buka [demo lokal](http://127.0.0.1:5186/signin-with-chatgpt?return_to=/).
4. Jalankan `node test.mjs` untuk uji server dengan data sementara. Logika aplikasi berada di app/Dashboard.jsx, app/Exam.jsx, app/globals.css, app/api/route.js dan lib/portal.js. Penyimpanan produksi memakai D1 dan R2, dengan identitas masuk dari Sites. Jangan membuka server pengembangan ke jaringan umum.
