import type { Game } from "./types";

/** Listed in the order shown on the home screen. */
export const GAMES: Game[] = [
  {
    id: "connect-dots",
    name: "Sambung titik",
    color: "var(--game-connect-dots)",
    ready: false,
    levels: [
      { id: "dots-house", engine: "connect-dots", tag: "5", name: "Rumah, 5 titik", pictureId: "house" },
      { id: "dots-gem", engine: "connect-dots", tag: "5", name: "Permata, 5 titik", pictureId: "gem" },
      { id: "dots-mountain", engine: "connect-dots", tag: "5", name: "Gunung, 5 titik", pictureId: "mountain" },
      { id: "dots-star", engine: "connect-dots", tag: "10", name: "Bintang, 10 titik", pictureId: "star" },
      { id: "dots-fish", engine: "connect-dots", tag: "10", name: "Ikan, 10 titik", pictureId: "fish" },
      { id: "dots-rocket", engine: "connect-dots", tag: "10", name: "Roket, 10 titik", pictureId: "rocket" },
    ],
  },
  {
    id: "match",
    name: "Cocokkan",
    color: "var(--game-match)",
    ready: false,
    levels: [
      { id: "match-number-3", engine: "match", tag: "1–3", name: "Angka 1 sampai 3", values: ["1", "2", "3"], rows: 3, left: "number", right: "number" },
      { id: "match-number-5", engine: "match", tag: "1–5", name: "Angka 1 sampai 5", values: ["1", "2", "3", "4", "5"], rows: 4, left: "number", right: "number" },
      { id: "match-number-10", engine: "match", tag: "6–10", name: "Angka 6 sampai 10", values: ["6", "7", "8", "9", "10"], rows: 4, left: "number", right: "number" },
      { id: "match-count-3", engine: "match", tag: "1–3", name: "Jumlah apel 1 sampai 3", values: ["1", "2", "3"], rows: 3, left: "number", right: "count" },
      { id: "match-count-5", engine: "match", tag: "1–5", name: "Jumlah apel 1 sampai 5", values: ["1", "2", "3", "4", "5"], rows: 4, left: "number", right: "count" },
      { id: "match-letter-case", engine: "match", tag: "A a", name: "Huruf besar dan kecil", values: ["A", "B", "D", "E", "G", "H"], rows: 4, left: "upper", right: "lower" },
    ],
  },
  {
    id: "trace",
    name: "Telusuri",
    color: "var(--game-trace)",
    ready: false,
    levels: [
      { id: "trace-1-3", engine: "trace", tag: "1–3", name: "Angka 1 sampai 3", glyphs: ["1", "2", "3"] },
      { id: "trace-4-6", engine: "trace", tag: "4–6", name: "Angka 4 sampai 6", glyphs: ["4", "5", "6"] },
      { id: "trace-7-0", engine: "trace", tag: "7–0", name: "Angka 7, 8, 9, 0", glyphs: ["7", "8", "9", "0"] },
      { id: "trace-lti", engine: "trace", tag: "L T I", name: "Huruf L, T, I", glyphs: ["L", "T", "I"] },
      { id: "trace-aeh", engine: "trace", tag: "A E H", name: "Huruf A, E, H", glyphs: ["A", "E", "H"] },
      { id: "trace-cou", engine: "trace", tag: "C O U", name: "Huruf C, O, U", glyphs: ["C", "O", "U"] },
    ],
  },
  {
    id: "listen-pick",
    name: "Dengar, pilih",
    color: "var(--game-listen-pick)",
    ready: false,
    levels: [
      { id: "listen-number-3", engine: "listen-pick", tag: "1–3", name: "Angka 1 sampai 3", kind: "number", values: ["1", "2", "3"], rounds: 5 },
      { id: "listen-number-5", engine: "listen-pick", tag: "1–5", name: "Angka 1 sampai 5", kind: "number", values: ["1", "2", "3", "4", "5"], rounds: 5 },
      { id: "listen-number-10", engine: "listen-pick", tag: "6–10", name: "Angka 6 sampai 10", kind: "number", values: ["6", "7", "8", "9", "10"], rounds: 5 },
      { id: "listen-letter", engine: "listen-pick", tag: "A–E", name: "Huruf A sampai E", kind: "upper", values: ["A", "B", "C", "D", "E"], rounds: 5 },
      { id: "listen-color", engine: "listen-pick", tag: "Warna", name: "Warna", kind: "color", values: ["merah", "biru", "kuning", "hijau"], rounds: 5 },
      { id: "listen-shape", engine: "listen-pick", tag: "Bentuk", name: "Bentuk", kind: "shape", values: ["lingkaran", "segitiga", "persegi", "bintang"], rounds: 5 },
    ],
  },
  {
    id: "order",
    name: "Urutkan",
    color: "var(--game-order)",
    ready: false,
    levels: [
      { id: "order-3", engine: "order", tag: "1–3", name: "Angka 1 sampai 3", mode: "number", values: [1, 2, 3], direction: "asc" },
      { id: "order-5", engine: "order", tag: "1–5", name: "Angka 1 sampai 5", mode: "number", values: [1, 2, 3, 4, 5], direction: "asc" },
      { id: "order-3-7", engine: "order", tag: "3–7", name: "Angka 3 sampai 7", mode: "number", values: [3, 4, 5, 6, 7], direction: "asc" },
      { id: "order-6-10", engine: "order", tag: "6–10", name: "Angka 6 sampai 10", mode: "number", values: [6, 7, 8, 9, 10], direction: "asc" },
      { id: "order-desc-5", engine: "order", tag: "5–1", name: "Angka 5 turun ke 1", mode: "number", values: [5, 4, 3, 2, 1], direction: "desc" },
      { id: "order-size", engine: "order", tag: "Besar", name: "Apel dari kecil ke besar", mode: "size", values: [1, 2, 3, 4], direction: "asc" },
    ],
  },
  {
    id: "pattern",
    name: "Lanjutkan pola",
    color: "var(--game-pattern)",
    ready: false,
    levels: [
      { id: "pattern-ab", engine: "pattern", tag: "AB", name: "Pola AB", unit: "AB", look: "shape", members: ["lingkaran", "segitiga"], rounds: 4 },
      { id: "pattern-ab-2", engine: "pattern", tag: "AB", name: "Pola AB, bentuk lain", unit: "AB", look: "shape", members: ["persegi", "bintang"], rounds: 4 },
      { id: "pattern-abc", engine: "pattern", tag: "ABC", name: "Pola ABC", unit: "ABC", look: "shape", members: ["lingkaran", "segitiga", "persegi"], rounds: 4 },
      { id: "pattern-aab", engine: "pattern", tag: "AAB", name: "Pola AAB", unit: "AAB", look: "shape", members: ["lingkaran", "segitiga"], rounds: 4 },
      { id: "pattern-abb", engine: "pattern", tag: "ABB", name: "Pola ABB", unit: "ABB", look: "shape", members: ["lingkaran", "segitiga"], rounds: 4 },
      { id: "pattern-number", engine: "pattern", tag: "1 2 3", name: "Angka naik satu", unit: "+1", look: "number", members: [], rounds: 4 },
    ],
  },
  {
    id: "hijaiyah",
    name: "Hijaiyah",
    color: "var(--game-hijaiyah)",
    ready: false,
    levels: [
      { id: "hijaiyah-match-1", engine: "match", tag: "ا–ث", name: "Cocokkan alif sampai tsa", values: ["ا", "ب", "ت", "ث"], rows: 4, left: "hijaiyah", right: "hijaiyah" },
      { id: "hijaiyah-match-2", engine: "match", tag: "ج–د", name: "Cocokkan jim sampai dal", values: ["ج", "ح", "خ", "د"], rows: 4, left: "hijaiyah", right: "hijaiyah" },
      { id: "hijaiyah-match-3", engine: "match", tag: "ذ–س", name: "Cocokkan dzal sampai sin", values: ["ذ", "ر", "ز", "س"], rows: 4, left: "hijaiyah", right: "hijaiyah" },
      { id: "hijaiyah-listen-1", engine: "listen-pick", tag: "♪ 1", name: "Dengar alif sampai tsa", kind: "hijaiyah", values: ["ا", "ب", "ت", "ث"], rounds: 5 },
      { id: "hijaiyah-listen-2", engine: "listen-pick", tag: "♪ 2", name: "Dengar jim sampai dal", kind: "hijaiyah", values: ["ج", "ح", "خ", "د"], rounds: 5 },
      { id: "hijaiyah-listen-3", engine: "listen-pick", tag: "♪ 3", name: "Dengar dzal sampai sin", kind: "hijaiyah", values: ["ذ", "ر", "ز", "س"], rounds: 5 },
    ],
  },
];

export const findGame = (id: string): Game | undefined => GAMES.find((game) => game.id === id);
