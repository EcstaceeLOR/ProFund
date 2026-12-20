import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ProFund - Research worth backing",
    template: "%s | ProFund",
  },
  description:
    "A verified research opportunity network connecting Nigerian researchers with the resources they need next.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
