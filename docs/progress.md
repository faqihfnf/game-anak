# Progres

**Fase sekarang:** 1 (Fase 0 menunggu merge)

## Selesai

- Prototipe Sambung titik dan Cocokkan
- Rancangan layar ketujuh game
- Fase 0: fondasi, tema, konten level, beranda, build dan preview lokal Workers (belum deploy)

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

## Catatan uji dengan anak

| Tanggal | Game | Yang terlihat | Tindak lanjut |
|---|---|---|---|

## Catatan sesi

### 2026-12-31, Fase 0

- Belum deploy ke Cloudflare, jadi syarat "beranda terbuka lewat URL Cloudflare" belum terpenuhi. Butuh login: jalankan `pnpm build` lalu `pnpm run deploy`.
- Tampilan diperiksa di Chrome otomatis ukuran 390x700 dan 1180x820, belum di perangkat asli.
