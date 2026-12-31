import type { NextRequest } from "next/server";
import { readJson, reply, setSessionCookie, unavailable } from "@/lib/auth/request";
import { SESSION_COOKIE, signIn, signOut } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";

const MAX_BODY_LENGTH = 2000;

export async function POST(request: NextRequest) {
  const body = await readJson(request, MAX_BODY_LENGTH);
  const { name, password } = (body ?? {}) as { name?: unknown; password?: unknown };
  if (typeof name !== "string" || typeof password !== "string" || !name.trim() || !password) {
    return reply(400, { error: "invalid" });
  }
  try {
    const result = await signIn(getDb(), name, password, new Date());
    if (!result.ok) return reply(result.reason === "locked" ? 429 : 401, { error: result.reason });
    const response = reply(200, { family: result.familyName });
    setSessionCookie(response, result.token, result.expiresAt);
    return response;
  } catch (error) {
    return unavailable(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await signOut(getDb(), request.cookies.get(SESSION_COOKIE)?.value);
    const response = reply(200, {});
    setSessionCookie(response, "", new Date(0));
    return response;
  } catch (error) {
    return unavailable(error);
  }
}
