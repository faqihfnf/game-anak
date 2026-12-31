/** Fixed sentences. The key is also the recording name: public/audio/id/phrase-<key>.mp3 */
export const PHRASES = {
  "start-at-one": "Mulai dari angka satu",
  "that-is": "Itu",
  "find-number": "Cari angka",
  "find-pair": "Cari pasangannya",
  "count-and-match": "Hitung, lalu cocokkan",
  "how-many": "Ada berapa?",
  "not-same": "Belum sama. Coba lagi, ya",
  great: "Hebat!",
  rest: "Hebat! Istirahat dulu, ya",
} as const;

export type PhraseId = keyof typeof PHRASES;
