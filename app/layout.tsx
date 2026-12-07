import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "智能报修小助手",
  description: "办公设备报修、同组共享与 AI 排查建议",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
