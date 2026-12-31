# Sinkron antarperangkat

Tanpa langkah di bawah, app tetap jalan penuh di satu perangkat.

## Menyiapkan

1. Buat proyek di [Neon](https://neon.tech), lalu salin alamat koneksinya.
2. Salin `.env.example` menjadi `.env` dan isi `DATABASE_URL`. File ini diabaikan Git.
3. `pnpm db:migrate` membuat tabel. Aman diulang.
4. `pnpm family:create` membuat akun keluarga. Kata sandi minimal 12 karakter. Jalankan lagi dengan nama yang sama untuk mengganti kata sandi; semua perangkat lalu perlu masuk ulang.
5. Buka halaman orang tua di tiap perangkat, lalu pilih **Masuk**. Cukup sekali per perangkat.

Login butuh HTTPS atau `localhost`, karena cookie-nya `Secure`. Lewat alamat Wi-Fi biasa (`http://192...`), login tidak akan tersimpan.

## Saat deploy

Simpan alamat database sebagai rahasia Worker: `pnpm exec wrangler secret put DATABASE_URL`.

OpenNext juga menyalin isi `.env` di komputer yang mem-build ke kode server Worker. Isinya tidak masuk ke berkas yang diunduh browser, tetapi jangan bagikan folder `.open-next/`.

## Aturan gabung

| Kejadian | Hasil |
|---|---|
| Dua perangkat menyelesaikan level berbeda | Semua level dipertahankan |
| Progres dihapus di satu perangkat | Terhapus di semua. Level yang selesai sebelum itu diabaikan, walau baru dikirim belakangan |
| Level dimainkan lagi setelah dihapus | Dihitung lagi |
| Nama atau gambar diubah di dua perangkat | Perubahan terakhir yang dipakai |
| Anak dihapus di satu perangkat | Hilang di semua. Nama dan progresnya dihapus dari server |
| Kedua perangkat sudah punya anak sebelum masuk | Keduanya dipertahankan. Hapus salah satu bila itu anak yang sama |

Urutan kejadian memakai jam perangkat. Bila jam dua perangkat berbeda jauh, hasil "sebelum" dan "sesudah" penghapusan bisa meleset sebesar selisihnya.

## Mengubah skema

Ubah `lib/db/schema.ts`, jalankan `pnpm db:generate`, periksa SQL baru di `drizzle/`, lalu `pnpm db:migrate`.
