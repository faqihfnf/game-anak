import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Database } from "@/lib/db/client";
import { childProfiles, families, levelProgress } from "@/lib/db/schema";
import { createTestDb } from "@/lib/db/testing";
import {
  activeProfile,
  createState,
  isUntouched,
  withActiveProfile,
  withLevelDone,
  withoutProfile,
  withoutProgress,
  withProfile,
  withProfileChange,
  type SavedState,
} from "@/lib/storage/state";
import { mergeSynced } from "./merge";
import { readSyncRequest, toSyncRequest } from "./protocol";
import { syncFamily } from "./server";

let db: Database;
let melati: string;
let mawar: string;
let clock: number;
const tick = () => (clock += 60_000);
const newId = () => crypto.randomUUID();

beforeAll(async () => {
  db = await createTestDb();
});

beforeEach(async () => {
  await db.delete(families);
  const rows = await db
    .insert(families)
    .values(["melati", "mawar"].map((name) => ({ name, passwordHash: "x" })))
    .returning({ id: families.id });
  [melati, mawar] = rows.map(({ id }) => id) as [string, string];
  clock = Date.parse("2027-01-01T08:00:00Z");
});

/** A phone or tablet: plays on its own, and only talks to the server when told to. */
class Device {
  state: SavedState = createState(newId);
  constructor(readonly familyId: () => string) {}

  finish = (levelId: string, at = tick()) => (this.state = withLevelDone(this.state, levelId, at));
  clear = () => (this.state = withoutProgress(this.state, tick()));
  rename = (id: string, nickname: string) => (this.state = withProfileChange(this.state, id, { nickname }, tick()));
  remove = (id: string) => (this.state = withoutProfile(this.state, id));
  add(nickname: string) {
    const id = newId();
    this.state = withActiveProfile(withProfile(this.state, { id, nickname, avatar: "frog" }, tick()), id);
    return id;
  }

  async sync(whileWaiting = () => {}) {
    const sent = toSyncRequest(this.state);
    // Through JSON and the validator, exactly like the route.
    const request = readSyncRequest(JSON.parse(JSON.stringify(sent)), tick())!;
    const received = await syncFamily(db, this.familyId(), request, clock);
    whileWaiting();
    this.state = mergeSynced(this.state, sent, received, newId);
  }

  get child() {
    return activeProfile(this.state);
  }
  get done() {
    return Object.keys(this.child.done).sort();
  }
  get names() {
    return this.state.profiles.map(({ nickname }) => nickname);
  }
}

const device = () => new Device(() => melati);

/** A phone and a tablet that already know the same child. */
async function pair() {
  const phone = device();
  const id = phone.add("Rara");
  await phone.sync();
  const tablet = device();
  await tablet.sync();
  return { phone, tablet, id };
}

describe("two devices", () => {
  it("share a child, and the empty default child makes room", async () => {
    const { phone, tablet, id } = await pair();
    expect(phone.names).toEqual(["Rara"]);
    expect(tablet.state).toMatchObject({ activeProfileId: id, profiles: [{ id, nickname: "Rara", avatar: "frog" }] });
  });

  it("keep both sides when they finish different levels offline", async () => {
    const { phone, tablet } = await pair();
    phone.finish("order-3");
    phone.finish("dots-house");
    tablet.finish("match-number-3");
    tablet.finish("dots-house");
    await phone.sync();
    await tablet.sync();
    await phone.sync();
    expect(phone.done).toEqual(["dots-house", "match-number-3", "order-3"]);
    expect(tablet.done).toEqual(phone.done);
  });

  it("keep a child that was already played on each of them", async () => {
    const phone = device();
    const tablet = device();
    phone.finish("order-3");
    tablet.finish("dots-house");
    await phone.sync();
    await tablet.sync();
    await phone.sync();
    expect(phone.state.profiles.map(({ done }) => Object.keys(done)).sort()).toEqual([["dots-house"], ["order-3"]]);
    expect(tablet.done).toEqual(["dots-house"]);
  });

  it("agree on the last name that was typed, whichever syncs first", async () => {
    const { phone, tablet, id } = await pair();
    phone.rename(id, "Rere");
    tablet.rename(id, "Kakak");
    await tablet.sync();
    await phone.sync();
    expect([phone.names, tablet.names]).toEqual([["Kakak"], ["Kakak"]]);
  });

  it("do not lose a level finished while a sync is on its way", async () => {
    const { phone, tablet } = await pair();
    await phone.sync(() => phone.finish("order-3"));
    expect(phone.done).toEqual(["order-3"]);
    await phone.sync();
    await tablet.sync();
    expect(tablet.done).toEqual(["order-3"]);
  });

  it("change nothing when the same data is sent twice or at the same time", async () => {
    const { phone, tablet } = await pair();
    phone.finish("order-3");
    tablet.finish("dots-house");
    await Promise.all([phone.sync(), tablet.sync(), phone.sync()]);
    await tablet.sync();
    await phone.sync();
    const before = phone.state;
    await phone.sync();
    expect(phone.state).toEqual(before);
    expect(phone.done).toEqual(["dots-house", "order-3"]);
  });
});

