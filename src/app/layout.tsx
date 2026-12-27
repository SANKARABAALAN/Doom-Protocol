import type { Metadata, Viewport } from "next";
import {
  Cinzel_Decorative,
  Orbitron,
  Bebas_Neue,
  Inter,
} from "next/font/google";
import "./globals.css";

const cinzelDecorative = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-cinzel-decorative",
  display: "swap",
});

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-orbitron",
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-bebas-neue",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VALKYRIE — THE DOOM PROTOCOL",
  description:
    "4 January 2027. 20 Teams. 4 Members Each. One Challenge. Free Registration. The protocol is sealed.",
  keywords: [
    "VALKYRIE",
    "The Doom Protocol",
    "Marvel Quiz",
    "Coding Challenge",
    "Web Development Event",
  ],
};

export const viewport: Viewport = {
  themeColor: "#030504",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzelDecorative.variable} ${orbitron.variable} ${bebasNeue.variable} ${inter.variable} dark`}
    >
      <body className="bg-[#030504] font-sans text-[#e6eceb] antialiased selection:bg-[#00D878]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
