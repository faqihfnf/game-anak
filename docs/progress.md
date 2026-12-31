# Progres

**Fase sekarang:** Fase 6 selesai ditulis di branch `phase-6-sync` dan menunggu merge. Belum pernah dijalankan di database Neon asli; langkahnya ada di `docs/sync.md`.

## Selesai

- Prototipe Sambung titik dan Cocokkan
- Rancangan layar ketujuh game
- Fase 0: fondasi, tema, konten level, beranda, build dan preview lokal Workers (belum deploy)
- Fase 1: Sambung titik, Cocokkan, audio, penyimpanan, layar istirahat, halaman orang tua (belum diuji di perangkat asli)
- Fase 2: Dengar pilih, Urutkan (belum diuji di perangkat asli)
- Fase 3: Lanjutkan pola, Hijaiyah cocokkan (belum diuji di perangkat asli). Level dengar hijaiyah tersembunyi menunggu rekaman.
- Fase 4: Telusuri, 19 bentuk (belum diuji dengan jari sungguhan)
- Fase 5: profil anak dan mode luring (belum dipasang di perangkat asli). Rekaman suara belum ada satu pun.
- Adapter Cloudflare dipindah ke OpenNext
- Fase 6: akun keluarga dan sinkron antarperangkat (diuji dengan Postgres lokal, belum dengan Neon atau perangkat asli)
- Daftar rekaman: `docs/recording-list.md`

## Perlu keputusan

- Nama app dan subdomain
- Bentuk dan urutan goresan di Telusuri: cocokkan dengan cara sekolah anak. Jalankan `pnpm dev`, buka http://localhost:3000/dev/glyphs
- Siapa yang merekam suara Indonesia dan hijaiyah
- Repo GitHub `game-anak` berstatus **publik**. Kalau maunya privat, ubah sendiri di pengaturan repo.

## Keputusan yang diambil

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-12-31 | *(Diganti, lihat baris OpenNext di bawah)* Adapter: vinext, bukan `@opennextjs/cloudflare` | Dokumentasi Cloudflare (diperbarui 5 Nov 2026) menganjurkan vinext sebagai cara bawaan. Build dan preview lokal Workers terbukti jalan di komputer ini. OpenNext menyatakan dukungan Windows tidak dijamin. Risiko: vinext masih beta, jadi `pnpm build:next` ikut dijaga hijau supaya bisa kembali ke OpenNext tanpa mengubah kode app. |
| 2026-12-31 | *(Diganti)* Perintah `cf` dan `cloudflare.config.ts`, bukan `wrangler.jsonc` | Itu bawaan `vinext init` saat ini. |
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
| 2026-12-31 | Pola selalu dimulai dari awal unit; yang ditukar tiap soal adalah bentuk yang menjadi A, B, C | Dengan lima elemen terlihat, tanpa penukaran jawabannya selalu bentuk yang sama. |
| 2026-12-31 | Soal pola berikutnya menunggu pola selesai diucapkan (batas 9 detik) | Jeda tetap 0,7 detik akan memotong ucapan enam elemen. Batasnya ada supaya game tidak macet di perangkat yang tidak melaporkan akhir ucapan. |
| 2026-12-31 | Mengetuk baris pola mengulang ucapannya | Setara tombol pengeras suara di Dengar pilih. |
| 2026-12-31 | Angka 11 bisa muncul sebagai pengecoh saat jawabannya 10 | Aturannya "dua angka tetangga", dan batas 10 hanya untuk jawaban. |
| 2026-12-31 | Di layar, ح ditulis "ha"; file rekamannya tetap `hha` | `hha` hanya pembeda nama file, dan membingungkan bila dibaca pendamping. |
| 2026-12-31 | Bentuk glyph dipakai apa adanya dari games.md, tanpa menunggu pemeriksaan | Sesuai arahan sesi ini. Semua 19 bentuk sudah dilihat di halaman pratinjau dan terbaca jelas, tetapi urutan goresannya belum dicek dengan cara sekolah. |
| 2026-12-31 | Menyentuh jauh dari penanda: penanda bergoyang, lalu "Mulai dari sini" atau "Lanjutkan dari sini" | Aturan produk 2 meminta goyangan dan petunjuk ucapan. |
| 2026-12-31 | Jari yang melenceng boleh kembali ke penanda tanpa diangkat | Lebih mudah bagi anak. Kemajuan tetap hanya bergerak dari titik terakhir, jadi tidak membuka jalan pintas. |
| 2026-12-31 | Service worker ditulis sendiri, diisi oleh skrip setelah build | Tidak perlu dependency baru. Satu versi disimpan utuh atau tidak sama sekali. |
| 2026-12-31 | Versi baru baru aktif saat app berada di beranda | Permainan yang sedang berjalan tidak terputus. |
| 2026-12-31 | `pnpm run deploy` selalu menjalankan `build:worker` dulu | Langkah service worker ada di sana. Bila terlewat, mode luring hilang. |
| 2026-12-31 | Deretan avatar di beranda hanya muncul bila ada dua anak atau lebih; paling banyak enam | Dengan satu anak tidak ada yang perlu dipilih, dan beranda tetap sama dengan rancangan. |
| 2026-12-31 | Hitungan menuju istirahat dipisah per anak | Kakak tidak menghabiskan giliran adiknya. |
| 2026-12-31 | Adapter pindah dari vinext ke `@opennextjs/cloudflare` | Permintaan pemilik proyek. `pnpm dev` dan `pnpm build` kini memakai Next.js asli, bukan Vite. |
| 2026-12-31 | `pnpm build` hanya untuk Next.js; `pnpm build:worker` membuat Worker dan service worker | OpenNext memanggil skrip `build` sendiri, jadi keduanya harus terpisah. |
| 2026-12-31 | `nodeLinker: hoisted` di `pnpm-workspace.yaml` | OpenNext membuat ulang symlink dari `node_modules`, dan Windows menolaknya tanpa Developer Mode. |
| 2026-12-31 | Cache halaman memakai aset statis, tanpa R2 | Semua halaman dibuat saat build, jadi tidak perlu penyimpanan tambahan. |
| 2026-12-31 | Service worker menyimpan data halaman per potongan | Next.js asli meminta satu halaman dalam beberapa potongan. Daftarnya diambil dari hasil build. |
| 2026-12-31 | `agentRules` dan `agentUpgrade` dimatikan di `next.config.ts` | Aturan proyek sudah ada di `CLAUDE.md`. Tanpa ini, `next dev` membuat `AGENTS.md` sendiri. |
| 2027-01-01 | Kolom tambahan: `failed_logins`, `locked_until`, `updated_at`, `deleted_at` | Mengunci login 15 menit setelah 10 kali salah, memakai nama yang terakhir diubah, dan mencegah anak yang dihapus muncul lagi dari perangkat lain. |
| 2027-01-01 | Data di perangkat naik ke versi 2, dengan waktu tiap level selesai | Tanpa waktu, level lama tidak bisa dibedakan dari level setelah `resetAt`. Progres versi 1 diberi waktu saat app diperbarui. |
| 2027-01-01 | Login dan sinkron memakai route `/api`, bukan Server Action | App yang tersimpan luring bisa lebih tua dari server. Alamat route tetap sama antarversi, sedangkan id Server Action bisa berubah. |
| 2027-01-01 | Sinkron tanpa transaksi | Driver `neon-http` tidak punya transaksi interaktif. Setiap langkah hanya memajukan nilai, jadi aman diulang atau berselang-seling. |
| 2027-01-01 | PBKDF2 SHA-256 dengan 100.000 putaran, kata sandi minimal 12 karakter | 100.000 adalah batas di Workers. Kata sandi panjang dan penguncian login menutup kekurangannya. |
| 2027-01-01 | Migrasi dan pembuatan akun dijalankan pemilik proyek | Keduanya memakai kredensial. |
| 2027-01-01 | Dependency baru: `drizzle-orm`, `@neondatabase/serverless`; untuk development `drizzle-kit` dan `@electric-sql/pglite` | ORM dan driver sesuai rencana, pembuat file migrasi, dan Postgres lokal untuk test. |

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

