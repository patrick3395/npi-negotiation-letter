import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NPI Negotiation Letter Generator",
  description: "AI-powered repair request letter generator for home inspection negotiations",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
