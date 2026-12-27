import { NextResponse } from "next/server";
import { z } from "zod";
import { readDB, writeDB } from "@/lib/db";

const patchMenuSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  price: z.number().positive().max(10000).optional(),
  description: z.string().min(2).max(400).optional(),
  soldOut: z.boolean().optional(),
  featured: z.boolean().optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchMenuSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update", details: parsed.error.flatten() }, { status: 400 });
    }

    const db = readDB();
    const existing = db.menu.find((m) => m.id === id);
    if (!existing) {
      return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
    }

    const updated = { ...existing, ...parsed.data };
    writeDB({
      ...db,
      menu: db.menu.map((m) => (m.id === id ? updated : m)),
    });
    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const db = readDB();
  const exists = db.menu.some((m) => m.id === id);
  if (!exists) {
    return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
  }

  writeDB({ ...db, menu: db.menu.filter((m) => m.id !== id) });
  return NextResponse.json({ deleted: id });
}