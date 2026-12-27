import { NextResponse } from "next/server";
import { z } from "zod";
import { readDB, writeDB } from "@/lib/db";

const patchOrderSchema = z.object({
  status: z.enum(["new", "brewing", "ready", "completed", "cancelled"]).optional(),
  rush: z.boolean().optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid order update", details: parsed.error.flatten() }, { status: 400 });
    }

    const db = readDB();
    const existing = db.orders.find((o) => o.id === id);
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updated = { ...existing, ...parsed.data };
    writeDB({
      ...db,
      orders: db.orders.map((o) => (o.id === id ? updated : o)),
    });
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}