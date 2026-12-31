# Rencana

## Tujuan

Anak mengenal angka, huruf, bentuk, dan hijaiyah lewat permainan pendek (5–10 menit), didampingi orang tua. Ukuran berhasil versi awal: anak minta main lagi tanpa disuruh, dan bisa memakai app tanpa dibantu mengoperasikannya.

**Di luar cakupan:** pendaftaran publik, pembayaran, papan peringkat, AI, aplikasi native.

## Jenjang (usia hanya perkiraan)

| Jenjang | Usia | Isi |
|---|---|---|
| 1 Kenal | 2–3, didampingi | Dengar pilih: warna dan bentuk |
| 2 Cocok | 3–4 | Cocokkan 1–3 dan 1–5, Dengar pilih angka, Sambung 1–5 |
| 3 Urut | 4–5 | Sambung 1–10, Urutkan, Pola, Telusuri angka |
| 4 Rangkai | 5–6 | Huruf besar-kecil, Telusuri huruf, Hijaiyah |

Tidak ada level yang dikunci. Orang tua memilih, app hanya menandai yang sudah selesai.

## Arsitektur

Semua permainan berjalan di browser. Server hanya mengirim halaman sampai Fase 6.

```
app/
  page.tsx                      beranda, 7 game
  _components/comp.home-game-tile.tsx
  play/[game]/page.tsx
  play/[game]/_components/      comp.play-board, comp.play-shelf, comp.play-rest, ...
  parent/page.tsx               pengaturan orang tua
  parent/_components/
components/                     dipakai lintas route: comp.icon-button, comp.item-tile
content/                        games.ts, pictures.ts, glyphs.ts, items.ts
lib/
  engines/                      connect-dots, match, listen-pick, order, pattern, trace (murni + test)
  audio/                        speak.ts, tone.ts
  storage/                      progress.ts
public/audio/id/                rekaman suara, mis. number-3.mp3
public/audio/ar/                hijaiyah, mis. ba.mp3
```

### Kontrak engine

Setiap engine adalah reducer murni. Papan mengubah posisi pointer ke koordinat papan (400 × 444), lalu mengirim event.

```ts
type Point = { x: number; y: number };
type PlayEvent =
  | { type: "down" | "move" | "up"; point: Point }
  | { type: "cancel" }
  | { type: "activate"; itemId: string };          // keyboard

type Effect =
  | { type: "speak"; items: SpeakItem[] }
  | { type: "tone"; step: number }
  | { type: "shake"; itemIds: string[] }
  | { type: "complete" };

type Engine<Level, State> = {
  init: (level: Level, random: () => number) => State;
  reduce: (state: State, event: PlayEvent) => { state: State; effects: Effect[] };
};
```

`random` disuntikkan supaya hasil acak bisa diuji.

### Konten

```ts
type ItemKind = "number" | "count" | "upper" | "lower" | "color" | "shape" | "hijaiyah";
type Item = { kind: ItemKind; value: string };

type Level =
  | { id: string; engine: "connect-dots"; tag: string; pictureId: string }
  | { id: string; engine: "match"; tag: string; values: string[]; rows: 3 | 4; left: ItemKind; right: ItemKind }
  | { id: string; engine: "listen-pick"; tag: string; kind: ItemKind; values: string[]; rounds: number }
  | { id: string; engine: "order"; tag: string; mode: "number" | "size"; values: number[]; direction: "asc" | "desc" }
  | { id: string; engine: "pattern"; tag: string; unit: string; look: "shape" | "number"; rounds: number }
  | { id: string; engine: "trace"; tag: string; glyphs: string[] };

type Game = { id: string; name: string; color: string; levels: Level[] };
```

Game Hijaiyah tidak punya engine sendiri. Level-levelnya memakai `match` dan `listen-pick`.

`id` level bersifat permanen, karena progres anak menunjuk ke situ.

### Suara

Urutan `speak()`:

1. Rekaman di `public/audio/`, bila ada.
2. Suara bawaan perangkat (`speechSynthesis`), hanya bila tersedia suara `id`. Tidak berlaku untuk hijaiyah.
3. Nada saja, dan teks jawaban ditampilkan agar pendamping membacakannya.

Hijaiyah **wajib rekaman manusia**. Suara mesin berisiko mengajarkan makhraj yang keliru. Level dengar hijaiyah disembunyikan selama rekamannya belum lengkap.

Browser memblokir suara sebelum ada sentuhan pertama. Mulai audio dari event sentuhan.

### Penyimpanan

Fase 1–5 memakai `localStorage` lewat satu modul `lib/storage/progress.ts`. Bungkus dengan try/catch, dan app tetap jalan bila gagal.

```ts
type SavedState = {
  version: 1;
  activeProfileId: string;
  profiles: { id: string; nickname: string; avatar: string; done: string[] }[];
  settings: { sound: boolean; guide: boolean };
};
```

Buat bentuk ini sejak Fase 1 dengan satu profil bawaan, supaya Fase 5 tidak perlu migrasi. `id` profil memakai UUID.

## Fase

| Fase | Isi | Selesai bila |
|---|---|---|
| 0 | Fondasi, token desain, beranda, deploy | Beranda terbuka di tablet lewat URL Cloudflare |
| 1 | Port Sambung titik dan Cocokkan, audio, penyimpanan, layar istirahat | Perilakunya sama dengan prototipe di HP dan tablet asli |
| 2 | Dengar pilih, Urutkan | Anak bisa main dengan dan tanpa suara bawaan |
| 3 | Lanjutkan pola, Hijaiyah | Pola lolos test; hijaiyah cocokkan jalan, level dengar menunggu rekaman |
| 4 | Telusuri | Semua glyph bisa ditelusuri dengan jari |
| 5 | Profil anak, PWA luring, pengganti suara rekaman | Dipasang di layar utama dan jalan tanpa internet |
| 6 | Neon + Drizzle, sinkron antarperangkat | Progres di HP muncul di tablet |

Fase 6 hanya dikerjakan bila progres memang perlu dipakai di lebih dari satu perangkat.

### Deploy

Sebelum memilih adapter di Fase 0, baca dokumentasi Cloudflare terbaru tentang Next.js di Workers. Titik awal yang sudah dikenal adalah `@opennextjs/cloudflare`, yang dipakai di dompet.faqih.id. Bila Cloudflare kini menganjurkan cara lain, jelaskan untung ruginya dulu dan tunggu keputusan saya. Uji dengan preview lokal Workers, bukan hanya `next dev`.

### Rancangan Fase 6

- **Akses:** satu akun keluarga, tanpa pendaftaran publik. Orang tua masuk sekali per perangkat; anak tidak pernah melihat layar login.
- **Kata sandi:** hash PBKDF2 lewat Web Crypto. Sesi memakai cookie `HttpOnly`, `Secure`, `SameSite=Lax`.
- **Driver:** `drizzle-orm/neon-http`.
- **Sinkron:** app tetap menulis ke perangkat dulu, lalu mengirim saat ada koneksi. Gabungkan daftar level selesai sebagai union. Hapus progres dicatat dengan `resetAt`, dan penyelesaian sebelum waktu itu diabaikan.

```
families        id, name, password_hash, created_at
sessions        id, family_id, token_hash, expires_at
child_profiles  id, family_id, nickname, avatar, reset_at, created_at
level_progress  child_id, level_id, completed_at   (PK: child_id + level_id)
```

Setiap query wajib difilter dengan `family_id` dari sesi, bukan dari input browser.
