import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { connectDB } from "@/lib/db/mongoose";
import { StudyPlan } from "@/lib/models/StudyPlan";
import { QuizAttempt } from "@/lib/models/QuizAttempt";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { questions, userAnswers, planId } = body;

    if (!questions || !userAnswers) {
      return NextResponse.json({ error: "Questions and answers are required" }, { status: 400 });
    }

    await connectDB();
    const plan = await StudyPlan.findById(planId).lean();

    const systemPrompt = `You are an expert educational evaluator. Grade the student's quiz answers.
Rules:
- Output ONLY valid JSON.
- Provide a "score" (0-100).
- Provide "feedback" (general overview).
- For each question, provide a "detailedFeedback" object keyed by question ID.
- Each detailed feedback should include: "correct" (boolean), "score" (0-1), and "explanation" (what they did well or missed).

Return a JSON object:
{
  "totalScore": 85,
  "overallFeedback": "...",
  "results": [
    {
      "id": 1,
      "correct": true,
      "score": 1,
      "explanation": "..."
    }
  ]
}`;

    const userPrompt = `
Context: This quiz is for the course "${plan?.topic || "General Study"}".
Questions and Student Answers:
${questions.map((q: any) => {
  const answer = userAnswers[q.id];
  let answerText = "";
  if (q.type === 'mcq') {
    answerText = q.options[answer] || "No answer provided";
  } else {
    answerText = answer || "No answer provided";
  }
  
  return `
Question ID: ${q.id}
Type: ${q.type}
Question: ${q.question}
Correct Answer (if MCQ): ${q.type === 'mcq' ? q.options[q.correctAnswer] : "N/A"}
Student Answer: ${answerText}
`;
}).join("\n---")}
`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.1, // Even lower temperature for consistency
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    let parsed = JSON.parse(raw);

    // Fallback/normalization for results
    if (!parsed.results || !Array.isArray(parsed.results)) {
      parsed.results = questions.map((q: any) => ({
        id: q.id,
        correct: false,
        score: 0,
        explanation: "The AI evaluator could not process this question correctly or no answer was provided."
      }));
    }

    if (typeof parsed.totalScore !== "number") {
      parsed.totalScore = 0;
    }

    // Persist the attempt for Progress Tracking
    try {
      await QuizAttempt.create({
        userEmail: session.user.email,
        planId: planId || null,
        topic: plan?.topic || "General Quiz",
        score: parsed.totalScore,
        totalQuestions: questions.length,
        correctAnswers: parsed.results.filter((r: any) => r.correct).length,
        difficulty: plan?.level || "Beginner",
      });
    } catch (saveError) {
      console.error("Failed to save quiz attempt:", saveError);
      // Don't fail the request if saving fails, but log it
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
