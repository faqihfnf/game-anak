import { index, integer, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";

const time = (name: string) => timestamp(name, { withTimezone: true });

/** One row per family. Created with `pnpm family:create`; there is no public sign-up. */
export const families = pgTable("families", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Lower case, because it is typed by hand to sign in. */
  name: text("name").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  failedLogins: integer("failed_logins").notNull().default(0),
  lockedUntil: time("locked_until"),
  createdAt: time("created_at").notNull().defaultNow(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    familyId: uuid("family_id")
      .notNull()
      .references(() => families.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: time("expires_at").notNull(),
  },
  (table) => [index("sessions_family_id_idx").on(table.familyId)],
);

/** Ids are made on the device, so a child can be added without internet. */
export const childProfiles = pgTable(
  "child_profiles",
  {
    id: uuid("id").primaryKey(),
    familyId: uuid("family_id")
      .notNull()
      .references(() => families.id, { onDelete: "cascade" }),
    nickname: text("nickname").notNull(),
    avatar: text("avatar").notNull(),
    /** Levels finished before this moment do not count. */
    resetAt: time("reset_at"),
    /** Decides which name and avatar win when two devices changed them. */
    updatedAt: time("updated_at").notNull(),
    /** The row stays after removal, otherwise another device would bring the child back. */
    deletedAt: time("deleted_at"),
    createdAt: time("created_at").notNull().defaultNow(),
  },
  (table) => [index("child_profiles_family_id_idx").on(table.familyId)],
);

export const levelProgress = pgTable(
  "level_progress",
  {
    childId: uuid("child_id")
      .notNull()
      .references(() => childProfiles.id, { onDelete: "cascade" }),
    levelId: text("level_id").notNull(),
    completedAt: time("completed_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.childId, table.levelId] })],
);
