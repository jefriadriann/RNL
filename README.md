# PT Rimbang Nabolon Logistik

Aplikasi internal berbahasa Indonesia untuk tim trucking. React, Vite, Express, Node 24 dan PostgreSQL. Gunakan checkout ini langsung. Tidak perlu worktree tambahan.

## Ruang kerja lokal

- Jalankan `npm ci` lalu `npm run dev` di direktori RNL. Port standar 3000.
- Ketika layanan belum diatur, ruang kerja lokal dimulai dengan enam armada dan dua klien, tanpa akun pengguna, saldo, sopir, order atau transaksi contoh. Gunakan **Langkah awal** untuk mengisi data satu per satu. Kunci baru rnl-local-v2 terpisah dari rnl-example-v1. Data lama tidak dihapus atau diimpor.
- Data dan lampiran tersimpan di localStorage sesuai kuota browser. Tidak ada login, enkripsi aplikasi, sinkronisasi, atau pemulihan otomatis. Jangan gunakan perangkat bersama untuk catatan privat. Hindari data sensitif. Unduh salinan JSON melalui **Penyimpanan lokal** sebelum menghapus data situs. Simpan salinan tersebut secara aman. Impor JSON belum tersedia.
- `npm test` menjalankan pengujian domain dan PostgreSQL lokal lewat PGlite. `npm run browser` memakai Chromium dan pdftotext dengan server lokal berjalan. Tentukan CHROME bila Chromium tidak ada di /usr/bin/chromium. Jangan arahkan TEST_URL ke produksi.
- `npm run build` membuat dist. Untuk uji mode lokal hasil build tanpa konfigurasi jalankan `DEMO=1 npm start`. Untuk penggunaan perusahaan, hapus DEMO dan lengkapi konfigurasi di bawah.

## Database dan hak akses

Gunakan PostgreSQL privat dengan TLS terverifikasi. Jalankan `psql "$ADMIN_DATABASE_URL" -v ON_ERROR_STOP=1 -f schema.sql` memakai akun migrasi. Skema mengaktifkan dan memaksa RLS. Gunakan administrator tepercaya dengan BYPASSRLS hanya untuk provisioning dan backup. Buat role login aplikasi terpisah bernama rnl_app melalui penyedia database, tanpa SUPERUSER, kepemilikan tabel atau BYPASSRLS. Jalankan sebagai administrator setelah mengganti email contoh dengan alamat Google terverifikasi.

```sql
GRANT USAGE ON SCHEMA public TO rnl_app;
GRANT SELECT ON members TO rnl_app;
GRANT SELECT, UPDATE ON workspaces TO rnl_app;
GRANT SELECT, INSERT ON proofs TO rnl_app;
INSERT INTO workspaces(org) VALUES ('rnl') ON CONFLICT DO NOTHING;
INSERT INTO members(email,org,role) VALUES ('owner@example.com','rnl','owner');
```

Tambahkan pengguna lewat INSERT serupa dengan email huruf kecil. Satu email untuk satu organisasi. Owner dan admin dapat menulis semua modul. Operator dapat menulis order, rit, dan status baca. Reader hanya melihat. Semua anggota dapat membaca seluruh informasi dan bukti organisasi, termasuk informasi bank. Cabut akses dengan DELETE pada members. Jangan berikan akses SQL ke pengguna akhir. Server mengatur app.email dalam transaksi setelah validasi sesi. Hak akses diperiksa kembali setiap permintaan.

Satu dokumen JSONB per organisasi menyimpan master, transaksi, relasi ID dan audit. Penyimpanan mengambil lock FOR UPDATE dan menolak versi usang. Muat ulang jika ada konflik. Halaman tanpa dialog memeriksa pembaruan setiap 20 detik. Lampiran privat di tabel proofs diunduh lewat sesi terotorisasi. Format PDF, PNG, JPEG hingga 2 MB dengan pemeriksaan MIME dan awalan biner. Belum ada pemindaian malware. Model ini ditujukan untuk tim kecil. Uji ukuran data dan beban sebelum memperluas penggunaan.

## Login dan deploy