### 2026-12-31, Fase 3

- Test membuktikan setiap soal pola punya tepat satu jawaban benar: semua panjang ulangan yang cocok dengan baris menghasilkan jawaban yang sama.
- Tidak ada huruf hijaiyah yang dikirim ke suara mesin; ini diperiksa di unit test dan di browser.

Uji di HP dan tablet asli:

1. Lanjutkan pola: apakah ucapan enam bentuk terasa terlalu lama untuk anak.
2. Hijaiyah: apakah titik pada ب ت ث cukup jelas di layar HP.

### 2026-12-31, Fase 4

- Unit test mencakup gerakan cepat, persilangan angka 8, jari melenceng, jari terangkat lalu lanjut, dan jari yang goyah, untuk semua bentuk.
- Semua toleransi ada di konstanta `TRACE` di `lib/engines/trace.ts`.

Urutan goresan yang perlu dicek dengan sekolah: T (tegak dulu, baru palang), 5 (badan dulu, baru topi), E (tegak, lalu palang dari atas ke bawah), 8 dan 9 (mulai dari kanan atas).

Uji di HP dan tablet asli:

1. Telusuri 8 dan 3 dengan jari anak. Bila garis sering berhenti, naikkan `reach` dan `stray` sedikit demi sedikit.
2. Goreskan cepat; garis tidak boleh tertinggal lalu macet.
3. Angkat jari di tengah goresan, lalu lanjutkan dari penanda.

### 2026-12-31, Fase 5

- Mode luring diuji dengan server benar-benar dimatikan: beranda, ketujuh game, dan rekaman tetap jalan.
- Pembaruan versi diuji dengan dua build berbeda: progres tetap ada, cache lama terhapus, dan permainan yang sedang terbuka tidak terputus.
- Jalur rekaman diuji dengan empat nada sementara, lalu dihapus. `public/audio` belum ada isinya.

Menambah rekaman: taruh file sesuai `docs/recording-list.md`, lalu jalankan `pnpm build`. Commit file suaranya bersama `content/recordings.ts` yang ikut berubah.

Uji di HP dan tablet asli (setelah deploy, karena service worker butuh HTTPS):

1. Pasang ke layar utama, buka, nyalakan mode pesawat, lalu buka lagi dan mainkan semua game.
2. Deploy versi baru, buka app, kembali ke beranda; versi baru harus muncul dan progres tetap ada.
3. Di iPhone atau iPad, periksa ikon, bilah atas, dan suara setelah app dipasang.
