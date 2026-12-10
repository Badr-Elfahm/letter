import fs from "node:fs";
import path from "node:path";
import type { Database } from "./types";
import { seedDatabase } from "./seed";

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "db.json");

let cache: Database | null = null;

export function readDb(): Database {
  if (cache) return cache;

  if (!fs.existsSync(FILE)) {
    const seeded = seedDatabase();
    writeDb(seeded);
    return seeded;
  }

  cache = JSON.parse(fs.readFileSync(FILE, "utf8")) as Database;
  return cache;
}

export function writeDb(db: Database): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1), "utf8");
  fs.renameSync(tmp, FILE);
  cache = db;
}

/** Read, change and save the store. Throwing inside `fn` cancels the write. */
export function mutate<T>(fn: (db: Database) => T): T {
  const db = readDb();
  const result = fn(db);
  writeDb(db);
  return result;
}
