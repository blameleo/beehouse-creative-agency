import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Beehouse",
  description: "Casting and creative hiring platform for talent and companies.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
