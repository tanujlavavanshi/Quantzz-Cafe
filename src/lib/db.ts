import fs from "fs";
import path from "path";
import {
  INITIAL_INVENTORY,
  INITIAL_MENU,
  INITIAL_ORDERS,
  INITIAL_PROMOS,
  INITIAL_RESERVATIONS,
  INITIAL_SETTINGS,
  INITIAL_TABLES,
} from "@/data/seed";
import type {
  CafeSettings,
  CafeTable,
  InventoryItem,
  MenuItem,
  OrderRecord,
  PromoCode,
  Reservation,
} from "@/lib/types";

export interface QuantzzDB {
  menu: MenuItem[];
  orders: OrderRecord[];
  tables: CafeTable[];
  reservations: Reservation[];
  inventory: InventoryItem[];
  promos: PromoCode[];
  settings: CafeSettings;
  updatedAt: string;
}

const DB_FILE = path.join(process.cwd(), "data", "quantzz-db.json");

function createSeedDB(): QuantzzDB {
  return {
    menu: structuredClone(INITIAL_MENU),
    orders: structuredClone(INITIAL_ORDERS),
    tables: structuredClone(INITIAL_TABLES),
    reservations: structuredClone(INITIAL_RESERVATIONS),
    inventory: structuredClone(INITIAL_INVENTORY),
    promos: structuredClone(INITIAL_PROMOS),
    settings: structuredClone(INITIAL_SETTINGS),
    updatedAt: new Date().toISOString(),
  };
}

// Keep a global singleton so serverless warm invocations & local dev share state cleanly
const globalForDb = globalThis as unknown as { __quantzzDb?: QuantzzDB };

export function readDB(): QuantzzDB {
  if (globalForDb.__quantzzDb) {
    return globalForDb.__quantzzDb;
  }

  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw) as QuantzzDB;
      globalForDb.__quantzzDb = parsed;
      return parsed;
    }
  } catch {
    // Read-only filesystem (e.g. Vercel serverless) — fall back to seed in memory
  }

  const seeded = createSeedDB();
  globalForDb.__quantzzDb = seeded;
  return seeded;
}

export function writeDB(next: QuantzzDB): QuantzzDB {
  next.updatedAt = new Date().toISOString();
  globalForDb.__quantzzDb = next;

  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // Ignore write failure on read-only serverless filesystems; in-memory state stays updated
  }

  return next;
}

export function getStorageMode(): "file" | "memory" | "postgres" {
  if (process.env.DATABASE_URL) return "postgres";
  if (process.env.VERCEL) return "memory";
  return "file";
}