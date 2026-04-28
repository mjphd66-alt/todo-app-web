import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Todo App",
  description: "待办事项管理应用 - 让生活井井有条",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Todo App",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: "Todo App",
    title: "Todo App - 待办事项管理",
    description: "待办事项管理应用 - 让生活井井有条",
  },
  twitter: {
    card: "summary",
    title: "Todo App",
    description: "待办事项管理应用 - 让生活井井有条",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#667eea",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background">
        <div className="flex-1 flex flex-col mobile-container">
          {children}
        </div>
      </body>
    </html>
  );
}