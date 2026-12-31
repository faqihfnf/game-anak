# Spesifikasi game

Papan memakai koordinat 400 × 444 (`viewBox="0 -22 400 444"`). Semua jarak di bawah dalam satuan itu.

## Berlaku untuk semua game

- Bar bawah berisi 6 level. Yang aktif berbingkai merah, yang selesai berlatar hijau muda.
- Benar: nada naik dan nama item diucapkan.
- Salah: elemen bergoyang 0,45 detik, lalu petunjuk diucapkan. Tidak ada batas percobaan.
- Selesai: "Hebat!", empat nada, dan tombol panah merah ke level berikutnya. Tidak pindah otomatis.
- Setelah tiga level selesai: layar istirahat dengan tombol "Selesai" dan "Lanjut satu putaran lagi".
- Posisi acak tidak boleh langsung berupa susunan jawaban.
- Hanya satu jari yang diproses. Sentuhan kedua diabaikan.

## 1. Sambung titik (`connect-dots`)

Acuan: prototipe dan `02-connect-dots.png`. Pindahkan apa adanya, termasuk data `PICTURES`.

- Level: Rumah, Permata, Gunung (5 titik); Bintang, Ikan, Roket (10 titik).
- Tarik dari titik aktif atau ketuk titik berikutnya. Radius tangkap: 34 saat menarik, 42 saat mengetuk.
- Melewati titik lain saat menarik bukan kesalahan. Hanya ketukan ke titik yang salah yang memunculkan petunjuk "Itu 5. Cari angka 3".
- Jari terangkat: garis kembali ke titik terakhir, kemajuan tetap.
- Titik terakhir: bentuk tertutup, terisi warna, dan namanya diucapkan.
- Pengaturan "Tandai titik berikutnya" mematikan kedipan, kecuali di titik 1.

## 2. Cocokkan (`match`)

Acuan: prototipe dan `03-match.png`.

| id | Tag | Nilai | Baris | Kiri → kanan |
|---|---|---|---|---|
| match-number-3 | 1–3 | 1–3 | 3 | angka → angka |
| match-number-5 | 1–5 | 1–5 | 4 | angka → angka |
| match-number-10 | 6–10 | 6–10 | 4 | angka → angka |
| match-count-3 | 1–3 apel | 1–3 | 3 | angka → jumlah |
| match-count-5 | 1–5 apel | 1–5 | 4 | angka → jumlah |
| match-letter-case | A a | A B D E G H | 4 | besar → kecil |

- Bisa dimulai dari kiri atau kanan, dengan tarik atau dua ketukan.
- Pasangan benar dikunci dengan panah. Warna berbeda per baris.

## 3. Dengar, pilih (`listen-pick`)

Acuan: `04-listen-pick.png`.

| id | Tag | Jenis | Nilai |
|---|---|---|---|
| listen-number-3 | 1–3 | number | 1–3 |
| listen-number-5 | 1–5 | number | 1–5 |
| listen-number-10 | 6–10 | number | 6–10 |
| listen-letter | A–E | upper | A B C D E |
| listen-color | Warna | color | merah biru kuning hijau |
| listen-shape | Bentuk | shape | lingkaran segitiga persegi bintang |

- Lima soal per level, tiga pilihan. Soal yang sama tidak muncul berurutan.
- Soal diucapkan saat muncul. Tombol pengeras suara mengulanginya tanpa batas.
- Salah: "Itu lima. Cari tiga." Untuk warna: "Itu biru. Cari merah."
- Bila tidak ada suara: tampilkan "Bacakan: tiga" untuk pendamping. Permainan tidak boleh buntu.
- Setelah benar, jeda 0,7 detik lalu soal berikutnya. Batalkan jeda ini bila anak pindah level.

## 4. Urutkan (`order`)

Acuan: `05-order.png`.

| id | Tag | Isi |
|---|---|---|
| order-3 | 1–3 | 1 2 3 |
| order-5 | 1–5 | 1 2 3 4 5 |
| order-3-7 | 3–7 | 3 4 5 6 7 |
| order-6-10 | 6–10 | 6 7 8 9 10 |
| order-desc-5 | 5–1 | 5 4 3 2 1 |
| order-size | Besar | 4 apel, dari kecil ke besar |

- Slot kosong di atas, kartu teracak di bawah.
- Ketuk kartu atau tarik ke daerah slot. Kartu yang benar masuk ke slot kosong pertama; tidak perlu tepat di slotnya.
- Salah: kartu kembali ke tempatnya, lalu "Cari angka 3" atau "Cari yang paling kecil".
- Ucapan pembuka: "Urutkan dari yang kecil" atau "Urutkan dari yang besar".
- Selesai: seluruh urutan dibacakan sambil tiap kartu melonjak bergantian.

## 5. Lanjutkan pola (`pattern`)

Acuan: `06-pattern.png`.

| id | Tag | Unit | Contoh |
|---|---|---|---|
| pattern-ab | AB | AB | ● ▲ ● ▲ ● ? |
| pattern-ab-2 | AB | AB, bentuk lain | ■ ★ ■ ★ ■ ? |
| pattern-abc | ABC | ABC | ● ▲ ■ ● ▲ ? |
| pattern-aab | AAB | AAB | ● ● ▲ ● ● ? |
| pattern-abb | ABB | ABB | ● ▲ ▲ ● ▲ ? |
| pattern-number | 1 2 3 | angka naik 1 | 2 3 4 5 6 ? |

