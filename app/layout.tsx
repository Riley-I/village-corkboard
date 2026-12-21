import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Village Corkboard",
    template: "%s | Village Corkboard",
  },
  description:
    "Buy, sell and trade things grown and made by your neighbours. Local food, plants and handmade goods, close to home.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-CA"
      className={cn(
        "h-full antialiased",
        dmSans.variable,
        fraunces.variable
      )}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}