"use client";
import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Sparkles, ChevronRight, ChevronLeft, BookOpen, CheckCircle2,
  Circle, ExternalLink, Loader2, SkipForward, Save, RotateCcw,
  Clock, CalendarDays, Brain, AlertCircle, Upload, FileText, X,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
type Difficulty = "Quick" | "Medium" | "Deep Dive";
interface Subtopic { title: string; difficulty: Difficulty; skipped: boolean; completed: boolean; }
interface Week {
  weekNumber: number; dateRange: string; title: string;
  whyItMatters: string; outcome: string;
  subtopics: Subtopic[]; completed: boolean; progress: number;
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

// ── Step indicator ────────────────────────────────────────────────────────────
const STEPS = ["Setup", "Onboarding", "Generating", "Review", "Roadmap"];
function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-2 mb-8">
      {STEPS.map((label, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
            i < current ? "bg-indigo-500 border-indigo-500 text-white" :
            i === current ? "border-indigo-500 text-indigo-400 bg-indigo-500/10" :
            "border-white/10 text-[#555]"}`}>{i < current ? "✓" : i + 1}</div>
          <span className={`text-xs hidden sm:block ${i === current ? "text-[#e0e0e0]" : "text-[#555]"}`}>{label}</span>
          {i < STEPS.length - 1 && <div className={`h-px w-6 ${i < current ? "bg-indigo-500" : "bg-white/10"}`} />}
        </div>
      ))}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function StudyPlanPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");

  // Form state
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<"Beginner" | "Some experience" | "Advanced">("Beginner");
  const [examDate, setExamDate] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [confusingTopics, setConfusingTopics] = useState("");
  const [syllabus, setSyllabus] = useState("");
  const [useSyllabus, setUseSyllabus] = useState(false);

  // File upload state
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── File upload handler ─────────────────────────────────────────────────
  const processFile = async (file: File) => {
    setIsUploading(true);
    setUploadError("");
    setUploadedFileName("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/agents/parse-file", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "File processing failed");

      setSyllabus(data.text);
      setUploadedFileName(data.fileName);
      if (data.truncated) {
        setUploadError(`Content was trimmed to ${data.charCount.toLocaleString()} characters to fit the AI context window.`);
      }
    } catch (e: unknown) {
      setUploadError(e instanceof Error ? e.message : "Could not process file");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = ""; // reset so same file can be re-selected
  };

  const clearUploadedFile = () => {
    setUploadedFileName("");
    setSyllabus("");
    setUploadError("");
  };
  const [openWeeks, setOpenWeeks] = useState<Set<number>>(new Set([0]));

  // Plan state
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [resourceMap, setResourceMap] = useState<ResourceMap>({});
  const [loadingResources, setLoadingResources] = useState<LoadingMap>({});
  const [isSaving, setIsSaving] = useState(false);

  const overallProgress = weeks.length
    ? Math.round((weeks.filter(w => w.completed).length / weeks.length) * 100)
    : 0;

  // ── Step 0 → 1: topic entry ──────────────────────────────────────────────
  const canProceedSetup = topic.trim().length >= 1;

  // ── Step 1 → 2: generate plan ────────────────────────────────────────────
  const handleGenerate = async () => {
    if (!examDate) { setError("Please pick an exam/deadline date."); return; }
    
    // Get today's date in YYYY-MM-DD format (local time)
    const today = new Date();
    const todayStr = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');

    if (examDate <= todayStr) {
      setError("The exam date must be in the future (tomorrow or later).");
      return;
    }

    setError("");
    setStep(2);
    try {
      const res = await fetch("/api/agents/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, level, examDate, hoursPerWeek, confusingTopics, syllabus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setWeeks(data.weeks);
      setStep(3);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error generating plan");
      setStep(1);
    }
  };

  // ── Step 3: toggle skip subtopic ─────────────────────────────────────────
  const toggleSkip = (weekIdx: number, subIdx: number) => {
    setWeeks(prev => prev.map((w, wi) => wi !== weekIdx ? w : {
      ...w,
      subtopics: w.subtopics.map((s, si) => si !== subIdx ? s : { ...s, skipped: !s.skipped }),
    }));
  };

  // ── Step 3 → 4: save plan & redirect ───────────────────────────────────────
  const handleSave = async () => {
    setIsSaving(true);
    setError("");
    
    // Defensive check
    if (!topic.trim()) {
      setError("Topic is missing. Please go back and enter a subject name.");
      setIsSaving(false);
      return;
    }
    if (!weeks || weeks.length === 0) {
      setError("The generated plan is empty. Please try regenerating it.");
      setIsSaving(false);
      return;
    }

    console.log("[handleSave] Attempting to save plan:", { topic, level, weeksCount: weeks.length });
    
    try {
      const res = await fetch("/api/agents/save-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, level, examDate, hoursPerWeek, confusingTopics, weeks }),
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Save failed (${res.status})`);
      }
      
