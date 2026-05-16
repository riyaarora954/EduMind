"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { Sparkles, CheckCircle2, BrainCircuit, ArrowRight, Loader2, AlertCircle } from "lucide-react";

interface Subtopic { title: string; difficulty: string; skipped: boolean; completed: boolean; }
interface Week { weekNumber: number; title: string; subtopics: Subtopic[]; }
interface Plan { _id: string; topic: string; weeks: Week[]; }

export default function QuizPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [error, setError] = useState("");
  
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [selectedWeek, setSelectedWeek] = useState<string>("all");
  
  const [questions, setQuestions] = useState<any[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, any>>({});
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [quizState, setQuizState] = useState<"setup" | "taking" | "results">("setup");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [questionType, setQuestionType] = useState("mixed");
  const [difficulty, setDifficulty] = useState("adaptive");

  useEffect(() => {
    async function fetchPlans() {
      try {
        const res = await fetch("/api/agents/get-plans");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch plans");
        setPlans(data.plans || []);
        if (data.plans?.length > 0) {
          setSelectedPlanId(data.plans[0]._id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error loading plans");
      } finally {
        setIsLoadingPlans(false);
      }
    }
    fetchPlans();
  }, []);

  const handleGenerate = async () => {
    if (!selectedPlanId) {
      setError("Please select a topic first.");
      return;
    }
    setError("");
    setIsGenerating(true);
    try {
      const res = await fetch("/api/agents/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          planId: selectedPlanId, 
          weekNumber: selectedWeek,
          questionType,
          difficulty
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate quiz");
      
      setQuestions(data.questions || []);
      setUserAnswers({});
      setCurrentQuestion(0);
      setQuizState("taking");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error generating quiz");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswer = (answer: any) => {
    setUserAnswers(prev => ({
      ...prev,
      [questions[currentQuestion].id]: answer
    }));
  };

  const [isGrading, setIsGrading] = useState(false);
  const [quizResults, setQuizResults] = useState<any>(null);

  const handleSubmit = async () => {
    setIsGrading(true);
    try {
      const res = await fetch("/api/agents/quiz/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          questions, 
          userAnswers,
          planId: selectedPlanId
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to grade quiz");
      
      setQuizResults(data);
      setQuizState("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error grading quiz");
    } finally {
      setIsGrading(false);
    }
  };

  const selectedPlan = plans.find(p => p._id === selectedPlanId);

  return (
    <DashboardLayout activePath="/quiz">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#f0f0f0]">Knowledge Check</h1>
            <p className="text-[#666] mt-1">Generate a custom quiz to test your understanding.</p>
          </div>
          {plans.length > 0 && quizState === "setup" && (
            <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-full px-3 py-1 text-xs text-indigo-400 font-medium">
              {plans.length} Active Plans
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />{error}
          </div>
        )}

        {quizState === "setup" && (
          <Card className="bg-[#141414] border-white/8 shadow-sm">
            <CardHeader>
              <CardTitle className="text-[#f0f0f0]">Quiz Setup</CardTitle>
              <CardDescription className="text-[#666]">Select a topic from your active study plans.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {isLoadingPlans ? (
                <div className="flex flex-col items-center justify-center py-8 gap-3">
                  <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
                  <p className="text-sm text-[#555]">Loading your study plans...</p>
                </div>
              ) : plans.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-white/10 rounded-lg">
                  <p className="text-[#666] text-sm mb-4">You don&apos;t have any active study plans yet.</p>
                  <Link href="/study" className={buttonVariants({ variant: "outline", size: "sm", className: "border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10" })}>
                    Create your first plan
                  </Link>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[#e0e0e0]">Select Study Plan</label>
                    <Select value={selectedPlanId} onValueChange={(val) => setSelectedPlanId(val || "")}>
                      <SelectTrigger className="w-full bg-[#0f0f0f] border-white/8 text-[#e0e0e0] h-12 focus:ring-indigo-500/50">
                        <SelectValue placeholder="Select a plan">
                          {plans.find(p => p._id === selectedPlanId)?.topic}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="bg-[#111111] border-white/8 text-[#e0e0e0] max-w-[calc(100vw-2rem)]">
                        {plans.map(plan => (
                          <SelectItem key={plan._id} value={plan._id}>
                            <span className="truncate">{plan.topic}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[#e0e0e0]">Focus Area</label>
                    <Select value={selectedWeek} onValueChange={(val) => setSelectedWeek(val || "")}>
                      <SelectTrigger className="w-full bg-[#0f0f0f] border-white/8 text-[#e0e0e0] h-12 focus:ring-indigo-500/50">
                        <SelectValue placeholder="Select scope">
                          {selectedWeek === "all" ? "Entire Course" : 
                            (() => {
                              const week = selectedPlan?.weeks.find(w => w.weekNumber.toString() === selectedWeek);
                              return week ? `Week ${week.weekNumber}: ${week.title}` : "Select scope";
                            })()
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="bg-[#111111] border-white/8 text-[#e0e0e0] max-w-[calc(100vw-2rem)]">
                        <SelectItem value="all">Entire Course</SelectItem>
                        {selectedPlan?.weeks.map(week => (
                          <SelectItem key={week.weekNumber} value={week.weekNumber.toString()}>
                            <span className="truncate">Week {week.weekNumber}: {week.title}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-[#e0e0e0]">Question Type</label>
                      <Select value={questionType} onValueChange={(val) => setQuestionType(val || "")}>
                        <SelectTrigger className="bg-[#0f0f0f] border-white/8 text-[#e0e0e0] focus:ring-indigo-500/50">
                          <SelectValue placeholder="Question Type" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#111111] border-white/8 text-[#e0e0e0]">
                          <SelectItem value="mcq">Multiple Choice Only</SelectItem>
                          <SelectItem value="short">Short Answer Only</SelectItem>
                          <SelectItem value="mixed">Mixed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-[#e0e0e0]">Difficulty</label>
                      <Select value={difficulty} onValueChange={(val) => setDifficulty(val || "")}>
                        <SelectTrigger className="bg-[#0f0f0f] border-white/8 text-[#e0e0e0] focus:ring-indigo-500/50">
                          <SelectValue placeholder="Difficulty" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#111111] border-white/8 text-[#e0e0e0]">
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                          <SelectItem value="adaptive">Adaptive (AI chosen)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full bg-indigo-600 hover:bg-indigo-700 h-12 text-base text-white shadow-[0_0_16px_rgba(99,102,241,0.3)] transition-all" 
                onClick={handleGenerate}
                disabled={isGenerating || plans.length === 0}
              >
                {isGenerating ? (
                  <span className="flex items-center"><Sparkles className="mr-2 h-5 w-5 animate-spin" /> Crafting Questions...</span>
                ) : (
                  <span className="flex items-center"><Sparkles className="mr-2 h-5 w-5" /> Generate Quiz</span>
                )}
              </Button>
            </CardFooter>
          </Card>
        )}

        {quizState === "taking" && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-[#888]">Question {currentQuestion + 1} of {questions.length}</span>
              <span className="text-sm font-medium text-indigo-400">Personalized for you</span>
            </div>
            <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-1.5 bg-white/5 [&>div]:bg-indigo-500" />

            <Card className="bg-[#141414] border-white/8 mt-6">
              <CardHeader>
                <div className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs text-indigo-400 mb-4 w-fit">
                  {questions[currentQuestion].type === 'mcq' ? 'Multiple Choice' : 'Short Answer'}
                </div>
                <CardTitle className="text-xl text-[#f0f0f0] leading-relaxed">
                  {questions[currentQuestion].question}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {questions[currentQuestion].type === 'mcq' ? (
                  <div className="space-y-3">
                    {questions[currentQuestion].options?.map((option: string, i: number) => (
                      <button 
                        key={i}
                        onClick={() => handleAnswer(i)}
                        className={`w-full text-left p-4 rounded-lg border transition-all flex items-start gap-3 group ${
                          userAnswers[questions[currentQuestion].id] === i 
                            ? "bg-indigo-500/10 border-indigo-500 text-indigo-300" 
                            : "border-white/8 bg-[#0f0f0f] hover:bg-white/5 hover:border-indigo-500/50 text-[#e0e0e0]"
                        }`}
                      >
                        <div className={`h-5 w-5 rounded-full border shrink-0 mt-0.5 flex items-center justify-center ${
                          userAnswers[questions[currentQuestion].id] === i 
                            ? "border-indigo-500 bg-indigo-500/20" 
                            : "border-[#555] group-hover:border-indigo-400"
                        }`}>
                          {userAnswers[questions[currentQuestion].id] === i && <div className="h-2.5 w-2.5 rounded-full bg-indigo-400"></div>}
                        </div>
                        <span>{option}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <Textarea 
                    value={userAnswers[questions[currentQuestion].id] || ""}
                    onChange={(e) => handleAnswer(e.target.value)}
                    placeholder="Type your answer here. Be as detailed as possible..." 
                    className="min-h-[150px] bg-[#0f0f0f] border-white/8 text-[#e0e0e0] resize-none focus-visible:ring-indigo-500/50"
                  />
                )}
              </CardContent>
              <CardFooter className="flex justify-between border-t border-white/5 pt-6">
                <Button variant="ghost" disabled={currentQuestion === 0} onClick={() => setCurrentQuestion(prev => prev - 1)} className="text-[#ccc] hover:text-white hover:bg-white/5">
                  Previous
                </Button>
                {currentQuestion < questions.length - 1 ? (
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white" onClick={() => setCurrentQuestion(prev => prev + 1)}>
                    Next Question <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSubmit} disabled={isGrading}>
                    {isGrading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                    {isGrading ? "Grading..." : "Submit for Grading"}
                  </Button>
                )}
              </CardFooter>
            </Card>
          </div>
        )}

        {quizState === "results" && quizResults && (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500 pb-12">
            <Card className="bg-gradient-to-br from-[#141414] to-[#0f0f0f] border-white/8 overflow-hidden relative shadow-sm">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500"></div>
              <CardContent className="pt-8 pb-8 text-center">
                <div className="mx-auto w-24 h-24 rounded-full border-4 border-emerald-500/20 flex items-center justify-center mb-4 relative">
                  <span className="text-3xl font-bold text-[#f0f0f0]">{quizResults.totalScore}%</span>
                </div>
                <h2 className="text-2xl font-bold text-[#f0f0f0] mb-2">Quiz Results</h2>
                <p className="text-[#888] max-w-md mx-auto">{quizResults.overallFeedback}</p>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#e0e0e0]">Detailed Analysis</h3>
              {questions.map((q, idx) => {
                const result = quizResults?.results?.find((r: any) => r.id === q.id);
                return (
                  <Card key={q.id} className={`bg-[#141414] border-white/5 ${result?.correct ? "border-emerald-500/30" : "border-rose-500/30"}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start gap-3">
                        {result?.correct ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 shrink-0" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-rose-500 mt-0.5 shrink-0" />
                        )}
                        <div>
                          <CardTitle className="text-base text-[#e0e0e0] leading-snug">{q.question}</CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pl-14 pt-0">
                      <div className={`p-3 rounded text-sm mb-3 ${
                        result?.correct ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-200" : "bg-rose-500/10 border border-rose-500/20 text-rose-200"
                      }`}>
                        Your answer: {q.type === 'mcq' ? (q.options[userAnswers[q.id]] || "No answer provided") : (userAnswers[q.id] || "No answer provided")}
                      </div>
                      <div className="p-4 rounded-lg bg-[#0f0f0f] border border-white/5 flex gap-3">
                        <BrainCircuit className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-indigo-300 mb-1">Evaluator Agent Feedback</p>
                          <p className="text-sm text-[#888]">{result?.explanation || "No feedback available for this question."}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="flex justify-center pt-4">
              <Button variant="outline" className="text-[#e0e0e0] border-white/8 hover:bg-white/5 hover:border-white/20 transition-all bg-[#141414] mr-4" onClick={() => setQuizState("setup")}>
                New Quiz
              </Button>
              <Link href="/study" className={buttonVariants({ className: "bg-indigo-600 hover:bg-indigo-700 text-white" })}>Return to Study Plan</Link>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
