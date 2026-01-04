// src/app/layout.tsx (แก้ไขไฟล์เดิม)
import type { Metadata } from "next";
import { Inter } from "next/font/google"; // หรือฟอนต์อื่นตามชอบ
import "./globals.css";
import { Toaster } from "@/components/ui/sonner"; // Import Sonner

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TUNorth BRMS",
  description: "ระบบจองห้องประชุม",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className={inter.className}>
        {children}
        <Toaster /> {/* แปะไว้ตรงนี้เพื่อให้แจ้งเตือนทำงานได้ทุกหน้า */}
      </body>
    </html>
  );
}