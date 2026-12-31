# Progres

**Fase sekarang:** 3 (Fase 0 sampai 2 menunggu merge)

## Selesai

- Prototipe Sambung titik dan Cocokkan
- Rancangan layar ketujuh game
- Fase 0: fondasi, tema, konten level, beranda, build dan preview lokal Workers (belum deploy)
- Fase 1: Sambung titik, Cocokkan, audio, penyimpanan, layar istirahat, halaman orang tua (belum diuji di perangkat asli)
- Fase 2: Dengar pilih, Urutkan (belum diuji di perangkat asli)

## Perlu keputusan

- Nama app dan subdomain
- Siapa yang merekam suara Indonesia dan hijaiyah
- Repo GitHub `game-anak` berstatus **publik**. Kalau maunya privat, ubah sendiri di pengaturan repo.

## Keputusan yang diambil

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-12-31 | Adapter: vinext, bukan `@opennextjs/cloudflare` | Dokumentasi Cloudflare (diperbarui 5 Nov 2026) menganjurkan vinext sebagai cara bawaan. Build dan preview lokal Workers terbukti jalan di komputer ini. OpenNext menyatakan dukungan Windows tidak dijamin. Risiko: vinext masih beta, jadi `pnpm build:next` ikut dijaga hijau supaya bisa kembali ke OpenNext tanpa mengubah kode app. |
| 2026-12-31 | Perintah `cf` dan `cloudflare.config.ts`, bukan `wrangler.jsonc` | Itu bawaan `vinext init` saat ini. |
| 2026-12-31 | Font Baloo 2 dan Amiri disimpan di `public/fonts` | Tidak memanggil Google saat dipakai, dan siap untuk mode luring di Fase 5. |
| 2026-12-31 | TypeScript 6 dan ESLint 9, bukan versi terbaru | `typescript-eslint` baru mendukung TypeScript di bawah 6.1, dan `eslint-config-next` dipasang dengan ESLint 9. |
| 2026-12-31 | Level punya `name`, dan pola punya `members`, di luar tipe di plan.md | `name` untuk pembaca layar dan pendamping. `members` menentukan bentuk A, B, C tanpa mengubah engine. |
| 2026-12-31 | Kontrak engine ditambah `intro`, efek dan event `timer`, serta `caption` dan `done` di state | `intro` mengucapkan petunjuk pembuka (anak belum bisa membaca). `timer` menjaga jeda antarsoal tetap berada di fungsi murni. |
| 2026-12-31 | Satu kalimat memakai satu suara | Bila hanya sebagian kata yang ada rekamannya, seluruh kalimat dibaca suara perangkat. Hijaiyah dikecualikan: rekaman atau diam. |
| 2026-12-31 | Layar istirahat juga muncul bila anak memilih level lewat bar, tombol ulangi, atau game lain | Di prototipe, layar ini bisa dilewati lewat bar level. |
| 2026-12-31 | "Selesai" di layar istirahat kembali ke beranda | Di prototipe, kedua tombol sama-sama membuka level berikutnya. |
| 2026-12-31 | Kemajuan di tengah gambar tidak disimpan | `SavedState` di plan.md tidak punya tempat untuk itu. Game terbuka di level pertama yang belum selesai. |
| 2026-12-31 | Hapus progres meminta konfirmasi | Tindakan ini tidak bisa dibatalkan. |
| 2026-12-31 | Soal Dengar pilih hanya menyebut nama ("tiga"), tanpa "Cari" | Kalimat terpendek paling mudah ditangkap anak, dan cukup satu rekaman per soal. |
| 2026-12-31 | Kartu Urutkan punya tempat asal tetap; lima kartu disusun dua baris | Kartu yang salah selalu kembali ke tempat yang sama, dan ukurannya tetap besar untuk jari anak. Di rancangan, kartu tampak ditata ulang. |
| 2026-12-31 | Kartu yang dilepas di luar daerah slot kembali tanpa petunjuk | Itu belum menjawab, jadi tidak dianggap salah. |

## Catatan uji dengan anak

| Tanggal | Game | Yang terlihat | Tindak lanjut |
|---|---|---|---|

## Catatan sesi

### 2026-12-31, Fase 0

- Belum deploy ke Cloudflare, jadi syarat "beranda terbuka lewat URL Cloudflare" belum terpenuhi. Butuh login: jalankan `pnpm build` lalu `pnpm run deploy`.
- Tampilan diperiksa di Chrome otomatis ukuran 390x700 dan 1180x820, belum di perangkat asli.

### 2026-12-31, Fase 1

- Diuji di Chrome otomatis: tarik, ketuk, keyboard, ketukan salah, jari kedua, istirahat setelah tiga level, muat ulang, dan suara dimatikan. Ukuran layar: 390x700, 1180x820, 320x568, 844x390, 768x1024, 1024x600.
- Suara diuji dengan tiruan `speechSynthesis`. Bunyi aslinya belum didengar siapa pun.

Uji di HP dan tablet asli:

1. Tarik garis cepat dan pelan di Sambung titik; garis harus mengikuti jari tanpa menggulir halaman.
2. Letakkan telapak atau jari kedua saat menarik; garis tidak boleh meloncat.
3. Buka langsung alamat game lalu sentuh papan; suara pembuka harus terdengar setelah sentuhan pertama.
4. Dengarkan nama angka dan huruf dalam suara Indonesia bawaan perangkat.
5. Tahan tombol orang tua 2 detik di layar sentuh; menu tekan-lama browser tidak boleh muncul.
6. Putar tablet saat bermain; papan harus pindah ke kiri tanpa terpotong.

### 2026-12-31, Fase 2

- Diuji di Chrome otomatis dengan suara Indonesia tiruan dan tanpa suara Indonesia. Tanpa suara, baris "Bacakan: tiga" muncul dan level bisa selesai.
- Jeda antarsoal terbukti batal saat pindah level.

Uji di HP dan tablet asli:

1. Dengar pilih: soal terdengar tiap kali muncul, dan tombol pengeras suara mengulanginya.
2. Matikan "Suara" di pengaturan; baris "Bacakan: ..." harus muncul.
3. Urutkan: tarik kartu cepat ke slot, dan ketuk kartu tanpa menarik.
4. Level apel: apakah anak bisa membedakan keempat ukuran tanpa bantuan.
