"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  CheckCircle2, Circle, ExternalLink, Loader2,
  ArrowLeft, CalendarDays, Clock, Sparkles, FileText, ChevronDown, ChevronUp,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
type Difficulty = "Quick" | "Medium" | "Deep Dive";
interface Subtopic { title: string; difficulty: Difficulty; skipped: boolean; completed: boolean; }
interface Week {
  weekNumber: number; dateRange: string; title: string;
  whyItMatters: string; outcome: string;
  subtopics: Subtopic[]; completed: boolean; progress: number;
}
interface Plan {
  _id: string; topic: string; level: string; examDate: string;
  hoursPerWeek: number; weeks: Week[]; createdAt: string;
}
interface Resource { title: string; url: string; snippet: string; type: string; emoji: string; }
type ResourceMap = Record<string, Resource[]>;
type LoadingMap = Record<string, boolean>;

// ── Helpers ───────────────────────────────────────────────────────────────────
const difficultyColor: Record<Difficulty, string> = {
  "Quick": "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  "Medium": "text-amber-400 bg-amber-400/10 border-amber-400/20",
  "Deep Dive": "text-rose-400 bg-rose-400/10 border-rose-400/20",
};

function ProgressBar({ value, color = "indigo" }: { value: number; color?: "indigo" | "emerald" }) {
  return (
    <div className="h-full w-full bg-white/5 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-500 ${color === "emerald" ? "bg-emerald-500" : "bg-indigo-500"}`}
        style={{ width: `${value}%` }} />
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function PlanDetailPage() {
  const { planId } = useParams<{ planId: string }>();
  const router = useRouter();

  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [resourceMap, setResourceMap] = useState<ResourceMap>({});
  const [loadingResources, setLoadingResources] = useState<LoadingMap>({});
  const [openWeeks, setOpenWeeks] = useState<Set<number>>(new Set([0]));

  const toggleOpen = (i: number) => setOpenWeeks(prev => {
    const next = new Set(prev);
    next.has(i) ? next.delete(i) : next.add(i);
    return next;
  });

  // Fetch plan
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/agents/update-plan/${planId}`);
        const data = await res.json();
        if (res.ok) setPlan(data.plan);
      } finally {
        setLoading(false);
      }
    })();
  }, [planId]);

  // Toggle subtopic skipped (completed / not)
  const toggleSubtopic = async (weekIdx: number, subIdx: number) => {
    if (!plan) return;
    const key = `sub-${weekIdx}-${subIdx}`;
    setSaving(key);

    // Optimistic update
    setPlan(prev => {
      if (!prev) return prev;
      const weeks = prev.weeks.map((w, wi) =>
        wi !== weekIdx ? w : {
          ...w,
          subtopics: w.subtopics.map((s, si) =>
            si !== subIdx ? s : { ...s, completed: !s.completed }
          ),
        }
      );
      // Recalculate week progress optimistically
      const targetWeek = weeks[weekIdx];
      const active = targetWeek.subtopics.filter(st => !st.skipped);
      if (active.length > 0) {
        const done = active.filter(st => st.completed).length;
        targetWeek.progress = Math.round((done / active.length) * 100);
        targetWeek.completed = targetWeek.progress === 100;
      }
      return { ...prev, weeks };
    });

    await fetch(`/api/agents/update-plan/${planId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekIndex: weekIdx, subtopicIndex: subIdx }),
    });
    setSaving(null);
  };

  // Toggle week completed
  const toggleWeek = async (weekIdx: number) => {
    if (!plan) return;
    const key = `week-${weekIdx}`;
    setSaving(key);
    const newCompleted = !plan.weeks[weekIdx].completed;

    setPlan(prev => {
      if (!prev) return prev;
      const weeks = prev.weeks.map((w, wi) =>
        wi !== weekIdx ? w : { ...w, completed: newCompleted, progress: newCompleted ? 100 : 0 }
      );
      return { ...prev, weeks };
    });

    await fetch(`/api/agents/update-plan/${planId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekIndex: weekIdx, weekCompleted: newCompleted }),
    });
    setSaving(null);
  };

  // Lazy load resources for a subtopic
  const loadResources = useCallback(async (weekIdx: number, subIdx: number) => {
    if (!plan) return;
    const key = `${weekIdx}-${subIdx}`;
    if (resourceMap[key] || loadingResources[key]) return;
    const subtopic = plan.weeks[weekIdx]?.subtopics[subIdx]?.title;
    if (!subtopic) return;

    setLoadingResources(prev => ({ ...prev, [key]: true }));
    try {
      const res = await fetch("/api/agents/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subtopic, topic: plan.topic, level: plan.level }),
      });
      const data = await res.json();
      setResourceMap(prev => ({ ...prev, [key]: data.resources ?? [] }));
    } catch {
      setResourceMap(prev => ({ ...prev, [key]: [] }));
    } finally {
      setLoadingResources(prev => ({ ...prev, [key]: false }));
    }
  }, [plan, resourceMap, loadingResources]);

  // Computed stats
  const overallProgress = plan
    ? Math.round((plan.weeks.filter(w => w.completed).length / plan.weeks.length) * 100)
    : 0;
  const completedWeeks = plan?.weeks.filter(w => w.completed).length ?? 0;
  const totalSubtopics = plan?.weeks.reduce((a, w) => a + w.subtopics.filter(s => !s.skipped).length, 0) ?? 0;
  const doneSubtopics = plan?.weeks.reduce((a, w) => a + (w.completed ? w.subtopics.filter(s => !s.skipped).length : 0), 0) ?? 0;

  // ── Render ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <DashboardLayout activePath="/study">
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 text-indigo-400 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (!plan) {
    return (
      <DashboardLayout activePath="/study">
        <div className="max-w-2xl mx-auto text-center py-20">
          <p className="text-[#888] mb-4">Plan not found.</p>
          <Button onClick={() => router.push("/study")} variant="outline" className="border-white/8 text-[#888] bg-transparent">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Study
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const examFormatted = plan.examDate
    ? new Date(plan.examDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "";

  return (
    <DashboardLayout activePath="/study">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back */}
        <button onClick={() => router.push("/dashboard")}
          className="flex items-center gap-2 text-sm text-[#555] hover:text-[#e0e0e0] transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </button>

        {/* Plan header */}
        <Card className="bg-[#141414] border-indigo-500/30 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.8)]" />
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <CardTitle className="text-2xl text-[#f0f0f0]">{plan.topic}</CardTitle>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[#555]">
                  <span className={`px-2 py-0.5 rounded font-medium ${
                    plan.level === "Beginner" ? "text-emerald-400 bg-emerald-400/10" :
                    plan.level === "Advanced" ? "text-rose-400 bg-rose-400/10" :
                    "text-amber-400 bg-amber-400/10"}`}>{plan.level}</span>
                  {examFormatted && <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" />{examFormatted}</span>}
                  {plan.hoursPerWeek > 0 && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{plan.hoursPerWeek}h/week</span>}
                </div>
              </div>
              {/* Overall progress */}
              <div className="min-w-[160px]">
                <div className="flex justify-between text-xs text-[#888] mb-1">
                  <span>Overall Progress</span>
                  <span className="font-bold text-indigo-400">{overallProgress}%</span>
                </div>
                <div className="h-2 rounded-full"><ProgressBar value={overallProgress} /></div>
                <div className="flex justify-between text-[10px] text-[#555] mt-1">
                  <span>{completedWeeks}/{plan.weeks.length} weeks</span>
                  <span>{doneSubtopics}/{totalSubtopics} subtopics</span>
                </div>
              </div>
            </div>
          </CardHeader>

          {/* Mini stat row */}
          <CardContent className="pt-0 pb-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Weeks", value: `${completedWeeks}/${plan.weeks.length}` },
                { label: "Progress", value: `${overallProgress}%` },
                { label: "Subtopics done", value: `${doneSubtopics}/${totalSubtopics}` },
              ].map(s => (
                <div key={s.label} className="bg-[#0f0f0f] rounded-lg p-3 border border-white/5 text-center">
                  <p className="text-lg font-bold text-[#f0f0f0]">{s.value}</p>
                  <p className="text-[10px] text-[#555] mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Weeks — custom accordion (avoids shadcn type issues) */}
        <div className="space-y-4">
          {plan.weeks.map((week, wi) => {
            const weekSaving = saving === `week-${wi}`;
            const activeSubtopics = week.subtopics.filter(s => !s.skipped);
            const isOpen = openWeeks.has(wi);

            return (
              <div key={wi} className="bg-[#141414] border border-white/8 rounded-lg overflow-hidden">
                {/* Week header */}
                <div className="flex items-center gap-4 px-4 py-3 cursor-pointer select-none"
                  onClick={() => toggleOpen(wi)}>
                  {/* Week complete toggle */}
                  <button type="button"
                    onClick={e => { e.stopPropagation(); toggleWeek(wi); }}
                    disabled={weekSaving}
                    className={`flex h-8 w-8 rounded-full items-center justify-center shrink-0 border transition-all ${
                      week.completed
                        ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                        : "bg-indigo-500/20 text-indigo-400 border-indigo-500/30 hover:bg-indigo-500/30"
                    }`}>
                    {weekSaving
                      ? <Loader2 className="h-4 w-4 animate-spin" />
                      : week.completed
                        ? <CheckCircle2 className="h-5 w-5" />
                        : <span className="font-bold text-sm">{week.weekNumber}</span>}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-[#555] font-mono">{week.dateRange}</p>
                    <p className="font-semibold text-[#e0e0e0] truncate">Week {week.weekNumber}: {week.title}</p>
                    <p className="text-xs text-[#888] mt-0.5">
                      {week.completed ? "✓ Completed" : `${activeSubtopics.length} subtopics`}
                    </p>
                  </div>

                  <div className="hidden sm:flex w-24 h-1.5 rounded-full bg-white/5 overflow-hidden shrink-0">
                    <div className={`h-full rounded-full transition-all ${week.completed ? "bg-emerald-500" : "bg-indigo-500"}`}
                      style={{ width: `${week.progress}%` }} />
                  </div>
                  {isOpen ? <ChevronUp className="h-4 w-4 text-[#555] shrink-0" /> : <ChevronDown className="h-4 w-4 text-[#555] shrink-0" />}
                </div>

                {/* Expanded content */}
                {isOpen && (
                  <div className="pt-0 pb-5 px-4 md:px-6">
                    {(week.whyItMatters || week.outcome) && (
                      <div className="mb-4 p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/10 space-y-1">
                        {week.whyItMatters && <p className="text-xs text-[#888]">💡 {week.whyItMatters}</p>}
                        {week.outcome && <p className="text-xs text-indigo-300">🎯 {week.outcome}</p>}
                      </div>
                    )}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-xs font-medium text-[#555] uppercase tracking-wider">Subtopics</h4>
                        <span className="text-xs text-[#555]">Click ✓ to mark complete • Click name for resources</span>
                      </div>
                      {week.subtopics.map((sub, si) => {
                        const rKey = `${wi}-${si}`;
                        const subResources = resourceMap[rKey];
                        const subLoading = loadingResources[rKey];
                        const subSaving = saving === `sub-${wi}-${si}`;
                        return (
                          <div key={si} className={`rounded-lg border transition-all overflow-hidden ${
                            sub.skipped ? "border-emerald-500/20 bg-emerald-500/5" : "border-white/8 hover:border-white/15"
                          }`}>
                            <button className="w-full flex items-center gap-3 p-3 text-left hover:bg-white/3 transition-colors group"
                              onClick={() => !sub.skipped && toggleSubtopic(wi, si)}>
                              <span className="shrink-0 text-[#555] group-hover:text-indigo-400 transition-colors">
                                {sub.skipped ? <CheckCircle2 className="h-4 w-4 text-emerald-500/50" /> : 
                                 sub.completed ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Circle className="h-4 w-4" />}
                              </span>
                              <span className={`text-sm flex-1 ${sub.skipped ? "line-through text-[#555]" : sub.completed ? "text-emerald-400/80" : "text-[#e0e0e0]"}`}>{sub.title}</span>
                              {sub.skipped && <span className="text-[10px] text-[#555] bg-white/5 px-2 py-0.5 rounded">Prior knowledge</span>}
                              {sub.completed && !sub.skipped && <span className="text-[10px] text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-400/20">Done</span>}
                              {!sub.skipped && !sub.completed && <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${difficultyColor[sub.difficulty]}`}>{sub.difficulty}</span>}
                              {subSaving && <Loader2 className="h-3 w-3 animate-spin text-indigo-400" />}
                            </button>

                            {!sub.skipped && (
                              <div className="px-3 pb-3 border-t border-white/5 pt-3">
                                <button onClick={(e) => { e.stopPropagation(); loadResources(wi, si); }}
                                  className="text-[10px] text-indigo-400 hover:text-indigo-300 font-medium px-2 py-1 rounded bg-indigo-500/5 border border-indigo-500/10 transition-colors">
                                  {loadingResources[rKey] ? "Searching..." : subResources ? "Refetch Resources" : "Get Learning Resources"}
                                </button>
                                
                                {(loadingResources[rKey] || subResources) && (
                                  <div className="mt-3 space-y-2">
                                    {loadingResources[rKey] && <div className="flex items-center gap-2 text-xs text-[#555]"><Loader2 className="h-3 w-3 animate-spin" />Finding the best materials for you…</div>}
                                    {subResources?.length === 0 && !loadingResources[rKey] && <p className="text-xs text-[#555]">No resources found.</p>}
                                    {subResources && subResources.length > 0 && (
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {subResources.map((r, ri) => (
                                          <a key={ri} href={r.url} target="_blank" rel="noopener noreferrer"
                                            className="p-2.5 rounded border border-white/8 hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-colors flex flex-col gap-1 group">
                                            <div className="flex items-center justify-between">
                                              <span className="text-[11px] font-medium text-[#888]">{r.emoji} {r.type}</span>
                                              <ExternalLink className="h-3 w-3 text-[#555] group-hover:text-indigo-400" />
                                            </div>
                                            <p className="text-xs font-medium text-[#e0e0e0] line-clamp-1">{r.title}</p>
                                            <p className="text-[10px] text-[#555] line-clamp-2">{r.snippet}</p>
                                          </a>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 flex justify-end">
                      <Button size="sm" variant="outline"
                        className={`text-xs border bg-transparent transition-all ${
                          week.completed ? "border-rose-500/30 text-rose-400 hover:bg-rose-500/10" : "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                        }`}
                        disabled={weekSaving} onClick={() => toggleWeek(wi)}>
                        {weekSaving ? <Loader2 className="h-3 w-3 animate-spin mr-1" />
                          : week.completed ? <Circle className="h-3 w-3 mr-1" /> : <CheckCircle2 className="h-3 w-3 mr-1" />}
                        {week.completed ? "Mark Week Incomplete" : "Mark Entire Week Complete"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Finish CTA */}
        {overallProgress === 100 && (
          <Card className="bg-gradient-to-br from-emerald-900/30 to-indigo-900/30 border-emerald-500/20 text-center">
            <CardContent className="pt-8 pb-8 space-y-3">
              <div className="h-14 w-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                <Sparkles className="h-7 w-7 text-emerald-400" />
              </div>
              <CardTitle className="text-emerald-400">Plan Complete! 🎉</CardTitle>
              <CardDescription className="text-[#888]">You&apos;ve completed all weeks. Great work!</CardDescription>
              <Button onClick={() => router.push("/study")}
                className="bg-indigo-600 hover:bg-indigo-700 mt-2">
                Start a New Plan
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
