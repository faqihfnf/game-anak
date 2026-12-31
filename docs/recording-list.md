# Daftar rekaman

Semua suara yang bisa dipakai app: 66 file. App tetap jalan tanpa rekaman bahasa Indonesia, karena suara bawaan perangkat menggantikannya. Hijaiyah tidak punya pengganti.

## Yang didahulukan

1. **Hijaiyah (12 file).** Tiga level dengar hijaiyah tersembunyi sampai rekamannya lengkap. Tiap level terbuka sendiri begitu keempat hurufnya ada, jadi boleh dicicil per kelompok.
2. **Angka, huruf, warna, dan bentuk.** Paling sering terdengar.
3. **Kalimat petunjuk dan nama gambar.**

Kalimat seperti "Itu lima. Cari angka tiga" disusun dari beberapa file. Rekaman baru dipakai bila semua bagian kalimat itu sudah ada; sebelum itu, suara perangkat yang membacanya, supaya satu kalimat tidak berganti-ganti suara.

## Cara merekam

- Satu orang untuk semua file bahasa Indonesia. Hijaiyah direkam oleh orang yang fasih makhrajnya.
- Ruangan tenang, jarak ke mikrofon tetap, suara ramah dan pelan.
- Format MP3, mono. Potong bagian hening di awal dan akhir sampai tersisa sekitar 0,1 detik.
- Samakan kerasnya antar file.
- Setelah file ditaruh, jalankan `pnpm recordings` lalu `pnpm test`. Test gagal bila ada nama yang salah ketik.
- Nama file harus persis seperti di tabel, huruf kecil semua.

## Hijaiyah, simpan di `public/audio/ar/`

`hha` adalah ح. Penulisan ini dipakai supaya tidak tertukar dengan ه.

| Level | Huruf | File |
|---|---|---|
| ♪ 1 | ا | `ar/alif.mp3` |
| ♪ 1 | ب | `ar/ba.mp3` |
| ♪ 1 | ت | `ar/ta.mp3` |
| ♪ 1 | ث | `ar/tsa.mp3` |
| ♪ 2 | ج | `ar/jim.mp3` |
| ♪ 2 | ح | `ar/hha.mp3` |
| ♪ 2 | خ | `ar/kho.mp3` |
| ♪ 2 | د | `ar/dal.mp3` |
| ♪ 3 | ذ | `ar/dzal.mp3` |
| ♪ 3 | ر | `ar/ro.mp3` |
| ♪ 3 | ز | `ar/zai.mp3` |
| ♪ 3 | س | `ar/sin.mp3` |

Ucapkan nama hurufnya, bukan bunyinya dengan harakat.

## Angka, simpan di `public/audio/id/`

| Ucapan | File |
|---|---|
| nol | `id/number-0.mp3` |
| satu | `id/number-1.mp3` |
| dua | `id/number-2.mp3` |
| tiga | `id/number-3.mp3` |
| empat | `id/number-4.mp3` |
| lima | `id/number-5.mp3` |
| enam | `id/number-6.mp3` |
| tujuh | `id/number-7.mp3` |
| delapan | `id/number-8.mp3` |
| sembilan | `id/number-9.mp3` |
| sepuluh | `id/number-10.mp3` |

## Huruf, simpan di `public/audio/id/`

| Ucapan | File |
|---|---|
| a | `id/letter-a.mp3` |
| be | `id/letter-b.mp3` |
| ce | `id/letter-c.mp3` |
| de | `id/letter-d.mp3` |
| e | `id/letter-e.mp3` |
| ge | `id/letter-g.mp3` |
| ha | `id/letter-h.mp3` |
| i | `id/letter-i.mp3` |
| el | `id/letter-l.mp3` |
| o | `id/letter-o.mp3` |
| te | `id/letter-t.mp3` |
| u | `id/letter-u.mp3` |

## Warna, simpan di `public/audio/id/`

| Ucapan | File |
|---|---|
| merah | `id/color-merah.mp3` |
| biru | `id/color-biru.mp3` |
| kuning | `id/color-kuning.mp3` |
| hijau | `id/color-hijau.mp3` |

## Bentuk, simpan di `public/audio/id/`

| Ucapan | File |
|---|---|
| lingkaran | `id/shape-lingkaran.mp3` |
| segitiga | `id/shape-segitiga.mp3` |
| persegi | `id/shape-persegi.mp3` |
| bintang | `id/shape-bintang.mp3` |

## Kalimat petunjuk, simpan di `public/audio/id/`

| Ucapan | File |
|---|---|
| Mulai dari angka satu | `id/phrase-start-at-one.mp3` |
| Itu | `id/phrase-that-is.mp3` |
| Cari angka | `id/phrase-find-number.mp3` |
| Cari | `id/phrase-find.mp3` |
| Cari pasangannya | `id/phrase-find-pair.mp3` |
| Hitung, lalu cocokkan | `id/phrase-count-and-match.mp3` |
| Ada berapa? | `id/phrase-how-many.mp3` |
| Belum sama. Coba lagi, ya | `id/phrase-not-same.mp3` |
| Urutkan dari yang kecil | `id/phrase-sort-up.mp3` |
| Urutkan dari yang besar | `id/phrase-sort-down.mp3` |
| Cari yang paling kecil | `id/phrase-find-smallest.mp3` |
| Lalu apa? | `id/phrase-then-what.mp3` |
| Ikuti garisnya | `id/phrase-follow-line.mp3` |
| Mulai dari sini | `id/phrase-start-here.mp3` |
| Lanjutkan dari sini | `id/phrase-go-on-here.mp3` |
| Hebat! | `id/phrase-great.mp3` |
| Hebat! Istirahat dulu, ya | `id/phrase-rest.mp3` |

## Nama gambar, simpan di `public/audio/id/`

| Ucapan | File |
|---|---|
| Rumah! | `id/picture-house.mp3` |
| Permata! | `id/picture-gem.mp3` |
| Gunung! | `id/picture-mountain.mp3` |
| Bintang! | `id/picture-star.mp3` |
| Ikan! | `id/picture-fish.mp3` |
| Roket! | `id/picture-rocket.mp3` |
