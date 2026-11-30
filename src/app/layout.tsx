import type { Metadata } from "next";
import { Manrope, Frank_Ruhl_Libre } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Header } from "@/components/Header";
import { getMenuColumns } from "@/lib/subjects";
import { getCurrentParsha } from "@/lib/currentParsha";
import { getPlaylistByName, getTotalVideoCount, slugify } from "@/lib/data";
import { Footer } from "@/components/Footer";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const frankRuhl = Frank_Ruhl_Libre({
  variable: "--font-frank-ruhl",
  subsets: ["hebrew", "latin"],
  weight: ["500", "700"],
});

// Re-render hourly so "This week" in the menu rolls over without a redeploy.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Rabbi Levi Wolosow",
  description:
    "Continuing the Torah legacy of Rabbi Levi Yitzchok Wolosow z\"l — over 500 recorded classes on Chumash, Talmud, Tanya, and more.",
  openGraph: {
    title: "Rabbi Levi Wolosow",
    description:
      "Over 500 recorded Torah classes by Rabbi Levi Wolosow z\"l",
    type: "website",
    images: [
      {
        url: "/rabbi-levi.jpg",
        width: 800,
        height: 600,
        alt: "Rabbi Levi Wolosow z\"l",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const parsha = getCurrentParsha();
  const playlist = parsha ? getPlaylistByName(parsha.name) : undefined;
  const thisWeek =
    parsha && playlist
      ? { name: parsha.name, count: playlist.videos.length, href: `/parsha/${slugify(parsha.name)}` }
      : null;

  return (
    <html lang="en">
      <body className={`${manrope.variable} ${frankRuhl.variable} antialiased`}>
        <Header
          columns={getMenuColumns()}
          totalClasses={getTotalVideoCount()}
          thisWeek={thisWeek}
        />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
