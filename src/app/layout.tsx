import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppSidebar, MobileHeader } from "@/components/layout/Shell";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Vietnam SME Cost Manager",
  description: "Manage your business costs, tax, and insurance with 2026 regulations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn(inter.variable, "font-sans antialiased bg-muted/40")}>
        <AppSidebar />
        <div className="flex flex-col md:pl-64 min-h-screen relative overflow-hidden">
          {/* Global Animated Background - Fixed position to cover entire screen and ignoring padding */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-20 pointer-events-none">
            <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-purple-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
            <div className="absolute top-[20%] left-[-10%] w-96 h-96 bg-pink-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-[-20%] right-[20%] w-96 h-96 bg-indigo-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>
          </div>

          <MobileHeader />
          <main className="flex-1 p-4 md:p-6 lg:p-8 relative z-10">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
