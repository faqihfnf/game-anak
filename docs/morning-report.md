# Laporan pagi

Ketujuh game sudah bisa dimainkan di komputer, dan app jalan tanpa internet. Fase 0 sampai 5 ada di enam PR yang menunggu kamu merge. **Belum ada yang diuji di HP, tablet, atau dengan anak. App juga belum di-deploy, dan belum ada satu pun rekaman suara.**

## Yang butuh kamu

1. **Repo ini publik.** `faqihfnf/game-anak` sudah ada dan berstatus publik, padahal kamu meminta repo privat. Saya memakai yang ada dan tidak mengubah pengaturannya. Isinya tidak memuat rahasia atau data anak, tetapi semua commit terlihat umum. Ubah di GitHub: Settings → General → Danger Zone.
2. **Merge enam PR** sesuai urutan di bawah.
3. **Deploy.** Butuh login Cloudflare. Jalankan `pnpm run deploy` (bukan `pnpm deploy`, karena itu perintah bawaan pnpm).
4. **Periksa urutan goresan** di Telusuri. Saya memakainya tanpa persetujuanmu, sesuai arahan sesi ini.
5. **Rekaman suara**, terutama 12 huruf hijaiyah. Daftarnya di `docs/recording-list.md`.

## PR dan urutan merge

