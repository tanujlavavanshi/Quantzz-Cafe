import type { CartModifierSelection, OrderRecord, Reservation } from "./types";

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function computeModifierDelta(modifiers: CartModifierSelection): number {
  let delta = 0;
  if (modifiers.size === "Medium") delta += 40;
  if (modifiers.size === "Large") delta += 70;
  if (modifiers.milk === "Oat" || modifiers.milk === "Almond") delta += 50;
  if (modifiers.milk === "Soy") delta += 35;
  if (modifiers.shots === "Extra Strong") delta += 45;
  if (modifiers.shots === "Double Shot") delta += 75;
  if (modifiers.syrups?.length) {
    for (const s of modifiers.syrups) {
      if (s === "Jaggery / Gur") delta += 25;
      else if (s === "Kesar Saffron") delta += 55;
      else if (s === "Roasted Pistachio") delta += 50;
      else if (s === "Rose Cardamom") delta += 40;
      else if (s === "Malai Cold Foam") delta += 50;
      else delta += 40;
    }
  }
  return delta;
}

export function summarizeModifiers(m: CartModifierSelection): string {
  const parts: string[] = [];
  if (m.size) parts.push(m.size);
  if (m.milk && m.milk !== "Toned Milk") parts.push(`${m.milk}`);
  if (m.shots && m.shots !== "Standard") parts.push(m.shots);
  if (m.syrups?.length) parts.push(m.syrups.join(", "));
  if (typeof m.sweetness === "number" && m.sweetness !== 100) parts.push(`${m.sweetness}% Sugar`);
  if (m.ice && m.ice !== "Hot") parts.push(m.ice);
  if (m.grind) parts.push(m.grind);
  if (m.subscribe && m.subscribe !== "one-time") parts.push(`Sub (${m.subscribe})`);
  if (m.notes?.trim()) parts.push(`"${m.notes.trim()}"`);
  return parts.join(" · ") || "Standard prep";
}

export function elapsedMinutes(createdAt: number): number {
  return Math.max(0, Math.floor((Date.now() - createdAt) / 60000));
}

export function buildWhatsAppOrderLink(order: OrderRecord, cafePhone: string): string {
  const digits = cafePhone.replace(/[^0-9]/g, "");
  const itemsText = order.items.map((i) => `• ${i.quantity}x ${i.name} (${i.summary})`).join("\n");
  const msg = encodeURIComponent(
    `Namaste Quantzz Cafe! 🙏\nOrder: ${order.code}\nName: ${order.customerName}\nMode: ${order.mode.toUpperCase()}${order.tableNumber ? ` (${order.tableNumber})` : ""}\n\n${itemsText}\n\nTotal (incl. 5% GST): ${formatCurrency(order.total)}\nPlease share live prep updates!`
  );
  return `https://wa.me/${digits}?text=${msg}`;
}

export function downloadReservationICS(r: Reservation): void {
  const dateCompact = r.date.replace(/-/g, "");
  const [hh, mm] = r.time.split(":");
  const start = `${dateCompact}T${hh || "10"}${mm || "00"}00`;
  const endHour = String((Number(hh || 10) + 1) % 24).padStart(2, "0");
  const end = `${dateCompact}T${endHour}${mm || "00"}00`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Quantzz Cafe India//Reservation//EN",
    "BEGIN:VEVENT",
    `UID:${r.id}@quantzz.in`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Quantzz Cafe Table (${r.partySize} guests) - ${r.zone}`,
    `DESCRIPTION:Reservation ${r.code} for ${r.name}. Table ${r.tableId}. ${r.notes || ""}`,
    "LOCATION:Lane 7, Koregaon Park, Pune 411001",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `quantzz-reservation-${r.code}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}