- Empat soal per level: lima elemen terlihat, satu kosong, tiga pilihan.
- Setiap bentuk selalu punya warna tetap: lingkaran merah, segitiga biru, persegi hijau, bintang kuning.
- Pilihan harus memuat semua anggota unit, ditambah pengecoh bila kurang dari tiga.
- Pada angka, pilihan adalah jawaban dan dua angka tetangganya. Jawaban tertinggi 10.
- Benar: elemen terbang ke kotak kosong, lalu pola diucapkan dari awal.
- Salah: pola diucapkan sampai kotak kosong, lalu "Lalu apa?".

## 6. Hijaiyah (`match` + `listen-pick`)

Acuan: `07-hijaiyah.png`.

| id | Tag | Engine | Huruf |
|---|---|---|---|
| hijaiyah-match-1 | ا–ث | match | ا ب ت ث |
| hijaiyah-match-2 | ج–د | match | ج ح خ د |
| hijaiyah-match-3 | ذ–س | match | ذ ر ز س |
| hijaiyah-listen-1 | ♪ 1 | listen-pick | ا ب ت ث |
| hijaiyah-listen-2 | ♪ 2 | listen-pick | ج ح خ د |
| hijaiyah-listen-3 | ♪ 3 | listen-pick | ذ ر ز س |

- Nama file rekaman: `alif ba ta tsa jim hha kho dal dzal ro zai sin` (`hha` = ح, supaya tidak tertukar dengan ه), dipetakan eksplisit di `content/items.ts`.
- Font huruf: Amiri 700. Set `lang="ar"` dan `dir="rtl"` pada huruf, tidak pada tata letak halaman.
- Tanpa rekaman, level cocokkan tetap jalan dengan nada saja.
- 16 huruf berikutnya menyusul sebagai konten, setelah tiga kelompok pertama dikuasai.

## 7. Telusuri (`trace`)

Acuan: `08-trace.png`. Ini game tersulit, jadi dikerjakan paling akhir.

| id | Tag | Glyph |
|---|---|---|
| trace-1-3 | 1–3 | 1 2 3 |
| trace-4-6 | 4–6 | 4 5 6 |
| trace-7-0 | 7–0 | 7 8 9 0 |
| trace-lti | L T I | L T I |
| trace-aeh | A E H | A E H |
| trace-cou | C O U | C O U |

### Cara kerja

1. Setiap goresan adalah path SVG. Ambil titik di sepanjang path tiap 6 satuan.
2. Jalur dasar selebar 46, garis putus-putus di tengah, goresan anak selebar 34.
3. Titik mulai bernomor sesuai urutan goresan, dengan panah arah.
4. Goresan mulai bila jari menyentuh dalam jarak 48 dari titik terakhir.
5. Saat jari bergerak, isi celah antarposisi tiap 6 satuan. Majukan kemajuan hanya ke titik di depan (paling jauh 5 titik) yang berjarak kurang dari 30. Jendela maju ini mencegah lompatan di garis yang bersilangan seperti 8.
6. Jari melenceng lebih dari 75: goresan berhenti, kemajuan tetap, penanda muncul di titik terakhir.
7. Jari boleh terangkat kapan saja tanpa mengulang dari awal.
8. Satu glyph selesai: namanya diucapkan, jeda 0,9 detik, lalu glyph berikutnya.

Angka toleransi di atas adalah titik awal. Simpan sebagai konstanta dan sesuaikan setelah dicoba anak.

### Data goresan awal

Urutan goresan perlu dicek dengan cara yang diajarkan di sekolah anak sebelum dianggap final.

```ts
export const GLYPHS: Record<string, string[]> = {
  "1": ["M160 115 L215 65 L215 335"],
  "2": ["M125 135 C125 45 275 45 275 135 C275 205 160 265 120 335 L285 335"],
  "3": ["M130 105 C160 45 275 55 270 125 C267 180 215 190 185 190 C235 190 285 210 282 265 C278 350 150 355 122 290"],
  "4": ["M205 65 L110 240 L300 240", "M240 150 L240 335"],
  "5": ["M145 65 L135 180 C190 150 285 165 282 245 C280 345 160 355 118 300", "M145 65 L275 65"],
  "6": ["M250 70 C170 100 120 180 120 250 C120 360 285 360 285 255 C285 170 150 165 122 245"],
  "7": ["M120 70 L285 70 L175 335"],
  "8": ["M270 115 C250 50 130 55 135 125 C140 195 285 190 285 265 C285 355 115 355 115 265 C115 190 260 195 270 115"],
  "9": ["M275 145 C270 50 125 50 125 150 C125 240 260 245 275 145 L265 335"],
  "0": ["M200 65 C85 65 85 335 200 335 C315 335 315 65 200 65"],
  L: ["M140 65 L140 335 L275 335"],
  T: ["M200 65 L200 335", "M110 65 L290 65"],
  I: ["M200 65 L200 335"],
  A: ["M200 65 L105 335", "M200 65 L295 335", "M140 240 L260 240"],
  E: ["M135 65 L135 335", "M135 65 L275 65", "M135 200 L255 200", "M135 335 L275 335"],
  H: ["M120 65 L120 335", "M280 65 L280 335", "M120 200 L280 200"],
  C: ["M285 115 C235 40 110 60 110 200 C110 340 235 360 285 285"],
  O: ["M200 65 C70 65 70 335 200 335 C330 335 330 65 200 65"],
  U: ["M120 65 L120 235 C120 370 280 370 280 235 L280 65"],
};
```