| Urutan | PR | Isi | Bergantung pada |
|---|---|---|---|
| 1 | [#1](https://github.com/faqihfnf/game-anak/pull/1) | Fase 0: fondasi, tema, beranda | - |
| 2 | [#2](https://github.com/faqihfnf/game-anak/pull/2) | Fase 1: Sambung titik, Cocokkan | #1 |
| 3 | [#3](https://github.com/faqihfnf/game-anak/pull/3) | Fase 2: Dengar pilih, Urutkan | #2 |
| 4 | [#4](https://github.com/faqihfnf/game-anak/pull/4) | Fase 3: Lanjutkan pola, Hijaiyah | #3 |
| 5 | [#5](https://github.com/faqihfnf/game-anak/pull/5) | Fase 4: Telusuri | #4 |
| 6 | [#6](https://github.com/faqihfnf/game-anak/pull/6) | Fase 5: profil anak, luring, laporan ini | #5 |

Pakai **Create a merge commit**, bukan squash atau rebase. Branch-nya bertumpuk, jadi squash akan memunculkan konflik di PR berikutnya. Setelah satu PR di-merge, diff PR berikutnya menyusut dengan sendirinya.

## Status tiap fase

| Fase | Kode | Syarat selesai di plan.md |
|---|---|---|
| 0 Fondasi | Selesai | **Belum:** beranda belum punya URL Cloudflare |
| 1 Sambung titik, Cocokkan | Selesai | **Belum:** perlu dicoba di HP dan tablet asli |
| 2 Dengar pilih, Urutkan | Selesai | **Belum:** perlu dimainkan anak, dengan dan tanpa suara |
| 3 Pola, Hijaiyah | Selesai | Terpenuhi. Level dengar hijaiyah tersembunyi menunggu rekaman |
| 4 Telusuri | Selesai | **Belum:** perlu ditelusuri dengan jari |
| 5 Profil, luring | Selesai, tanpa rekaman | **Belum:** perlu dipasang di layar utama perangkat asli |
| 6 Sinkron | Tidak dikerjakan | - |

## Yang sudah diperiksa

- Lint, typecheck, 134 unit test, dan build bersih di branch terakhir.
- Setiap game dimainkan sampai selesai di Chrome otomatis, ukuran 390x700. Tampilan tablet 1180x820 juga diperiksa, dan dibandingkan dengan `docs/design/screens`.
- Mode luring diuji dengan server dimatikan, dan pembaruan versi diuji dengan dua build. Progres bertahan di keduanya.

## Yang belum diuji

- Perangkat asli, Safari, iPhone, dan iPad. Semua uji memakai Chrome di Windows.
- Bunyi yang sebenarnya. Suara Indonesia diuji dengan tiruan, jadi belum ada yang mendengar pengucapannya.
- Toleransi Telusuri dengan jari anak. Baru diuji dengan gerakan buatan.
- Deploy ke Cloudflare. Yang terbukti hanya build dan preview lokal.

## Keputusan yang saya ambil

Daftar lengkap beserta alasannya ada di `docs/progress.md`. Yang paling mungkin ingin kamu ubah:

- **vinext, bukan OpenNext.** Cloudflare kini menganjurkan vinext sebagai cara bawaan, dan build-nya terbukti jalan di komputer ini. Risikonya: vinext masih beta. `pnpm build:next` tetap bersih, jadi kembali ke OpenNext tidak mengubah kode game. Mode luring perlu disesuaikan bila itu terjadi, karena skripnya membaca hasil build vinext.
- **Layar istirahat tidak bisa dilewati** lewat bar level, tombol ulangi, atau pindah game. Di prototipe bisa.
- **"Selesai" di layar istirahat kembali ke beranda.** Di prototipe, tombol itu membuka level berikutnya.
- **Kemajuan di tengah gambar tidak disimpan**, karena bentuk data di `plan.md` tidak punya tempat untuk itu.
- **Di Urutkan, lima kartu disusun dua baris** supaya tetap besar. Ini sedikit berbeda dari rancangan.

## Menjalankan app

```
git switch phase-5-profiles-and-offline
pnpm install
pnpm build
pnpm preview          # http://localhost:3001, runtime Workers lokal
```

Dari HP atau tablet di Wi-Fi yang sama: jalankan `pnpm preview --host`, lalu buka alamat "Network" bertanda Wi-Fi yang muncul di terminal. Mode luring dan pemasangan ke layar utama tidak jalan lewat cara ini, karena keduanya butuh HTTPS. Untuk itu, deploy dulu.

Saat mengubah kode, pakai `pnpm dev` (http://localhost:3000). Bentuk goresan ada di http://localhost:3000/dev/glyphs.

## Daftar uji di HP dan tablet

**Semua game**

- [ ] Halaman tidak ikut bergulir saat jari menarik garis.
- [ ] Jari kedua atau telapak tangan tidak mengacaukan garis.
- [ ] Angka, huruf, dan petunjuk terdengar jelas dalam bahasa Indonesia.
- [ ] Buka alamat game langsung; petunjuk terdengar setelah sentuhan pertama.
- [ ] Putar tablet ke mendatar; papan di kiri, teks dan level di kanan, tidak ada yang terpotong.
- [ ] Tahan tombol orang tua 2 detik; menu tekan-lama browser tidak muncul.
- [ ] Setelah tiga level, layar istirahat muncul.

**Tiap game**

- [ ] Sambung titik: tarik cepat, tarik pelan, dan ketuk satu per satu.
- [ ] Cocokkan: tarik dari kiri, tarik dari kanan, dan dua ketukan.
- [ ] Dengar, pilih: matikan "Suara"; tulisan "Bacakan: ..." muncul dan level tetap bisa selesai.
- [ ] Urutkan: tarik kartu ke slot, dan ketuk kartu. Di level apel, anak bisa membedakan ukurannya.
- [ ] Lanjutkan pola: ucapan enam bentuk tidak terasa terlalu lama.
- [ ] Hijaiyah: titik pada ب ت ث terlihat jelas.
- [ ] Telusuri: coba 8 dan 3 dengan jari anak. Bila garis sering berhenti, naikkan `reach` dan `stray` di `lib/engines/trace.ts`.

**Setelah deploy**

- [ ] Pasang ke layar utama, nyalakan mode pesawat, lalu mainkan semua game.
- [ ] Tambah satu anak, pilih avatarnya di beranda; progres tiap anak terpisah.
- [ ] Deploy versi baru; progres tetap ada setelah app diperbarui.
