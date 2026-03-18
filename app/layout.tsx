import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "diary-agent",
  description: "AI-агент для мониторинга успеваемости",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="bg-gray-50 text-gray-900 min-h-screen">{children}</body>
    </html>
  );
}
