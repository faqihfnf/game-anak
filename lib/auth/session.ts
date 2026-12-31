import { and, eq, gt, isNull, lte, or, sql } from "drizzle-orm";
import type { Database } from "@/lib/db/client";
import { families, sessions } from "@/lib/db/schema";
import { hashPassword, MAX_PASSWORD_LENGTH, verifyPassword } from "./password";

export const SESSION_COOKIE = "belajar_session";
export const MAX_FAILED_LOGINS = 10;
const DAY_MS = 86_400_000;
const LOCK_MS = 15 * 60_000;
/** A parent signs in once per device; every use in the second half of this period renews it. */
const SESSION_MS = 365 * DAY_MS;

export type SignInResult =
  | { ok: true; token: string; expiresAt: Date; familyName: string }
  | { ok: false; reason: "wrong" | "locked" };

export type Session = { familyId: string; familyName: string; renewedUntil: Date | null };

export const cleanFamilyName = (typed: string): string => typed.trim().replace(/\s+/g, " ").toLowerCase();

function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Only the hash is stored, so a leaked database does not hand out working sessions. */
async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function signIn(db: Database, typedName: string, password: string, now: Date): Promise<SignInResult> {
  if (password.length > MAX_PASSWORD_LENGTH) return { ok: false, reason: "wrong" };
  const name = cleanFamilyName(typedName);
  const [known] = await db.select({ id: families.id }).from(families).where(eq(families.name, name));
  if (!known) {
    // Same work as a real check, so the answer time does not reveal which names exist.
    await hashPassword(password);
    return { ok: false, reason: "wrong" };
  }

  // The attempt is counted before the password is checked; parallel guesses cannot slip past the limit.
  const [family] = await db
    .update(families)
    .set({
      failedLogins: sql`case when ${families.failedLogins} + 1 >= ${MAX_FAILED_LOGINS} then 0 else ${families.failedLogins} + 1 end`,
      lockedUntil: sql`case when ${families.failedLogins} + 1 >= ${MAX_FAILED_LOGINS} then ${new Date(now.getTime() + LOCK_MS).toISOString()}::timestamptz else null end`,
    })
    .where(and(eq(families.id, known.id), or(isNull(families.lockedUntil), lte(families.lockedUntil, now))))
    .returning({ id: families.id, name: families.name, passwordHash: families.passwordHash });
  if (!family) return { ok: false, reason: "locked" };
  if (!(await verifyPassword(password, family.passwordHash))) return { ok: false, reason: "wrong" };

  await db.update(families).set({ failedLogins: 0, lockedUntil: null }).where(eq(families.id, family.id));
  await db.delete(sessions).where(and(eq(sessions.familyId, family.id), lte(sessions.expiresAt, now)));
  const token = newToken();
  const expiresAt = new Date(now.getTime() + SESSION_MS);
  await db.insert(sessions).values({ familyId: family.id, tokenHash: await hashToken(token), expiresAt });
  return { ok: true, token, expiresAt, familyName: family.name };
}

export async function findSession(db: Database, token: string | undefined, now: Date): Promise<Session | null> {
  if (!token) return null;
  const tokenHash = await hashToken(token);
  const [found] = await db
    .select({ id: sessions.id, expiresAt: sessions.expiresAt, familyId: families.id, familyName: families.name })
    .from(sessions)
    .innerJoin(families, eq(families.id, sessions.familyId))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)));
  if (!found) return null;
  let renewedUntil: Date | null = null;
  if (found.expiresAt.getTime() - now.getTime() < SESSION_MS / 2) {
    renewedUntil = new Date(now.getTime() + SESSION_MS);
    await db.update(sessions).set({ expiresAt: renewedUntil }).where(eq(sessions.id, found.id));
  }
  return { familyId: found.familyId, familyName: found.familyName, renewedUntil };
}

export async function signOut(db: Database, token: string | undefined): Promise<void> {
  if (token) await db.delete(sessions).where(eq(sessions.tokenHash, await hashToken(token)));
}
