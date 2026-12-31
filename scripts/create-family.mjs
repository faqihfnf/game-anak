// Creates the family account, or sets a new password for it. Run it yourself: the password is never shown.
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { neon } from "@neondatabase/serverless";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { hashPassword, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../lib/auth/password.ts";
import { families, sessions } from "../lib/db/schema.ts";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL belum ada di .env");
  process.exit(1);
}
const db = drizzle({ client: neon(process.env.DATABASE_URL) });

let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const terminal = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY === true });

async function askHidden(question) {
  process.stdout.write(question);
  hidden = true;
  const answer = await terminal.question("");
  hidden = false;
  process.stdout.write("\n");
  return answer;
}

function stop(message) {
  console.error(message);
  process.exit(1);
}

// Same cleaning as the sign-in form.
const name = (await terminal.question("Nama keluarga: ")).trim().replace(/\s+/g, " ").toLowerCase();
if (!name) stop("Nama keluarga tidak boleh kosong.");
const [existing] = await db.select({ id: families.id }).from(families).where(eq(families.name, name));
if (existing) {
  const answer = await terminal.question(`Keluarga "${name}" sudah ada. Ganti kata sandinya dan keluarkan semua perangkat? (y/t) `);
  if (answer.trim().toLowerCase() !== "y") stop("Tidak ada yang diubah.");
}
const password = await askHidden(`Kata sandi (minimal ${MIN_PASSWORD_LENGTH} karakter, tidak ditampilkan): `);
if (password.length < MIN_PASSWORD_LENGTH) stop(`Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`);
if (password.length > MAX_PASSWORD_LENGTH) stop(`Kata sandi paling banyak ${MAX_PASSWORD_LENGTH} karakter.`);
if ((await askHidden("Ulangi kata sandi: ")) !== password) stop("Kedua kata sandi tidak sama.");
terminal.close();

const passwordHash = await hashPassword(password);
if (existing) {
  await db.update(families).set({ passwordHash, failedLogins: 0, lockedUntil: null }).where(eq(families.id, existing.id));
  await db.delete(sessions).where(eq(sessions.familyId, existing.id));
  console.log(`Kata sandi keluarga "${name}" sudah diganti. Masuk lagi di tiap perangkat.`);
} else {
  await db.insert(families).values({ name, passwordHash });
  console.log(`Keluarga "${name}" sudah dibuat. Masuk lewat halaman orang tua di tiap perangkat.`);
}
