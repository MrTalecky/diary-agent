import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { existsSync, mkdirSync } from "fs";

export const marks = sqliteTable("marks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subject: text("subject").notNull(),
  value: integer("value").notNull(),
  weight: real("weight").notNull().default(1),
  date: text("date").notNull(),
  comment: text("comment"),
  syncedAt: text("synced_at").notNull(),
});

export const lessons = sqliteTable("lessons", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subject: text("subject").notNull(),
  date: text("date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  room: text("room"),
  teacher: text("teacher"),
  homework: text("homework"),
  syncedAt: text("synced_at").notNull(),
});

export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: text("created_at").notNull(),
});

export type Mark = typeof marks.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;

const DB_PATH = "./data/diary.db";

const INIT_SQL = [
  `CREATE TABLE IF NOT EXISTS marks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject TEXT NOT NULL,
    value INTEGER NOT NULL,
    weight REAL NOT NULL DEFAULT 1,
    date TEXT NOT NULL,
    comment TEXT,
    synced_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject TEXT NOT NULL,
    date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    room TEXT,
    teacher TEXT,
    homework TEXT,
    synced_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_marks_unique
    ON marks(subject, value, weight, date)`,
  `CREATE INDEX IF NOT EXISTS idx_marks_date ON marks(date)`,
  `CREATE INDEX IF NOT EXISTS idx_lessons_date ON lessons(date)`,
];

export function getDb() {
  if (!existsSync("./data")) {
    mkdirSync("./data", { recursive: true });
  }
  const sqlite = new Database(DB_PATH);
  sqlite.pragma("journal_mode = WAL");
  for (const sql of INIT_SQL) {
    sqlite.prepare(sql).run();
  }
  return drizzle(sqlite);
}
