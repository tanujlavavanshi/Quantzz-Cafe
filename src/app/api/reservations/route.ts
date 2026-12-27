import { NextResponse } from "next/server";
import { z } from "zod";
import { readDB, writeDB } from "@/lib/db";
import type { Reservation } from "@/lib/types";

const createReservationSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  phone: z.string().min(6).max(20),
  date: z.string().min(8),
  time: z.string().min(4),
  partySize: z.number().int().min(1).max(16),
  zone: z.enum(["Window Bar", "Roastery Lounge", "AC Study Booths", "Terrace Courtyard"]),
  tableId: z.string().min(2),
  occasion: z.enum(["Work", "Date", "Birthday", "Adda / Friends", "Meeting", "Casual"]).default("Casual"),
  notes: z.string().max(300).optional(),
});

export async function GET() {
  const db = readDB();
  return NextResponse.json({ reservations: db.reservations, tables: db.tables });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createReservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid reservation payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = readDB();
    const reservation: Reservation = {
      id: `res-${Date.now()}`,
      code: `QZ-R${111 + db.reservations.length}`,
      ...parsed.data,
      status: "confirmed",
      createdAt: Date.now(),
    };

    writeDB({
      ...db,
      reservations: [reservation, ...db.reservations],
      tables: db.tables.map((t) => (t.id === reservation.tableId ? { ...t, status: "reserved" } : t)),
    });

    return NextResponse.json({ reservation }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}