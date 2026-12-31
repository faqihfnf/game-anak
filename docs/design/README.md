# Desain

Gagasan dasarnya kertas gambar putih di atas meja kuning, dengan krayon yang mengikuti jari anak. Satu tema terang; tidak ada mode gelap.

| Layar | File | Status |
|---|---|---|
| Beranda | `screens/01-home.png` | Rancangan |
| Sambung titik | `screens/02-connect-dots.png` | Dari prototipe |
| Cocokkan | `screens/03-match.png` | Dari prototipe |
| Dengar, pilih | `screens/04-listen-pick.png` | Rancangan |
| Urutkan | `screens/05-order.png` | Rancangan |
| Lanjutkan pola | `screens/06-pattern.png` | Rancangan |
| Hijaiyah | `screens/07-hijaiyah.png` | Rancangan |
| Telusuri | `screens/08-trace.png` | Rancangan |

Ukuran layar 390 × 700, disimpan 2×.

## Aturan

- **Header:** dua layar prototipe masih memakai tombol geser Sambung/Cocokkan. Di app, semua game memakai header rancangan: tombol rumah, nama game, ulangi, pengaturan.
- **Halaman main tidak bergulir.** Header, papan, teks, dan bar level selalu muat satu layar. Papan mengecil mengikuti ruang.
- **Tablet mendatar:** papan di kiri, teks dan level di kanan. Beranda menjadi empat kolom.
- **Krayon** muncul hanya saat menarik garis atau menelusuri, memakai warna garisnya. Ambil bentuknya dari prototipe.
- **Tombol** punya tepi bawah lebih gelap, tanpa bayangan kabur.
- **Ikon** digambar sebagai SVG. Jangan pakai emoji.
- **Gerak** singkat, di bawah 0,6 detik, dan mati bila `prefers-reduced-motion` aktif.
- **Gambar** selalu asli. Jangan memakai karakter kartun terkenal.
- **Pengaturan orang tua** dibuka dengan menahan tombol 2 detik, supaya anak tidak masuk tanpa sengaja. Sediakan juga cara lewat keyboard.

Token warna dan huruf ada di `tokens.css`.
