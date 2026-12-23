import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const heading = JetBrains_Mono({ subsets: ["latin"], variable: "--font-heading" });
const body = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-body" });

const title = "Alan Bermudez | Links";
const description = "Projects, social profiles and contact. Proyectos, redes y contacto.";

export const metadata: Metadata = {
  metadataBase: new URL("https://links.aibm.dev"),
  title,
  description,
  openGraph: { title, description, url: "/", images: ["/profile.jpg"] },
  twitter: { card: "summary", title, description, images: ["/profile.jpg"], creator: "@alanibm" },
};
export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
