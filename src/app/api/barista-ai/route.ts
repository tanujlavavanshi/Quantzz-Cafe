import { NextResponse } from "next/server";
import { INITIAL_MENU } from "@/data/seed";

export async function POST(req: Request) {
  try {
    const { message = "" } = (await req.json()) as { message?: string };
    const q = message.toLowerCase();

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const menuSummary = INITIAL_MENU.map(
        (m) => `- ${m.id}: ${m.name} (₹${m.price}, ${m.isVeg ? "Veg" : "Non-Veg"}${m.isJain ? ", Jain" : ""}) — ${m.description}`
      ).join("\n");

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `You are Quantzz Barista AI, a warm, concise Indian specialty cafe barista at Quantzz Cafe Koregaon Park, Pune. Recommend 2-3 exact items from the menu below matching the guest's request. Keep reply under 60 words and warm/friendly. Also end with a JSON array of recommended item IDs on the last line formatted as IDS:["id1","id2"].\n\nMenu:\n${menuSummary}\n\nGuest: ${message}`,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const rawText: string = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const match = rawText.match(/IDS:\s*(\[[^\]]+\])/);
        let ids: string[] = [];
        if (match) {
          try {
            ids = JSON.parse(match[1]);
          } catch {
            ids = [];
          }
        }
        const reply = rawText.replace(/IDS:\s*\[[^\]]+\]/, "").trim();
        if (reply) {
          return NextResponse.json({ reply, recommendedIds: ids, source: "gemini" });
        }
      }
    }

    // Smart local fallback engine (always works without API key)
    let ids: string[] = ["chikmagalur-kaapi", "bun-maska"];
    let reply = "Namaste! For a classic Pune start, try our **Brass Dabara Filter Kaapi** paired with warm **Irani Bun Maska**. Rich, frothy & comforting!";

    if (q.includes("jain")) {
      ids = ["jain-avo-toast", "kesar-pistachio-latte", "nankhatai"];
      reply = "Absolutely — 100% Jain (no onion, no garlic)! I recommend the **Jain Guac & Raw Banana Crisp Toast** with a **Kesar Badam Pistachio Latte** and eggless **Cardamom Nankhatai**.";
    } else if (q.includes("cold") || q.includes("hot weather") || q.includes("summer") || q.includes("iced") || q.includes("refresh")) {
      ids = ["jaggery-cold-kaapi", "kokum-espresso-tonic", "alphonso-cold-brew"];
      reply = "Beat the heat with something bright & chilled! Go for our **Madras Jaggery Cold Kaapi**, the sparkling **Kokum Yuzu Espresso Tonic**, or **Alphonso Mango Cold Foam Brew**.";
    } else if (q.includes("chai") || q.includes("tea") || q.includes("rain") || q.includes("monsoon")) {
      ids = ["kulhad-masala-chai", "bun-maska", "samosa-puff"];
      reply = "Rainy-day perfection! Our **Kulhad Kadak Adrak Chai** simmered with ginger & tulsi pairs wonderfully with **Warm Bun Maska** and a **Baked Punjabi Samosa Puff**.";
    } else if (q.includes("sweet") || q.includes("dessert") || q.includes("cake") || q.includes("tiramisu")) {
      ids = ["kaapi-tiramisu", "ghee-croissant", "kesar-pistachio-latte"];
      reply = "Treat yourself! Our eggless **Filter Kaapi Tiramisu Cup** and **Desi Ghee & Honey Croissant** are crowd favourites alongside a **Kesar Pistachio Latte**.";
    } else if (q.includes("spicy") || q.includes("hungry") || q.includes("food") || q.includes("snack") || q.includes("lunch")) {
      ids = ["paneer-tikka-melt", "vada-pav-bao", "jamun-mint-cooler"];
      reply = "Craving a filling bite? Try our **Smoked Paneer Tikka Sourdough** or **Bombay Vada Pav Bao**, cooled down with a **Kala Khatta & Mint Fizz**!";
    } else if (q.includes("bean") || q.includes("home") || q.includes("gift") || q.includes("roast")) {
      ids = ["chikmagalur-beans", "araku-beans", "brass-dabara-set"];
      reply = "Bringing Quantzz home? Grab our **Chikmagalur Estate Blend (250g)** for daily kaapi, the floral **Araku Valley Lot #042**, or a solid **Brass Davara Set**.";
    }

    return NextResponse.json({ reply, recommendedIds: ids, source: "local-smart" });
  } catch {
    return NextResponse.json({
      reply: "Namaste! Try our signature **Brass Dabara Filter Kaapi** and **Kesar Badam Pistachio Latte** today.",
      recommendedIds: ["chikmagalur-kaapi", "kesar-pistachio-latte"],
      source: "fallback",
    });
  }
}