import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Manga Translator Pro",
  description: "AI-powered manga translation tool",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} antialiased bg-slate-950 text-slate-100 min-h-screen selection:bg-purple-500/30 selection:text-purple-200`}
      >
        <div className="relative min-h-screen flex flex-col">
          <Navbar />
          <div className="flex-1 pt-16">
            {children}
          </div>

          {/* Background Effects */}
          <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950" />
          <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-purple-600/10 blur-[100px] rounded-full -z-10 pointer-events-none" />
        </div>
      </body>
    </html>
  );
}
