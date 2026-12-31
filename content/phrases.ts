/** Fixed sentences. The key is also the recording name: public/audio/id/phrase-<key>.mp3 */
export const PHRASES = {
  "start-at-one": "Mulai dari angka satu",
  "that-is": "Itu",
  "find-number": "Cari angka",
  find: "Cari",
  "find-pair": "Cari pasangannya",
  "count-and-match": "Hitung, lalu cocokkan",
  "how-many": "Ada berapa?",
  "not-same": "Belum sama. Coba lagi, ya",
  "sort-up": "Urutkan dari yang kecil",
  "sort-down": "Urutkan dari yang besar",
  "find-smallest": "Cari yang paling kecil",
  "then-what": "Lalu apa?",
  "follow-line": "Ikuti garisnya",
  "start-here": "Mulai dari sini",
  "go-on-here": "Lanjutkan dari sini",
  great: "Hebat!",
  rest: "Hebat! Istirahat dulu, ya",
} as const;

export type PhraseId = keyof typeof PHRASES;