1. Di Google Cloud buat OAuth client tipe Web application. Atur origin HTTPS dan URI pengalihan persis `https://domain-anda/api/callback`. Untuk pengujian lokal gunakan `http://localhost:3000/api/callback`. Aktifkan consent screen dan masukkan pengguna penguji sesuai kebijakan organisasi.
2. Gunakan nama di .env.example. DATABASE_URL memakai rnl_app. GOOGLE_ID dan GOOGLE_SECRET berasal dari klien OAuth. ORIGIN adalah origin tanpa garis miring akhir. COOKIE_SECRET berupa rahasia acak minimal 32 karakter. Simpan pada secret manager server. Jangan memakai prefix VITE_. Sesi memakai cookie HttpOnly bertanda tangan selama 8 jam. Gunakan HTTPS di produksi.
3. Untuk konfigurasi lokal file .env, jalankan `node --env-file=.env server.js --prod` sesudah build. Pada hosting Node pasang variabel di runtime, jalankan `npm ci && npm run build` lalu `npm start`, arahkan reverse proxy HTTPS ke PORT. Server menolak startup produksi jika konfigurasi tidak lengkap kecuali mode lokal eksplisit. Jangan publikasikan server dev. Hosting statis saja tidak menjalankan API. Untuk Vercel impor jefriadriann/RNL dari GitHub dengan root proyek di direktori utama. vercel.json memilih Vite dan dist. Fungsi Node di api/ melayani Express. Pada Vercel tanpa kelima variabel layanan dan tanpa DEMO, build otomatis menggunakan penyimpanan browser terisolasi. DEMO=1 juga mengizinkan mode lokal saat konfigurasi belum lengkap. DEMO=0 mencegah mode lokal otomatis. Gangguan API produksi tidak mengaktifkan mode lokal. Deploy ulang setiap kali mengubah variabel. Untuk aplikasi internal hapus DEMO, isi kelima variabel .env.example dengan ORIGIN sesuai domain produksi, daftarkan callback Google dan lakukan redeploy. Gunakan URL pool PostgreSQL dan batasi koneksi sesuai kapasitas database.
4. Sebelum peluncuran uji akun owner, operator dan akun tak terdaftar, dua browser dengan perubahan bersamaan, serta akses bukti antarorganisasi pada layanan sebenarnya.
5. Buat backup terenkripsi harian memakai `pg_dump -Fc "$ADMIN_DATABASE_URL" -f rnl.dump` di luar folder aplikasi. Uji berkala `pg_restore --no-owner --exit-on-error -d "$RESTORE_DATABASE_URL" rnl.dump` ke database kosong terisolasi. Periksa kebijakan, role, saldo, jumlah dokumen dan lampiran sebelum mengalihkan akses.

## Alur operasional

- Organisasi kosong mendapat enam nopol berstatus Belum diatur serta CCIS dan PT Giant Transporter Indonesia. Tambahkan master lain satu per satu. Tidak ada impor otomatis dari dokumen contoh. Lengkapi identitas, NPWP, alamat dan instruksi bank di Pengaturan. Tinjau rekening dan pilih Ya setelah diverifikasi. Tambahkan akun kas dengan tanggal dan saldo awal. Saldo awal dikunci.
- Lengkapi klien, tarif berkala, sopir dan kendaraan. Buat order, buka detail dan pilih Tambah Rit. Catat satu baris kontainer/DO per rit, gunakan rit tambahan pada order yang sama untuk kontainer lain. Isi tarif sesuai kesepakatan.
- Pilih rit dengan sopir di Uang Jalan. Status Diberikan mencatat kas keluar. Saat penyelesaian pilih Selesai, isi biaya aktual dan tanggal. Selisih otomatis dicatat sebagai pengembalian atau tambahan. Biaya laporan mengikuti rincian aktual. Tambahkan bukti dari detail. Koreksi transaksi kas manual membuat mutasi balik. Jangan input pembayaran atau uang jalan kedua kali sebagai transaksi manual.
- Buat invoice dengan memilih klien dan rit selesai. Kurangi kuantitas untuk tagihan parsial. Baris manual wajib beralasan. Pilih profil Terracon hanya jika sesuai instruksi. Tinjau tujuan, alamat administrasi, rekening, pajak dan tanggal. Persentase dihitung sampai dua desimal, nilai pajak dibulatkan ke rupiah. PPh mengurangi tagihan tanpa mutasi kas. Pratinjau bukan faktur pajak resmi.
- Simpan draft atau terbitkan setelah pemeriksaan. Gunakan Cetak / Simpan PDF dan pilih A4. Invoice terbit menyimpan snapshot dan terkunci. Pembatalan memerlukan alasan dan hanya tersedia sebelum pembayaran. Catat setiap pembayaran dengan referensi unik dari detail. Kas masuk dan piutang berubah bersama.
- Dashboard awal memakai tujuh hari berdasarkan tanggal transaksi atau penerbitan. Indikator saldo adalah saldo akun sampai akhir periode. Pilih Semua Waktu untuk mencakup tagihan lama. Laporan menampilkan biaya berdasarkan tanggal pemberian dan margin sementara per rit. Filter armada menyertakan seluruh dokumen bila salah satu rit terkait cocok. Gunakan CSV untuk data terfilter.

## Batasan

Logo RNL dari media workbook cocok dengan gambar resmi yang diberikan. Logo Giant dari paket klien. Ilustrasi truk dibuat untuk antarmuka dan bukan dokumentasi armada. Dokumen sumber sensitif tidak disertakan. Profil perusahaan memakai logo tetap dan satu instruksi pembayaran aktif. Pengelolaan anggota melalui SQL. Belum ada tanda tangan digital, penggantian logo lewat UI, penjadwalan perawatan, transfer antar-akun khusus, rekonsiliasi otomatis, pengiriman email/WA, atau arsip PDF otomatis. Simpan PDF secara manual dan unggah sebagai lampiran bila diperlukan. Verifikasi pajak, rekening, keamanan, dan prosedur pemulihan sebelum pemakaian nyata.
