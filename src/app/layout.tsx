import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "柯背单词 — 奇趣英语岛",
  description: "一个让孩子在探索、经营和交朋友中自然学习英语的快乐世界。",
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
