import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const heading = Fraunces({ subsets: ["latin"], variable: "--font-heading" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

const title = "Alan Bermudez | Links";
const description = "Projects, social profiles and contact. Proyectos, redes y contacto.";

export const metadata: Metadata = {
  metadataBase: new URL("https://links.aibm.dev"),
  title,
  description,
  openGraph: { title, description, url: "/", images: ["/profile.jpg"] },
  twitter: { card: "summary", title, description, images: ["/profile.jpg"], creator: "@alanibm" },
};
export const viewport: Viewport = { themeColor: "#1D356D" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
