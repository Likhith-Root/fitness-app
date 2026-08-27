import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AppNav } from "@/components/AppNav";
import { PwaRegister } from "@/components/PwaRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "HostelFit",
  description: "Food, workout, and habit tracker for hostel life.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "HostelFit",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icons/icon-512.png",
    apple: "/icons/icon-512.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#111111",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <PwaRegister />
        <AppNav />
        {children}
      </body>
    </html>
  );
}
