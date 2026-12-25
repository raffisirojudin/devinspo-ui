import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DevInspo UI — Inspirasi Desain & Generator Landing Page",
  description:
    "Ubah brief menjadi landing page siap pakai: pilih gaya, kategori, dan palet warna, lihat live preview, lalu salin kode HTML + Tailwind CSS atau React JSX.",
  applicationName: "DevInspo UI",
  keywords: ["landing page", "inspirasi desain", "tailwind css", "react", "generator kode", "UI"],
};

export const viewport: Viewport = {
  themeColor: "#08080d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#08080d] text-zinc-100">{children}</body>
    </html>
  );
}
