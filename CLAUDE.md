# App Belajar Anak

App belajar berjenjang untuk anak usia 2–6 tahun, dipakai keluarga sendiri dulu. Pengguna pertama berusia 4 tahun. Nama app belum diputuskan; pakai `belajar` sebagai nama kerja.

## Baca dulu

- `docs/progress.md`: status terakhir. Baca di awal sesi, perbarui di akhir sesi.
- `docs/plan.md`: arsitektur, model data, dan fase.
- `docs/games.md`: aturan main dan daftar level ketujuh game.
- `docs/design/README.md`: peta layar dan aturan visual. Buka PNG terkait sebelum membangun sebuah layar.
- `docs/prototype/index.html`: dua game yang sudah jalan (Sambung titik, Cocokkan). Ini acuan **perilaku**.

## Stack

Next.js (App Router, TypeScript strict), Tailwind CSS, pnpm, deploy ke Cloudflare Workers. Neon Postgres + Drizzle ORM baru dipasang di Fase 6. Jangan memasangnya lebih awal.

## Aturan kode

- Nama folder, file, fungsi, variabel, dan komentar berbahasa Inggris. Semua teks yang tampil di layar berbahasa Indonesia.
- Tiap folder route punya `_components` dan, bila perlu, `_actions`.
  - Komponen: `comp.<fitur>-<nama>.tsx`
  - Action: `action.<fitur>.ts`
  - Yang dipakai di dua route atau lebih pindah ke folder global `components/` atau `actions/`.
- Konten terpisah dari kode. Menambah level berarti menambah data di `content/`, bukan mengubah engine.
- Logika permainan berupa fungsi murni di `lib/engines/` dan punya unit test. Komponen hanya menggambar dan meneruskan input.
- Jangan pakai `fs`, `path`, `Buffer`, atau library native di jalur request, supaya aman di Workers.
- Jangan menambah dependency tanpa menyebut alasannya.

## Aturan produk (jangan dilanggar)

1. Anak belum bisa membaca. Setiap instruksi harus dipahami lewat suara, gambar, atau gerak. Teks hanya untuk pendamping.
2. Jawaban salah tidak dihukum: tidak ada nyawa, skor turun, bunyi gagal, atau tanda silang. Goyangkan elemen terkait, lalu ucapkan petunjuk.
3. Tidak ada iklan, streak, hitung mundur, hadiah harian, notifikasi, atau tautan keluar.
4. Setelah tiga level selesai dalam satu sesi, tampilkan layar istirahat.
5. Setiap gerakan tarik punya alternatif ketuk, kecuali Telusuri.
6. Target sentuh minimal 44 px, dengan area tangkap lebih besar dari gambarnya.
7. Warna tidak boleh menjadi satu-satunya pembeda jawaban, kecuali di level yang memang mengajarkan warna.
8. Data anak hanya nama panggilan dan avatar. Jangan simpan tanggal lahir, foto, atau lokasi.

## Cara kerja

- Kerjakan satu fase per sesi. Tunjukkan rencana file sebelum menulis kode.
- Ikuti alur Git di bawah untuk setiap fase.
- Sebelum menyatakan fase selesai: lint, typecheck, test, dan build bersih, lalu perbarui `docs/progress.md`.
- Jika ada perintah interaktif, login, atau kredensial, berhenti dan minta saya menjalankannya. Jangan tampilkan isi file `.env`.

## Alur Git

1. Setiap fase punya branch sendiri dari `main` terbaru: `phase-<nomor>-<nama>`, misalnya `phase-1-port-two-games`. Jangan pernah commit atau push langsung ke `main`.
2. Sebelum mulai, pastikan PR fase sebelumnya sudah di-merge. Bila belum, berhenti dan beri tahu saya.
3. Commit sesering mungkin: satu perubahan kecil yang utuh, satu commit. Contohnya satu fungsi beserta test-nya, satu komponen, satu kelompok konten, satu perbaikan, atau satu pembaruan dokumen. Jangan menumpuk pekerjaan lalu commit sekali di akhir.
4. Setiap commit harus berisi perubahan nyata dan tidak merusak build. Jangan membuat commit kosong atau memecah perubahan tanpa arti.
5. Pesan commit berbahasa Inggris dengan format Conventional Commits, misalnya `feat(match): lock matched pairs` atau `test(order): cover descending levels`.
6. Push branch secara berkala, minimal setiap satu bagian fase selesai.
7. Setelah fase selesai dan semua pengecekan bersih, buat PR ke `main` dengan `gh pr create`. Isi PR: ringkasan, cara menguji, tangkapan layar bila ada perubahan tampilan, dan hal yang belum selesai.
8. **Saya yang me-merge.** Jangan merge PR, jangan aktifkan auto-merge, dan jangan hapus branch. Setelah PR dibuat, berikan tautannya lalu berhenti.
9. Jangan squash, amend, rebase, atau force-push commit yang sudah di-push.
10. Pakai identitas Git yang sudah terpasang di komputer saya. Jangan mengubah `user.name` atau `user.email`.
