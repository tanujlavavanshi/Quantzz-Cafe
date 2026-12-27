import { NextResponse } from "next/server";
import { z } from "zod";
import { readDB, writeDB } from "@/lib/db";
import type { MenuItem } from "@/lib/types";

const createMenuSchema = z.object({
  name: z.string().min(2).max(80),
  category: z.enum(["kaapi", "chai", "espresso", "bakery", "kitchen", "roastery"]),
  description: z.string().min(2).max(400),
  price: z.number().positive().max(10000),
  isVeg: z.boolean().default(true),
  isJain: z.boolean().optional(),
  tags: z.array(z.string()).default(["Pure Veg"]),
  image: z.string().url().optional(),
  customizable: z.boolean().optional(),
  isBean: z.boolean().optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const jain = searchParams.get("jain") === "true";
  const db = readDB();

  let items = db.menu;
  if (category && category !== "all") {
    items = items.filter((m) => m.category === category);
  }
  if (jain) {
    items = items.filter((m) => m.isJain);
  }

  return NextResponse.json({ items, total: items.length });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createMenuSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid menu item payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = readDB();
    const newItem: MenuItem = {
      id: `item-${Date.now()}`,
      name: parsed.data.name,
      category: parsed.data.category,
      description: parsed.data.description,
      price: parsed.data.price,
      isVeg: parsed.data.isVeg,
      isJain: parsed.data.isJain,
      tags: parsed.data.tags as MenuItem["tags"],
      image:
        parsed.data.image ||
        "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=900&q=80",
      gradient: "from-violet-900/50 via-slate-950 to-black",
      customizable: parsed.data.customizable ?? ["kaapi", "chai", "espresso"].includes(parsed.data.category),
      isBean: parsed.data.isBean ?? parsed.data.category === "roastery",
    };

    writeDB({ ...db, menu: [newItem, ...db.menu] });
    return NextResponse.json({ item: newItem }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}