import type { Metadata } from "next";
import type React from "react";
import { Instrument_Sans } from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-provider";
import { siteUrl } from "@/lib/site-config";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "el yeipi",
  description:
    "Contenido cinematográfico para mostrar la esencia de tu marca, tu espacio y la experiencia de estar ahí.",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "el yeipi",
    images: [
      {
        url: "/og.jpg",
        width: 987,
        height: 555,
        alt: "el yeipi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={instrumentSans.variable}>
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
