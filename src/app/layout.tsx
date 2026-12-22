import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body" });
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-head", axes: ["opsz", "wdth"] });

export const metadata: Metadata = {
  title: "Kuldeep Tanwar — App Development Specialist",
  description:
    "Kuldeep Tanwar, founder of Arleven Studios, builds the world's best mobile apps. 12+ years, 100+ apps launched, $100M+ in product value. Taking startups from 0 to unicorn.",
  openGraph: {
    title: "Kuldeep Tanwar — I build the world's best apps",
    description: "12+ years. 100+ apps. $100M+ in product value. From 0 to unicorn.",
    images: ["/assets/kuldeep.png"],
  },
  icons: { icon: "/assets/kuldeep.png" },
};

export const viewport: Viewport = { themeColor: "#07070a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