describe("clearing progress on one device", () => {
  it("clears the other one too, even if that one still has the old levels", async () => {
    const { phone, tablet } = await pair();
    phone.finish("order-3");
    await phone.sync();
    await tablet.sync();
    tablet.finish("dots-house"); // offline, before the reset
    phone.clear();
    await phone.sync();
    expect(phone.done).toEqual([]);
    await tablet.sync();
    expect(tablet.done).toEqual([]);
    await phone.sync();
    expect(phone.done).toEqual([]);
    expect(await db.select().from(levelProgress)).toEqual([]);
  });

  it("keeps what is finished afterwards, on either device", async () => {
    const { phone, tablet } = await pair();
    phone.finish("order-3");
    await phone.sync();
    await tablet.sync();
    phone.clear();
    phone.finish("match-number-3");
    tablet.finish("order-3"); // the same level again, after the reset
    await tablet.sync();
    await phone.sync();
    await tablet.sync();
    expect(phone.done).toEqual(["match-number-3", "order-3"]);
    expect(tablet.done).toEqual(phone.done);
  });

  it("only touches that child", async () => {
    const { phone, tablet, id } = await pair();
    phone.finish("order-3");
    phone.add("Adik");
    phone.finish("dots-house");
    phone.clear();
    await phone.sync();
    await tablet.sync();
    expect(tablet.state.profiles.find((profile) => profile.id === id)?.done).toHaveProperty("order-3");
  });
});

describe("removing a child", () => {
  it("removes it everywhere and does not come back from a device that was offline", async () => {
    const { phone, tablet, id } = await pair();
    phone.add("Adik");
    await phone.sync();
    phone.remove(id);
    tablet.finish("order-3");
    tablet.rename(id, "Masih ada");
    await phone.sync();
    await tablet.sync();
    await phone.sync();
    expect([phone.names, tablet.names]).toEqual([["Adik"], ["Adik"]]);
    expect(phone.state.removed).toEqual([]);
    const [row] = await db.select().from(childProfiles).where(eq(childProfiles.id, id));
    expect(row!.nickname).toBe("");
    expect(await db.select().from(levelProgress)).toEqual([]);
  });

  it("does not return when it is removed while a sync is on its way", async () => {
    const { phone, tablet, id } = await pair();
    phone.add("Adik");
    await phone.sync(() => phone.remove(id));
    expect(phone.names).toEqual(["Adik"]);
    await phone.sync();
    await tablet.sync();
    expect(tablet.names).toEqual(["Adik"]);
  });

  it("leaves a fresh default child when nobody is left", async () => {
    const { phone, tablet, id } = await pair();
    const other = phone.add("Adik");
    await phone.sync();
    await tablet.sync();
    phone.remove(id);
    tablet.remove(other);
    await phone.sync();
    await tablet.sync();
    expect(tablet.state.profiles).toHaveLength(1);
    expect(isUntouched(tablet.child)).toBe(true);
  });
});

describe("another family", () => {
  it("cannot read, change, clear or remove a child by its id", async () => {
    const { phone, id } = await pair();
    phone.finish("order-3");
    await phone.sync();
    const before = await db.select().from(childProfiles);
    const progress = await db.select().from(levelProgress);

    const profile = { id, nickname: "Dicuri", avatar: "bear", updatedAt: tick(), resetAt: clock, done: { "dots-house": clock } };
    const answer = await syncFamily(db, mawar, { profiles: [profile], removed: [] }, clock);
    expect(answer).toEqual({ profiles: [], removed: [] });
    expect(await syncFamily(db, mawar, { profiles: [], removed: [id] }, tick())).toEqual({ profiles: [], removed: [] });

    expect(await db.select().from(childProfiles)).toEqual(before);
    expect(await db.select().from(levelProgress)).toEqual(progress);
  });

  it("gets only its own children", async () => {
    await pair();
    const stranger = new Device(() => mawar);
    stranger.add("Budi");
    await stranger.sync();
    expect(stranger.names).toEqual(["Budi"]);
    const phone = device();
    await phone.sync();
    expect(phone.names).toEqual(["Rara"]);
  });
});

describe("reading a request", () => {
  const id = "11111111-1111-4111-8111-111111111111";

  it("refuses something that is not a sync request", () => {
    for (const body of [null, 1, "x", [], {}, { profiles: [] }, { profiles: {}, removed: [] }]) {
      expect(readSyncRequest(body, 1000), JSON.stringify(body)).toBeNull();
    }
  });

  it("skips or repairs bad parts", () => {
    const body = {
      profiles: [
        null,
        { id: "not-an-id" },
        { id, nickname: "  Nama yang sangat panjang  ", avatar: "<b>", updatedAt: "x", resetAt: -1, done: { "order-3": 9999, nope: 5, "dots-house": null } },
      ],
      removed: [id, id, 3, "'; drop table families"],
      familyId: "someone else",
    };
    expect(readSyncRequest(body, 1000)).toEqual({
      profiles: [{ id, nickname: "Nama yang sa", avatar: "cat", updatedAt: 0, resetAt: 0, done: { "order-3": 1000 } }],
      removed: [id],
    });
  });

  it("limits how much one request can hold", () => {
    const profiles = Array.from({ length: 50 }, () => ({ id: newId() }));
    const removed = Array.from({ length: 500 }, newId);
    const request = readSyncRequest({ profiles, removed }, 1000)!;
    expect([request.profiles.length, request.removed.length]).toEqual([24, 100]);
  });
});
