export const AVATARS = [
  { id: "cat", name: "Kucing" },
  { id: "rabbit", name: "Kelinci" },
  { id: "bear", name: "Beruang" },
  { id: "chick", name: "Anak ayam" },
  { id: "frog", name: "Katak" },
  { id: "elephant", name: "Gajah" },
] as const;

export type AvatarId = (typeof AVATARS)[number]["id"];
