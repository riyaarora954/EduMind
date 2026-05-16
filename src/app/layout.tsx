import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Providers } from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EduMind - AI-Powered Personalized Learning",
  description: "Your AI Study Partner, Personalized for You.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col bg-[#0f0f0f] text-[#e0e0e0] selection:bg-indigo-500/30">
        {/* Subtle dot grid */}
        <div className="fixed inset-0 z-[-1] bg-[radial-gradient(circle,#ffffff08_1px,transparent_1px)] bg-[size:28px_28px]"></div>
        {/* Indigo top-left orb */}
        <div className="fixed left-0 top-0 z-[-1] h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/10 blur-[140px]"></div>
        {/* Cyan bottom-right orb */}
        <div className="fixed right-0 bottom-0 z-[-1] h-[500px] w-[500px] translate-x-1/3 translate-y-1/3 rounded-full bg-cyan-500/8 blur-[130px]"></div>
        {/* Emerald mid accent */}
        <div className="fixed left-1/2 bottom-1/4 z-[-1] h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-emerald-600/5 blur-[100px]"></div>
        <Providers>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </Providers>
        <Toaster theme="dark" />
      </body>
    </html>
  );
}
