import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "MusicDNA — Discover Your Music Personality",
  description:
    "Connect your Spotify and uncover your unique music DNA — personality type, mood spectrum, alter ego, and a deep AI-powered personality report.",
  openGraph: {
    title: "MusicDNA",
    description: "Your music reveals who you really are.",
    type: "website",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MusicDNA",
    description: "Discover your music personality",
  },
  keywords: ["Spotify", "music personality", "music DNA", "Spotify Wrapped", "music analysis"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
