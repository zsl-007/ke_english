import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ke English — Fruit Shop",
  description: "A happy little shop where English comes to life.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