      console.log("[handleSave] Save successful, redirecting to:", data.planId);
      router.push(`/study/${data.planId}`);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Could not save plan. Please try again.";
      setError(msg);
      setIsSaving(false);
    }
  };

  // ── Step 4: lazy load resources ───────────────────────────────────────────
  const loadResources = useCallback(async (weekIdx: number, subIdx: number) => {
    const key = `${weekIdx}-${subIdx}`;
    if (resourceMap[key] || loadingResources[key]) return;
    const subtopic = weeks[weekIdx]?.subtopics[subIdx]?.title;
    if (!subtopic) return;
    setLoadingResources(prev => ({ ...prev, [key]: true }));
    try {
      const res = await fetch("/api/agents/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subtopic, topic, level }),
      });
      const data = await res.json();
      setResourceMap(prev => ({ ...prev, [key]: data.resources ?? [] }));
    } catch { setResourceMap(prev => ({ ...prev, [key]: [] })); }
    finally { setLoadingResources(prev => ({ ...prev, [key]: false })); }
  }, [resourceMap, loadingResources, weeks, topic, level]);

  const toggleWeekComplete = (weekIdx: number) => {
    setWeeks(prev => prev.map((w, i) => i !== weekIdx ? w : {
      ...w, completed: !w.completed, progress: w.completed ? 0 : 100,
    }));
  };

  const reset = () => {
    setStep(0); setTopic(""); setExamDate(""); setHoursPerWeek(10);
    setConfusingTopics(""); setSyllabus(""); setUseSyllabus(false);
    setWeeks([]); setResourceMap({}); setError(""); setOpenWeeks(new Set([0]));
    setUploadedFileName(""); setUploadError(""); setIsUploading(false); setIsDragOver(false);
  };

  const toggleWeekExpand = (idx: number) => {
    const next = new Set(openWeeks);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    setOpenWeeks(next);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <DashboardLayout activePath="/study">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#f0f0f0]">Study Plan Builder</h1>
          <p className="text-[#666] mt-1">AI-powered roadmap, personalized to your exam date and level.</p>
        </div>
        <StepBar current={step} />

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />{error}
          </div>
        )}

        {/* STEP 0 – Topic */}
        {step === 0 && (
          <Card className="bg-[#141414] border-white/8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-indigo-400" />What do you want to master?</CardTitle>
              <CardDescription className="text-[#666]">Enter a subject, course, or exam name.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2 p-1 bg-[#0f0f0f] rounded-lg border border-white/5 mb-2">
                <button
                  onClick={() => setUseSyllabus(false)}
                  className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all ${!useSyllabus ? "bg-indigo-600 text-white shadow-lg" : "text-[#666] hover:text-[#aaa]"}`}
                >
                  Quick Topic
                </button>
                <button
                  onClick={() => setUseSyllabus(true)}
                  className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all ${useSyllabus ? "bg-indigo-600 text-white shadow-lg" : "text-[#666] hover:text-[#aaa]"}`}
                >
                  Detailed Syllabus
                </button>
              </div>

              {!useSyllabus ? (
                <input
                  type="text"
                  autoFocus
                  placeholder="e.g. Data Structures, Organic Chemistry, IELTS…"
                  className="w-full h-12 px-4 rounded-lg bg-[#0f0f0f] border border-white/10 text-[#e0e0e0] text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && topic.trim().length >= 1) { setError(""); setStep(1); } }}
                />
              ) : (
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Subject Name (e.g. Computer Science 101)"
                    className="w-full h-12 px-4 rounded-lg bg-[#0f0f0f] border border-white/10 text-[#e0e0e0] text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />

                  {/* Drag-and-Drop File Upload Zone */}
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => !isUploading && fileInputRef.current?.click()}
                    className={`relative w-full rounded-lg border-2 border-dashed transition-all cursor-pointer group ${
                      isDragOver
                        ? "border-indigo-500 bg-indigo-500/10"
                        : uploadedFileName
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : uploadError && !uploadedFileName
                            ? "border-rose-500/40 bg-rose-500/5"
                            : "border-white/10 bg-[#0f0f0f] hover:border-white/20 hover:bg-[#0f0f0f]/80"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                      onChange={handleFileSelect}
                      className="hidden"
                    />

                    <div className="flex flex-col items-center justify-center py-6 px-4">
                      {isUploading ? (
                        <>
                          <Loader2 className="h-8 w-8 text-indigo-400 animate-spin mb-3" />
                          <p className="text-sm font-medium text-indigo-300">Extracting text…</p>
                          <p className="text-xs text-[#555] mt-1">Parsing your file with AI-powered extraction</p>
                        </>
                      ) : uploadedFileName ? (
                        <>
                          <div className="flex items-center gap-2 mb-2">
                            <div className="h-10 w-10 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                              <FileText className="h-5 w-5 text-emerald-400" />
                            </div>
                            <div className="text-left">
                              <p className="text-sm font-medium text-emerald-300">{uploadedFileName}</p>
                              <p className="text-xs text-[#666]">{syllabus.length.toLocaleString()} characters extracted</p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); clearUploadedFile(); }}
                              className="ml-2 p-1 rounded hover:bg-white/10 transition-colors"
                              title="Remove file"
                            >
                              <X className="h-4 w-4 text-[#666] hover:text-rose-400" />
                            </button>
                          </div>
                          <p className="text-[10px] text-[#555]">Click to upload a different file</p>
                        </>
                      ) : (
                        <>
                          <div className="h-12 w-12 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <Upload className="h-6 w-6 text-indigo-400" />
                          </div>
                          <p className="text-sm font-medium text-[#e0e0e0]">
                            {isDragOver ? "Drop your file here" : "Drag & drop your syllabus"}
                          </p>
                          <p className="text-xs text-[#555] mt-1">or click to browse · PDF, DOCX, TXT (max 5MB)</p>
                        </>
                      )}
                    </div>
                  </div>

                  {uploadError && (
                    <div className={`flex items-start gap-2 text-xs p-2.5 rounded border ${
                      uploadedFileName
                        ? "text-amber-400/80 bg-amber-500/5 border-amber-500/10"
                        : "text-rose-400 bg-rose-500/5 border-rose-500/10"
                    }`}>
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  {/* Divider */}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-white/8" />
                    </div>
                    <div className="relative flex justify-center text-[10px] uppercase">
                      <span className="bg-[#141414] px-3 text-[#555] font-medium">or paste manually</span>
                    </div>
                  </div>

                  <textarea
                    placeholder="Paste your syllabus content here (topics, chapters, learning objectives...)"
                    className="w-full h-32 p-4 rounded-lg bg-[#0f0f0f] border border-white/10 text-[#e0e0e0] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
                    value={syllabus}
                    onChange={(e) => { setSyllabus(e.target.value); if (uploadedFileName) setUploadedFileName(""); }}
                  />
                  <div className="flex items-center gap-2 text-[10px] text-indigo-400/80 bg-indigo-500/5 p-2 rounded border border-indigo-500/10">
                    <Sparkles className="h-3 w-3" />
                    Our AI will structure this syllabus into a weekly roadmap.
                  </div>
                </div>
              )}
              
              {topic.length > 0 && !useSyllabus && (
                <p className="text-xs text-indigo-400">Topic: &quot;{topic}&quot;</p>
              )}
              <button
                type="button"
                onClick={() => {
                  if (topic.trim().length < 1) { setError("Please enter a subject name."); return; }
                  if (useSyllabus && syllabus.trim().length < 10) { setError("Please provide more syllabus detail."); return; }
                  setError(""); setStep(1);
                }}
                className="w-full h-12 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center justify-center gap-2 transition-all shadow-[0_0_16px_rgba(99,102,241,0.3)] cursor-pointer"
              >
                Continue <ChevronRight className="h-4 w-4" />
              </button>
            </CardContent>
          </Card>
        )}

        {/* STEP 1 – Onboarding */}
        {step === 1 && (
          <Card className="bg-[#141414] border-white/8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Brain className="h-5 w-5 text-indigo-400" />Tell us about yourself</CardTitle>
              <CardDescription className="text-[#666]">So we can tailor the plan exactly to you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Level */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-[#e0e0e0]">Your current level</label>
                <div className="grid grid-cols-3 gap-3">
                  {(["Beginner", "Some experience", "Advanced"] as const).map(l => (
                    <button key={l} onClick={() => setLevel(l)}
                      className={`p-3 rounded-lg border text-sm font-medium transition-all ${level === l ? "border-indigo-500/60 bg-indigo-500/10 text-indigo-300" : "border-white/8 text-[#888] hover:border-white/20 hover:text-[#e0e0e0]"}`}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              {/* Exam date */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-[#e0e0e0] flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-indigo-400" />Exam / deadline date
                </label>
                <Input type="date" value={examDate} onChange={e => setExamDate(e.target.value)}
                  min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                  className="bg-[#0f0f0f] border-white/8 text-[#e0e0e0] focus-visible:ring-indigo-500/50" />
              </div>
              {/* Hours */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-[#e0e0e0] flex items-center gap-2">
                  <Clock className="h-4 w-4 text-indigo-400" />Hours available per week
                  <span className="ml-auto text-indigo-400 font-bold">{hoursPerWeek}h</span>
                </label>
                <input type="range" min={2} max={40} step={1} value={hoursPerWeek}
                  onChange={e => setHoursPerWeek(Number(e.target.value))}
                  className="w-full accent-indigo-500" />
                <div className="flex justify-between text-xs text-[#555]"><span>2h</span><span>40h</span></div>
              </div>
              {/* Confusing topics */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-[#e0e0e0]">Topics you already find confusing <span className="text-[#555] font-normal">(optional)</span></label>
                <textarea value={confusingTopics} onChange={e => setConfusingTopics(e.target.value)}
                  placeholder="e.g. dynamic programming, mole calculations, subjunctive mood…"
                  rows={2}
                  className="w-full bg-[#0f0f0f] border border-white/8 rounded-md px-3 py-2 text-sm text-[#e0e0e0] placeholder:text-[#555] resize-none focus:outline-none focus:ring-1 focus:ring-indigo-500/50" />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="border-white/8 text-[#888] hover:text-[#e0e0e0] bg-transparent" onClick={() => setStep(0)}>
                  <ChevronLeft className="mr-1 h-4 w-4" /> Back
                </Button>
                <Button className="flex-1 h-11 bg-indigo-600 hover:bg-indigo-700 shadow-[0_0_16px_rgba(99,102,241,0.3)]"
                  disabled={!examDate} onClick={handleGenerate}>
                  <Sparkles className="mr-2 h-4 w-4" /> Generate My Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 2 – Generating */}
        {step === 2 && (
          <Card className="bg-[#141414] border-indigo-500/20">
            <CardContent className="pt-16 pb-16 flex flex-col items-center gap-6 text-center">
              <div className="h-16 w-16 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.15)]">
                <Sparkles className="h-8 w-8 text-indigo-400 animate-pulse" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#f0f0f0]">Building your personalized roadmap…</h2>
                <p className="text-sm text-[#666] mt-2 max-w-sm">The Planner Agent is reverse-engineering your exam date and tailoring content to your {level} level.</p>
              </div>
              <Loader2 className="h-6 w-6 text-indigo-400 animate-spin" />
            </CardContent>
          </Card>
        )}

        {/* STEP 3 – Review */}
        {step === 3 && (
          <div className="space-y-6">
            <Card className="bg-[#141414] border-amber-500/20">
              <CardHeader>
                <CardTitle className="text-amber-400 flex items-center gap-2">
                  <SkipForward className="h-5 w-5" /> Review Your Plan
                </CardTitle>
                <CardDescription className="text-[#666]">
                  Mark subtopics you already know — they'll be skipped and recorded as prior knowledge.
                </CardDescription>
              </CardHeader>
            </Card>
            {weeks.map((week, wi) => (
              <Card key={wi} className="bg-[#141414] border-white/8">
                <CardHeader className="pb-3 border-b border-white/5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#555] font-mono mb-1">Week {week.weekNumber} · {week.dateRange}</p>
                      <CardTitle className="text-lg text-[#f0f0f0]">{week.title}</CardTitle>
                    </div>
                  </div>
                  <p className="text-xs text-indigo-300 mt-1">🎯 {week.outcome}</p>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-2">
                    {week.subtopics.map((sub, si) => (
                      <li key={si} className={`flex items-center gap-3 p-2.5 rounded-lg border transition-all ${sub.skipped ? "border-white/5 bg-white/2 opacity-50" : "border-white/8 hover:border-white/12"}`}>
                        <button onClick={() => toggleSkip(wi, si)} className="shrink-0">
                          {sub.skipped ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <Circle className="h-5 w-5 text-[#555]" />}
                        </button>
                        <span className={`text-sm flex-1 ${sub.skipped ? "line-through text-[#555]" : "text-[#e0e0e0]"}`}>{sub.title}</span>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${difficultyColor[sub.difficulty]}`}>{sub.difficulty}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="border-white/8 text-[#888] bg-transparent" onClick={() => setStep(1)}>
                <ChevronLeft className="mr-1 h-4 w-4" /> Regenerate
              </Button>
              <Button className="flex-1 h-11 bg-indigo-600 hover:bg-indigo-700 shadow-[0_0_16px_rgba(99,102,241,0.3)]"
                disabled={isSaving} onClick={handleSave}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Save & Start Learning
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4 – Roadmap */}
        {step === 4 && (
          <div className="space-y-6">
            {/* Header card */}
            <Card className="bg-[#141414] border-indigo-500/30 overflow-hidden relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.8)]" />
              <CardHeader>
                <div className="flex justify-between items-start flex-wrap gap-4">
                  <div>
                    <p className="text-xs text-[#555] mb-1">{level} · {hoursPerWeek}h/week · Exam {new Date(examDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                    <CardTitle className="text-2xl text-[#f0f0f0]">{topic}</CardTitle>
                    <CardDescription className="text-[#666] mt-1">{weeks.length} weeks · Generated by Planner Agent</CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-[#e0e0e0] mb-2">Overall Progress</div>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 rounded-full"><ProgressBar value={overallProgress} /></div>
                      <span className="text-sm text-[#888]">{overallProgress}%</span>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Weeks — plain expandable */}
            <div className="space-y-4">
              {weeks.map((week, wi) => {
                const activeSubtopics = week.subtopics.filter(s => !s.skipped);
                const isOpen = openWeeks.has(wi);
                return (
                  <div key={wi} className="bg-[#141414] border border-white/8 rounded-lg overflow-hidden transition-all">
                    <div className="flex items-center gap-4 px-4 py-3 hover:bg-white/2 cursor-pointer group"
                      onClick={() => toggleWeekExpand(wi)}>
                      <button type="button" onClick={e => { e.stopPropagation(); toggleWeekComplete(wi); }}
                        className={`flex h-8 w-8 rounded-full items-center justify-center shrink-0 border transition-all ${week.completed ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-indigo-500/20 text-indigo-400 border-indigo-500/30 hover:bg-indigo-500/40"}`}
                        title={week.completed ? "Mark incomplete" : "Mark complete"}>
                        {week.completed ? <CheckCircle2 className="h-5 w-5" /> : <span className="font-bold text-sm">{week.weekNumber}</span>}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-[#555] font-mono">{week.dateRange}</p>
                        <div className="font-semibold text-[#e0e0e0] truncate group-hover:text-indigo-300 transition-colors">{week.title}</div>
                        <div className="text-xs text-[#888] mt-0.5">{activeSubtopics.length} subtopics</div>
                      </div>
                      <div className="hidden sm:flex w-24 h-1.5 rounded-full bg-white/5 overflow-hidden shrink-0">
                        <div className={`h-full rounded-full transition-all duration-500 ${week.completed ? "bg-emerald-500" : "bg-indigo-500"}`}
                          style={{ width: `${week.progress}%` }} />
                      </div>
                      <ChevronRight className={`h-4 w-4 text-[#444] transition-transform duration-300 ${isOpen ? "rotate-90 text-indigo-400" : ""}`} />
                    </div>
                    {isOpen && (
                      <div className="pb-4 px-4 space-y-2 border-t border-white/5 pt-3">
                        <div className="mb-2 space-y-1">
                          <p className="text-xs text-[#555]">💡 {week.whyItMatters}</p>
                          <p className="text-xs text-indigo-300">🎯 {week.outcome}</p>
                        </div>
                        {week.subtopics.map((sub, si) => {
                          const rKey = `${wi}-${si}`;
                          const subResources = resourceMap[rKey];
                          const subLoading = loadingResources[rKey];
                          return (
                            <div key={si} className={`rounded-lg border transition-all overflow-hidden ${sub.skipped ? "border-white/5 opacity-40" : "border-white/8"}`}>
                              <div className="w-full flex items-center gap-3 p-3 text-left transition-colors">
                                <button
                                  type="button"
                                  onClick={() => toggleSkip(wi, si)}
                                  className="shrink-0 text-[#555] hover:text-indigo-400 transition-colors"
                                >
                                  {sub.skipped ? <CheckCircle2 className="h-4 w-4 text-emerald-500/50" /> : <Circle className="h-4 w-4" />}
                                </button>
                                <span className={`text-sm flex-1 ${sub.skipped ? "line-through text-[#555]" : "text-[#e0e0e0]"}`}>{sub.title}</span>
                                {!sub.skipped && (
                                  <button
                                    onClick={() => loadResources(wi, si)}
                                    className="text-[10px] text-indigo-400 hover:text-indigo-300 font-medium px-2 py-1 rounded bg-indigo-500/5 border border-indigo-500/10 transition-colors"
                                  >
                                    {subLoading ? "Loading..." : subResources ? "Refetch" : "Get Resources"}
                                  </button>
                                )}
                                {sub.skipped && <span className="text-[10px] text-[#555] bg-white/5 px-2 py-0.5 rounded">Prior knowledge</span>}
                                {!sub.skipped && <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${difficultyColor[sub.difficulty]}`}>{sub.difficulty}</span>}
                              </div>
                              
                              {!sub.skipped && (subLoading || subResources) && (
                                <div className="border-t border-white/5 bg-[#0f0f0f] p-3">
                                  {subLoading && <div className="flex items-center gap-2 text-xs text-[#555]"><Loader2 className="h-3 w-3 animate-spin" />Loading resources…</div>}
                                  {subResources && subResources.length === 0 && !subLoading && <p className="text-xs text-[#555]">No resources found.</p>}
                                  {subResources && subResources.length > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      {subResources.map((r, ri) => (
                                        <a key={ri} href={r.url} target="_blank" rel="noopener noreferrer"
                                          className="p-2.5 rounded border border-white/8 hover:border-white/20 hover:bg-white/5 transition-colors flex flex-col gap-1 group z-20">
                                          <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-medium text-[#888]">{r.emoji} {r.type}</span>
                                            <ExternalLink className="h-3 w-3 text-[#555] group-hover:text-[#aaa]" />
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
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center pt-2">
              <Button variant="outline" className="text-[#888] border-white/8 bg-transparent hover:text-[#e0e0e0]" onClick={reset}>
                <RotateCcw className="mr-2 h-4 w-4" /> Create New Plan
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
