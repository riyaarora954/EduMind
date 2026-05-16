"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Target, AlertCircle, BookOpen, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";

export default function ProgressPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchProgress() {
      try {
        const res = await fetch("/api/agents/get-progress");
        const json = await res.json();
        if (res.ok) {
          setData(json);
        }
      } catch (err) {
        console.error("Failed to fetch progress", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchProgress();
  }, []);

  const getStatusColor = (status: string) => {
    switch(status) {
      case "Excellent": return "bg-green-500/20 text-green-400 border-green-500/30";
      case "Good": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "Fair": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "Needs Review": return "bg-red-500/20 text-red-400 border-red-500/30";
      default: return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout activePath="/progress">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="h-12 w-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
            <p className="text-slate-400 animate-pulse">Calculating your progress...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const stats = {
    avgScore: data?.avgScore || 0,
    streakDays: data?.streakDays || 0,
    planProgress: data?.planProgress || [],
    weakAreas: data?.weakAreas || []
  };

  return (
    <DashboardLayout activePath="/progress">
      <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#f0f0f0]">Learning Progress</h1>
          <p className="text-[#666] mt-1">Track your performance across your active study plans.</p>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-indigo-900/40 to-[#0f0f0f] border-indigo-500/20 col-span-1 md:col-span-2 shadow-[0_0_40px_rgba(99,102,241,0.08)]">
            <CardContent className="p-6 sm:p-8 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-300 mb-1">Overall Academic Score</p>
                <div className="flex items-baseline gap-2">
                  <h2 className="text-5xl sm:text-6xl font-bold text-white tracking-tighter">{stats.avgScore}<span className="text-3xl text-indigo-400">%</span></h2>
                </div>
                <p className="text-sm text-slate-400 mt-4 flex items-center gap-1.5">
                  <Trophy className="h-4 w-4 text-yellow-500" /> 
                  {stats.avgScore > 80 ? "Top performer" : stats.avgScore > 0 ? "Good academic standing" : "Start a quiz to see stats"}
                </p>
              </div>
              <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-full border-8 border-indigo-500/20 flex items-center justify-center relative shadow-[0_0_20px_rgba(99,102,241,0.15)]">
                <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                  <circle cx="50%" cy="50%" r="45%" stroke="currentColor" strokeWidth="8%" fill="transparent" className="text-indigo-500/10" />
                  <circle 
                    cx="50%" cy="50%" r="45%" 
                    stroke="currentColor" strokeWidth="8%" 
                    fill="transparent" 
                    strokeDasharray="283%" 
                    strokeDashoffset={`${283 - (stats.avgScore * 2.83)}%`} 
                    className="text-indigo-500 transition-all duration-1000 ease-out" 
                  />
                </svg>
                <Target className="h-8 w-8 sm:h-10 sm:w-10 text-indigo-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#141414] border-white/8 flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-slate-200">Study Streak</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-6">
                <div className="h-12 w-12 rounded-lg bg-orange-500/20 flex items-center justify-center border border-orange-500/30">
                  <span className="text-2xl">🔥</span>
                </div>
                <div>
                  <div className="text-3xl font-bold text-slate-100">{stats.streakDays} <span className="text-lg text-slate-400 font-normal">days</span></div>
                </div>
              </div>
              <div className="flex justify-between gap-1">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium border ${i < stats.streakDays ? 'bg-orange-500/20 border-orange-500/50 text-orange-400' : 'bg-white/5 border-white/10 text-slate-500'}`}>
                      {day}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Study Plan Detailed Progress */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-200">Course-wise Progress</h2>
            <Badge variant="outline" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
              {stats.planProgress.length} Active Plans
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {stats.planProgress.length > 0 ? stats.planProgress.map((plan: any) => (
              <Card key={plan.id} className="bg-[#141414] border-white/8 hover:border-indigo-500/30 transition-all duration-300 group overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex flex-col md:flex-row">
                    {/* Plan Info */}
                    <div className="p-6 flex-grow border-b md:border-b-0 md:border-r border-white/5">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <Badge className="mb-2 bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 border-none capitalize">
                            {plan.level}
                          </Badge>
                          <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">{plan.title}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-white">{plan.completion}%</p>
                          <p className="text-xs text-slate-500">Completed</p>
                        </div>
                      </div>
                      <Progress value={plan.completion} className="h-2 bg-white/5 [&>div]:bg-indigo-500" />
                    </div>

                    {/* Quiz Performance */}
                    <div className="p-6 md:w-64 bg-white/[0.02] flex flex-col justify-center items-center text-center">
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Quiz Performance</p>
                      <div className="flex items-center gap-2">
                        <span className={`text-3xl font-bold ${plan.avgScore >= 80 ? 'text-green-400' : plan.avgScore >= 60 ? 'text-blue-400' : 'text-slate-400'}`}>
                          {plan.avgScore}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{plan.quizCount} attempts taken</p>
                    </div>

                    {/* Actions */}
                    <div className="p-6 md:w-20 flex items-center justify-center bg-indigo-500/5 group-hover:bg-indigo-500/10 transition-colors">
                      <ChevronRight className="h-6 w-6 text-slate-600 group-hover:text-indigo-400 transition-all group-hover:translate-x-1" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <Card className="bg-[#141414] border-white/8 border-dashed p-12 text-center">
                <BookOpen className="h-12 w-12 text-white/5 mx-auto mb-4" />
                <p className="text-slate-500 max-w-xs mx-auto">You haven't started any study plans yet. Create a plan to see your detailed progress here.</p>
              </Card>
            )}
          </div>
        </div>

        {/* Weak Areas Summary */}
        {stats.weakAreas.length > 0 && (
          <Card className="bg-[#141414] border-red-500/20 shadow-[0_0_40px_rgba(239,68,68,0.03)]">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-red-400">
                <AlertCircle className="h-5 w-5" /> Focus Required
              </CardTitle>
              <CardDescription className="text-slate-500">Courses where your average quiz score is below 70%.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                {stats.weakAreas.map((area: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 bg-red-500/5 border border-red-500/10 rounded-full px-4 py-2">
                    <span className="text-sm font-medium text-slate-200">{area.topic}</span>
                    <Badge variant="outline" className="bg-red-500/20 text-red-400 border-red-500/30">
                      {area.score}%
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
