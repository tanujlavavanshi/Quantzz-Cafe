import type { Metadata } from "next";
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { QuantzzProvider } from "@/store/useQuantzzStore";
import { SiteChrome } from "@/components/storefront/SiteChrome";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Quantzz Cafe & Roastery — Indian Origin. Kinetic Craft.",
  description: "Specialty Indian cafe website with Filter Kaapi, Kulhad Chai, Jain Kitchen, UPI checkout, GST billing, Barista AI, and live Admin KDS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${instrument.variable} ${jetbrainsMono.variable} dark`}>
      <body className="font-sans antialiased bg-canvas text-crema">
        <QuantzzProvider>
          <SiteChrome>{children}</SiteChrome>
        </QuantzzProvider>
      </body>
    </html>
  );
}