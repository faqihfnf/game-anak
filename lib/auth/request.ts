import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "./session";

export const reply = (status: number, body: object): NextResponse =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export function setSessionCookie(response: NextResponse, token: string, expires: Date): void {
  response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, secure: true, sameSite: "lax", path: "/", expires });
}

/**
 * Reads a small JSON body, or null. The content type is required because a form on another site
 * cannot send it without asking this server first.
 */
export async function readJson(request: NextRequest, maxLength: number): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  if (Number(request.headers.get("content-length") ?? 0) > maxLength) return null;
  const body = await request.text();
  if (body.length > maxLength) return null;
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

/** Database errors carry the query values, which include nicknames. Only the kind of error is logged. */
export function unavailable(error: unknown): NextResponse {
  const cause = error instanceof Error && error.cause ? error.cause : error;
  const code = typeof cause === "object" && cause !== null && "code" in cause ? String(cause.code) : "";
  console.error("Database request failed:", cause instanceof Error ? cause.name : typeof cause, code);
  return reply(503, { error: "unavailable" });
}
