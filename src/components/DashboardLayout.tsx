"use client";

import Link from "next/link";
import { LayoutDashboard, BookOpen, PenTool, MessageSquare, LineChart, Settings, Bell } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface DashboardLayoutProps {
  children: React.ReactNode;
  activePath?: string;
}

import { useSession } from "next-auth/react";
import { SignOutButton } from "./SignOutButton";

export default function DashboardLayout({ children, activePath = "/dashboard" }: DashboardLayoutProps) {
  const { data: session } = useSession();
  const userName = session?.user?.name || "Student";
  const userEmail = session?.user?.email || "student@edumind.ai";
  const initials = userName.substring(0, 2).toUpperCase();

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Study Plan", href: "/study", icon: BookOpen },
    { name: "Quiz", href: "/quiz", icon: PenTool },
    { name: "Mentor Chat", href: "/mentor", icon: MessageSquare },
    { name: "Progress", href: "/progress", icon: LineChart },
  ];

  return (
    <div className="flex h-screen bg-[#0f0f0f] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/7 bg-[#111111] backdrop-blur-md hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-white/7">
          <span className="font-bold text-xl bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">EduMind</span>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePath === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${isActive ? 'bg-indigo-500/15 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.15)] border border-indigo-500/20' : 'text-[#888] hover:text-[#e0e0e0] hover:bg-white/5 border border-transparent'}`}>
                  <Icon className="h-5 w-5" />
                  <span className="font-medium text-sm">{item.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-white/7">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <Avatar className="h-9 w-9 border border-indigo-500/30 ring-1 ring-indigo-500/10">
              <AvatarImage src="" />
              <AvatarFallback className="bg-indigo-600 text-xs">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate">{userName}</span>
              <span className="text-xs text-slate-500 truncate">{userEmail}</span>
            </div>
          </div>
          <SignOutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <div className="fixed top-0 right-0 z-[-1] h-[400px] w-[400px] translate-x-1/3 -translate-y-1/3 rounded-full bg-indigo-500/8 blur-[100px]"></div>
        
        {/* Top Header */}
        <header className="h-16 border-b border-white/7 bg-[#111111]/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-10">
          <div className="md:hidden font-bold text-lg bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">EduMind</div>
          <div className="hidden md:block text-lg font-semibold text-[#e0e0e0]">
            {navItems.find(item => item.href === activePath)?.name || "Dashboard"}
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white rounded-full">
              <Bell className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white rounded-full">
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </header>
        
        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6 z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
