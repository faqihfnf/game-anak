import type { NextRequest } from "next/server";
import { readJson, reply, setSessionCookie, unavailable } from "@/lib/auth/request";
import { findSession, SESSION_COOKIE } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { MAX_BODY_LENGTH, readSyncRequest } from "@/lib/sync/protocol";
import { syncFamily } from "@/lib/sync/server";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return reply(401, { error: "signed-out" });
  const now = Date.now();
  try {
    const db = getDb();
    const session = await findSession(db, token, new Date(now));
    if (!session) return reply(401, { error: "signed-out" });
    const sync = readSyncRequest(await readJson(request, MAX_BODY_LENGTH), now);
    if (!sync) return reply(400, { error: "invalid" });
    const response = reply(200, await syncFamily(db, session.familyId, sync, now));
    if (session.renewedUntil) setSessionCookie(response, token, session.renewedUntil);
    return response;
  } catch (error) {
    return unavailable(error);
  }
}
