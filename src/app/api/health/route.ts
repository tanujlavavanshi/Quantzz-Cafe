import { NextResponse } from "next/server";
import { getStorageMode, readDB } from "@/lib/db";

export async function GET() {
  const db = readDB();
  return NextResponse.json({
    ok: true,
    service: "quantzz-cafe-api",
    location: "Koregaon Park, Pune",
    storage: getStorageMode(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    counts: {
      menu: db.menu.length,
      orders: db.orders.length,
      reservations: db.reservations.length,
      tables: db.tables.length,
    },
    updatedAt: db.updatedAt,
  });
}