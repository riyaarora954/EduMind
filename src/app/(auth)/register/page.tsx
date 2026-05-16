"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Sparkles, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password) return;
    
    setIsLoading(true);
    
    // In a real app, you'd call an API to create the user first
    // For now, we'll just sign them in directly using our mock auth
    const result = await signIn("credentials", {
      email: formData.email,
      password: formData.password,
      redirect: false,
    });
    
    if (result?.error) {
      setIsLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f] p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-[100px] -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600/12 rounded-full blur-[100px] translate-y-1/2"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle,#ffffff08_1px,transparent_1px)] bg-[size:28px_28px]"></div>
      </div>

      <div className="w-full max-w-md z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-10 w-10 bg-indigo-500/15 rounded-xl border border-indigo-500/30 flex items-center justify-center shadow-[0_0_16px_rgba(99,102,241,0.2)]">
              <Sparkles className="h-5 w-5 text-indigo-400" />
            </div>
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">EduMind</span>
          </Link>
        </div>

        <Card className="bg-[#141414]/80 border-white/8 backdrop-blur-xl shadow-[0_8px_40px_rgba(0,0,0,0.6)]">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-2xl font-bold text-center text-white">Create an account</CardTitle>
            <CardDescription className="text-center text-slate-400">
              Enter your details to get started with EduMind
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <Button 
                variant="outline" 
                onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
                className="w-full bg-white/5 border-white/8 hover:bg-white/10 hover:border-white/15 text-[#ccc] transition-all py-6"
              >
                <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Continue with Google
              </Button>
            </div>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#141414] px-2 text-[#555] rounded">
                  Or continue with
                </span>
              </div>
            </div>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-[#ccc]">First name</Label>
                  <Input 
                    id="firstName" 
                    placeholder="Alex" 
                    value={formData.firstName}
                    onChange={handleChange}
                    autoComplete="given-name"
                    className="bg-black/30 border-white/8 text-[#e0e0e0] focus:border-indigo-500/50" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-[#ccc]">Last name</Label>
                  <Input 
                    id="lastName" 
                    placeholder="Smith" 
                    value={formData.lastName}
                    onChange={handleChange}
                    autoComplete="family-name"
                    className="bg-black/30 border-white/8 text-[#e0e0e0] focus:border-indigo-500/50" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[#ccc]">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="m@example.com" 
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  className="bg-black/30 border-white/8 text-[#e0e0e0] focus:border-indigo-500/50" 
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[#ccc]">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  className="bg-black/30 border-white/8 text-[#e0e0e0] focus:border-indigo-500/50" 
                  required
                />
              </div>
              <Button type="submit" disabled={isLoading} className="w-full bg-indigo-600 hover:bg-indigo-700 shadow-[0_0_24px_rgba(99,102,241,0.35)] transition-all">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Create Account
              </Button>
            </form>
          </CardContent>
          <CardFooter>
            <div className="text-sm text-[#666] text-center w-full">
              Already have an account?{" "}
              <Link href="/login" className="text-indigo-400 hover:text-indigo-300 hover:underline font-medium">
                Sign in
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
