import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import {
  BookOpen, PenTool, TrendingUp, AlertTriangle,
  PlayCircle, Plus, MessageSquare, CalendarDays, Clock,
} from "lucide-react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db/mongoose";
import { StudyPlan } from "@/lib/models/StudyPlan";

// ── Types ─────────────────────────────────────────────────────────────────────
interface PlanSummary {
  _id: string;
  topic: string;
  level: string;
  examDate: string;
  weeks: Array<{ completed: boolean; subtopics: Array<{ skipped: boolean; completed: boolean }> }>;
  createdAt: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function planProgress(plan: PlanSummary): number {
  if (!plan.weeks?.length) return 0;
  const allSubtopics = plan.weeks.flatMap(w => w.subtopics);
  if (!allSubtopics.length) return 0;
  
  const relevant = allSubtopics.filter(s => !s.skipped);
  if (!relevant.length) return 100; // All skipped = 100% done? Or 0? Let's say 100% for now.
  
  const done = relevant.filter(s => s.completed).length;
  return Math.round((done / relevant.length) * 100);
}

function levelBadgeClass(level: string) {
  if (level === "Beginner") return "text-emerald-400 bg-emerald-400/10";
  if (level === "Advanced") return "text-rose-400 bg-rose-400/10";
  return "text-amber-400 bg-amber-400/10";
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
      <div
        className="h-full bg-indigo-500 rounded-full transition-all"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const firstName = session.user.name ? session.user.name.split(" ")[0] : "User";

  // Fetch plans directly in Server Component
  let plans: PlanSummary[] = [];
  try {
    await connectDB();
    const raw = await StudyPlan.find(
      { userId: session.user.email },
      { topic: 1, level: 1, examDate: 1, weeks: 1, createdAt: 1 }
    )
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
    plans = raw.map((p) => ({
      _id: p._id.toString(),
      topic: p.topic,
      level: p.level,
      examDate: p.examDate,
      weeks: p.weeks as PlanSummary["weeks"],
      createdAt: p.createdAt?.toString() ?? "",
    }));
  } catch {
    // DB unavailable — show empty state gracefully
  }

  const totalCompleted = plans.reduce(
    (acc, p) => acc + p.weeks.filter((w) => w.completed).length,
    0
  );
  const activePlans = plans.filter((p) => planProgress(p) < 100).length;

  return (
    <DashboardLayout activePath="/dashboard">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Welcome */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#f0f0f0]">
              Welcome back, {firstName}!
            </h1>
            <p className="text-[#666] mt-1">Here&apos;s an overview of your learning progress today.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/study" className={buttonVariants({ className: "bg-indigo-600 hover:bg-indigo-700 shadow-[0_0_20px_rgba(99,102,241,0.35)] transition-all" })}>
              <Plus className="mr-2 h-4 w-4" /> New Study Plan
            </Link>
            <Link href="/quiz" className={buttonVariants({ variant: "outline", className: "border-white/10 hover:bg-white/5 text-[#ccc] hover:text-white" })}>
              <PenTool className="mr-2 h-4 w-4" /> Take Quiz
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Study Plans" value={String(plans.length)} icon={<BookOpen className="h-5 w-5 text-indigo-400" />} trend={plans.length ? `${activePlans} active` : "Create your first plan"} />
          <StatCard title="Weeks Completed" value={String(totalCompleted)} icon={<TrendingUp className="h-5 w-5 text-emerald-400" />} trend={totalCompleted ? "Keep going!" : "Complete weeks to track progress"} />
          <StatCard title="Study Streak" value="0 days" icon={<PlayCircle className="h-5 w-5 text-cyan-400" />} trend="Start your streak today!" />
          <StatCard title="Weak Areas" value="0" icon={<AlertTriangle className="h-5 w-5 text-rose-400" />} trend="Take quizzes to identify gaps" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Plans list */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-[#141414] border-white/8 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
              <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-white/8">
                <CardTitle className="text-lg font-medium">Current Study Plans</CardTitle>
                <Link href="/study" className={buttonVariants({ variant: "ghost", size: "sm", className: "text-indigo-400 hover:text-indigo-300" })}>
                  + New
                </Link>
              </CardHeader>

              {plans.length === 0 ? (
                <CardContent className="pt-8 pb-8 flex flex-col items-center justify-center min-h-[250px] text-center space-y-4 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent rounded-b-xl" />
                  <div className="h-16 w-16 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.15)] relative z-10">
                    <BookOpen className="h-8 w-8 text-indigo-400" />
                  </div>
                  <div className="relative z-10 max-w-sm">
                    <h3 className="text-xl font-semibold text-[#f0f0f0]">Ready to start learning?</h3>
                    <p className="text-sm text-[#888] mt-2 mb-5">Let our AI generate a personalized study plan based on your goals and schedule.</p>
                    <Link href="/study" className={buttonVariants({ className: "bg-indigo-600 hover:bg-indigo-700 shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all w-full sm:w-auto text-white" })}>
                      <Plus className="mr-2 h-4 w-4" /> Generate First Plan
                    </Link>
                  </div>
                </CardContent>
              ) : (
                <CardContent className="pt-4 pb-2 divide-y divide-white/5">
                  {plans.map((plan) => {
                    const progress = planProgress(plan);
                    const examFormatted = plan.examDate
                      ? new Date(plan.examDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                      : "";
                    return (
                      <Link key={plan._id} href={`/study/${plan._id}`}
                        className="block py-4 space-y-2 hover:bg-white/3 rounded-lg px-2 -mx-2 transition-colors group cursor-pointer">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div>
                            <p className="font-medium text-[#e0e0e0] text-sm group-hover:text-indigo-300 transition-colors">{plan.topic}</p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${levelBadgeClass(plan.level)}`}>
                                {plan.level}
                              </span>
                              {examFormatted && (
                                <span className="text-[10px] text-[#555] flex items-center gap-1">
                                  <CalendarDays className="h-3 w-3" /> {examFormatted}
                                </span>
                              )}
                              <span className="text-[10px] text-[#555] flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {plan.weeks.length} weeks
                              </span>
                            </div>
                          </div>
                          <span className={`text-sm font-semibold ${progress === 100 ? "text-emerald-400" : "text-[#888]"}`}>
                            {progress === 100 ? "✓ Done" : `${progress}%`}
                          </span>
                        </div>
                        <ProgressBar value={progress} />
                      </Link>
                    );
                  })}
                </CardContent>
              )}
            </Card>

            {/* Up next */}
            <Card className="bg-[#141414] border-white/8 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
              <CardHeader className="pb-2 border-b border-white/8">
                <CardTitle className="text-lg font-medium">Up Next For You</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 flex flex-col items-center justify-center min-h-[120px] text-center px-6">
                <div className="h-10 w-10 rounded-full bg-black/20 border border-white/5 flex items-center justify-center mb-3">
                  <PlayCircle className="h-5 w-5 text-slate-500" />
                </div>
                <p className="text-sm text-[#888]">
                  {plans.length
                    ? "Open a study plan to see your next subtopics."
                    : "Your daily tasks will appear here once you generate a study plan."}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <Card className="bg-[#141414] border-white/8 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium text-rose-400 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" /> Focus Areas
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <p className="text-sm text-slate-400 mb-4">Your Evaluator Agent identifies topics for review based on recent quizzes.</p>
                <div className="flex flex-col items-center justify-center py-6 text-center border border-dashed border-white/10 rounded-lg bg-black/20">
                  <AlertTriangle className="h-6 w-6 text-slate-600 mb-2" />
                  <p className="text-sm text-[#888]">Take your first quiz to identify<br />areas for improvement.</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-indigo-900/30 to-violet-900/30 border-indigo-500/20 shadow-[0_0_30px_rgba(99,102,241,0.1)]">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="h-12 w-12 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shadow-[0_0_16px_rgba(99,102,241,0.2)]">
                    <MessageSquare className="h-6 w-6 text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-[#e0e0e0]">Stuck on a concept?</h3>
                    <p className="text-sm text-[#666] mt-1">Your AI Mentor is ready to help with any questions.</p>
                  </div>
                  <Link href="/mentor" className={buttonVariants({ className: "w-full bg-indigo-600 hover:bg-indigo-700 shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all" })}>
                    Ask Mentor
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ title, value, icon, trend }: { title: string; value: string; icon: React.ReactNode; trend: string }) {
  return (
    <Card className="bg-[#141414] border-white/8 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-white/12 transition-all">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#777]">{title}</p>
            <h3 className="text-2xl font-bold mt-1 text-[#f0f0f0]">{value}</h3>
          </div>
          <div className="h-10 w-10 rounded-lg bg-[#0f0f0f] flex items-center justify-center border border-white/8">
            {icon}
          </div>
        </div>
        <div className="mt-4 text-xs font-medium text-[#555]">{trend}</div>
      </CardContent>
    </Card>
  );
}
