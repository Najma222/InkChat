import type { Metadata, Viewport } from "next";
import { Baloo_Tamma_2, Baloo_Thambi_2, Bricolage_Grotesque, Kalam } from "next/font/google";
import "./globals.css";

const sans = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const hand = Kalam({ variable: "--font-kalam", subsets: ["latin", "devanagari"], weight: ["400", "700"] });
const kannada = Baloo_Tamma_2({ variable: "--font-kannada", subsets: ["kannada"], preload: false });
const tamil = Baloo_Thambi_2({ variable: "--font-tamil", subsets: ["tamil"], preload: false });

export const metadata: Metadata = {
  title: "InkChat: your book, as a group chat",
  description:
    "Turn any chapter, textbook page or article into a group chat with doodle stickers, voices and Indian languages. Built with Sarvam AI.",
};

export const viewport: Viewport = { themeColor: "#FAF9F6" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${hand.variable} ${kannada.variable} ${tamil.variable}`}>
      <body>{children}</body>
    </html>
  );
}
