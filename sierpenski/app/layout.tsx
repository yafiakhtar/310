import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sierpinski Chaos Game",
  description:
    "A minimal, elegant visualization of the Sierpinski Triangle built with the chaos game algorithm."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
