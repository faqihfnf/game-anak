import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Database } from "@/lib/db/client";
import { families, sessions } from "@/lib/db/schema";
import { createTestDb } from "@/lib/db/testing";
import { hashPassword, verifyPassword } from "./password";
import { findSession, MAX_FAILED_LOGINS, signIn, signOut } from "./session";

const PASSWORD = "kuda laut biru";
const NOW = new Date("2027-01-01T08:00:00Z");
const later = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);
const DAY = 24 * 60;
let db: Database;

beforeAll(async () => {
  db = await createTestDb();
});

beforeEach(async () => {
  await db.delete(families);
  await db.insert(families).values({ name: "melati", passwordHash: await hashPassword(PASSWORD) });
});

describe("password", () => {
  it("accepts only the right password", async () => {
    const stored = await hashPassword(PASSWORD);
    expect(stored).not.toContain(PASSWORD);
    expect(await verifyPassword(PASSWORD, stored)).toBe(true);
    expect(await verifyPassword(`${PASSWORD} `, stored)).toBe(false);
    expect(await verifyPassword(PASSWORD, "broken")).toBe(false);
  });

  it("salts every hash", async () => {
    expect(await hashPassword(PASSWORD)).not.toBe(await hashPassword(PASSWORD));
  });
});

describe("sign in", () => {
  it("opens a session that is stored only as a hash", async () => {
    const result = await signIn(db, "  Melati ", PASSWORD, NOW);
    if (!result.ok) throw new Error(result.reason);
    expect(await findSession(db, result.token, NOW)).toMatchObject({ familyName: "melati", renewedUntil: null });
    const [row] = await db.select().from(sessions);
    expect(row!.tokenHash).not.toBe(result.token);
  });

  it("gives the same answer for a wrong password and an unknown family", async () => {
    const wrong = { ok: false, reason: "wrong" };
    expect(await signIn(db, "melati", "salah", NOW)).toEqual(wrong);
    expect(await signIn(db, "mawar", PASSWORD, NOW)).toEqual(wrong);
    expect(await signIn(db, "melati", "x".repeat(10_000), NOW)).toEqual(wrong);
  });

  it("locks after ten wrong passwords, even for the right one, then opens again", async () => {
    await Promise.all(Array.from({ length: MAX_FAILED_LOGINS }, () => signIn(db, "melati", "salah", NOW)));
    expect(await signIn(db, "melati", PASSWORD, later(14))).toEqual({ ok: false, reason: "locked" });
    expect(await signIn(db, "melati", PASSWORD, later(16))).toMatchObject({ ok: true });
  });

  it("forgets wrong attempts after a successful sign in", async () => {
    for (let i = 0; i < MAX_FAILED_LOGINS - 1; i++) await signIn(db, "melati", "salah", NOW);
    expect(await signIn(db, "melati", PASSWORD, NOW)).toMatchObject({ ok: true });
    expect(await signIn(db, "melati", "salah", NOW)).toEqual({ ok: false, reason: "wrong" });
    expect(await signIn(db, "melati", PASSWORD, NOW)).toMatchObject({ ok: true });
  });
});

describe("session", () => {
  const open = async () => {
    const result = await signIn(db, "melati", PASSWORD, NOW);
    if (!result.ok) throw new Error(result.reason);
    return result.token;
  };

  it("rejects missing, unknown, signed-out and expired tokens", async () => {
    const token = await open();
    expect(await findSession(db, undefined, NOW)).toBeNull();
    expect(await findSession(db, "nope", NOW)).toBeNull();
    expect(await findSession(db, token, later(366 * DAY))).toBeNull();
    await signOut(db, token);
    expect(await findSession(db, token, NOW)).toBeNull();
  });

  it("renews in the second half of its life", async () => {
    const token = await open();
    expect((await findSession(db, token, later(300 * DAY)))?.renewedUntil).toEqual(later((300 + 365) * DAY));
    expect(await findSession(db, token, later(600 * DAY))).not.toBeNull();
  });

  it("ends when its family is removed", async () => {
    const token = await open();
    await db.delete(families).where(eq(families.name, "melati"));
    expect(await findSession(db, token, NOW)).toBeNull();
  });
});
