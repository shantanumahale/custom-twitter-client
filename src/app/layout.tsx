import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "X Client",
  description: "Custom X (Twitter) Client",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="text-white antialiased">{children}</body>
    </html>
  );
}
