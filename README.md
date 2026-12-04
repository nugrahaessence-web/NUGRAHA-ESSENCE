# NUGRAHA ESSENCE — Website

Website katalog parfum responsif dengan identitas hitam-emas, halaman koleksi produk, tombol WhatsApp, SEO dasar, favicon, serta dashboard admin untuk menambah, mengedit, dan menghapus produk.

## Isi website
- `index.html` — seluruh halaman website.
- `style.css` — desain responsif desktop dan ponsel.
- `app.js` — katalog produk, login admin, dan pengelolaan produk.
- `config.js` — konfigurasi koneksi Supabase.
- `supabase-setup.sql` — tabel, keamanan RLS, dan penyimpanan foto.
- `assets/` — logo, logo jaminan keaslian, favicon.

## Agar katalog bisa dikelola dari website (perlu satu kali setup)
GitHub Pages hanya meng-host file statis. Data produk dan login admin disimpan melalui Supabase agar perubahan produk tetap tersimpan dan terlihat oleh pengunjung lain.

1. Buat project gratis di https://supabase.com.
2. Buka **SQL Editor**, tempel seluruh isi `supabase-setup.sql`, lalu jalankan.
3. Di Supabase, buka **Authentication → Users**, tambahkan user admin menggunakan email dan password yang Anda tentukan. Jika perlu, nonaktifkan public sign-up di Authentication settings.
4. Ganti `admin@domainanda.com` pada `supabase-setup.sql` dengan email admin tersebut, lalu jalankan ulang SQL.
5. Buka **Project Settings → API**. Salin Project URL dan anon/publishable key ke `config.js`. Isi `adminEmail` dengan email admin yang sama.
6. Jangan pernah memasukkan `service_role` key ke `config.js` atau file publik.

## Publikasikan ke GitHub Pages
1. Buat repository baru di GitHub, misalnya `nugraha-essence`.
2. Upload semua file dan folder dari paket ini ke root repository (pastikan `index.html` berada di root).
3. Buka **Settings → Pages**.
4. Pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu Save.
5. Tunggu proses deploy selesai. GitHub akan memberikan alamat website `https://USERNAME.github.io/nugraha-essence/`.

## Mengelola produk
- Buka website yang sudah online.
- Klik **Login Admin**, lalu masuk dengan akun yang dibuat di Supabase.
- Tambahkan nama, harga (opsional), deskripsi, dan foto produk.
- Produk akan muncul di bagian **Our Collection** dan tersimpan di database.
- Gunakan tombol Edit atau Hapus di dashboard admin untuk mengelola katalog.

## SEO dan Google
Website sudah memiliki title, meta description, Open Graph, struktur HTML semantik, dan robots index/follow. Ini membantu mesin pencari memahami website, tetapi tidak menjamin langsung muncul di Google. Setelah memakai domain final:
- Ganti/isi canonical URL dan sitemap.xml sesuai domain final jika diperlukan.
- Tambahkan domain ke Google Search Console dan kirim sitemap.
- Pastikan website publik dapat diakses dan tidak memblokir crawler.

## Catatan sebelum online
- Periksa nomor WhatsApp di `index.html` (saat ini menggunakan nomor yang diberikan).
- Ganti URL/identitas admin di `config.js` dan `supabase-setup.sql`.
- Nama domain dan username GitHub perlu diisi sesuai akun Anda.
