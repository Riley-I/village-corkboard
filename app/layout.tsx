import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { allowIndexing } from "@/lib/indexing";
import { cn } from "@/lib/utils";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Village Corkboard",
    template: "%s | Village Corkboard",
  },
  description:
    "Buy, sell and trade things grown and made by your neighbours. Local food, plants and handmade goods, close to home.",
  robots: allowIndexing ? undefined : { index: false, follow: false },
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
        spaceGrotesk.variable,
        plexMono.variable
      )}
    >
      <body className="flex min-h-full flex-col">
        <p
          role="note"
          className="bg-harvest px-4 py-2 text-center text-sm font-medium text-soil"
        >
          Demo site: a portfolio project by RileyIDesign.
        </p>
        {children}
      </body>
    </html>
  );
}