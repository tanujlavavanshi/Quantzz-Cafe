import { NextResponse } from "next/server";
import { z } from "zod";
import { readDB, writeDB } from "@/lib/db";
import type { OrderRecord } from "@/lib/types";

const createOrderSchema = z.object({
  customerName: z.string().min(1).max(80),
  customerPhone: z.string().optional(),
  customerEmail: z.string().email().optional().or(z.literal("")),
  gstin: z.string().max(20).optional(),
  paymentMethod: z.enum(["upi-gpay", "upi-phonepe", "upi-paytm", "upi-qr", "counter-cash"]).optional(),
  mode: z.enum(["pickup", "dine-in", "delivery"]),
  tableNumber: z.string().optional(),
  deliveryAddress: z.string().optional(),
  scheduledFor: z.string().default("ASAP"),
  tipPercent: z.number().min(0).max(50).default(0),
  promoCode: z.string().optional(),
  items: z
    .array(
      z.object({
        name: z.string().min(1),
        quantity: z.number().int().positive().max(50),
        unitPrice: z.number().positive(),
        summary: z.string().default("Standard prep"),
      })
    )
    .min(1),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const db = readDB();
  const orders = status ? db.orders.filter((o) => o.status === status) : db.orders;
  return NextResponse.json({ orders, total: orders.length });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = readDB();
    const subtotal = +parsed.data.items.reduce((s, it) => s + it.unitPrice * it.quantity, 0).toFixed(2);
    const cleanPromo = parsed.data.promoCode?.trim().toUpperCase();
    let discount = 0;

    if (cleanPromo) {
      const found = db.promos.find((p) => p.code === cleanPromo && p.active && subtotal >= p.minOrder);
      if (found) {
        discount =
          found.type === "percent"
            ? +((subtotal * found.value) / 100).toFixed(2)
            : Math.min(found.value, subtotal);
      }
    }

    const delivery = parsed.data.mode === "delivery" ? db.settings.deliveryFee : 0;
    const taxable = Math.max(0, subtotal - discount);
    const tax = +(taxable * db.settings.taxRate).toFixed(2);
    const tip = +((taxable * parsed.data.tipPercent) / 100).toFixed(2);
    const total = +(taxable + tax + tip + delivery).toFixed(2);

    const order: OrderRecord = {
      id: `ord-${Date.now()}`,
      code: `#QZ-${405 + db.orders.length}`,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      customerEmail: parsed.data.customerEmail || undefined,
      gstin: parsed.data.gstin,
      paymentMethod: parsed.data.paymentMethod,
      mode: parsed.data.mode,
      tableNumber: parsed.data.tableNumber,
      deliveryAddress: parsed.data.deliveryAddress,
      scheduledFor: parsed.data.scheduledFor,
      items: parsed.data.items,
      subtotal,
      discount,
      tip,
      tax,
      total,
      promoCode: discount > 0 ? cleanPromo : undefined,
      status: "new",
      createdAt: Date.now(),
    };

    writeDB({ ...db, orders: [order, ...db.orders] });
    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}