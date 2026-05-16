import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { connectDB } from "@/lib/db/mongoose";
import { StudyPlan } from "@/lib/models/StudyPlan";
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
    const { planId, weekNumber, questionType, difficulty } = body;

    if (!planId) {
      return NextResponse.json({ error: "Plan ID is required" }, { status: 400 });
    }

    await connectDB();
    const plan = await StudyPlan.findById(planId).lean();

    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    // Determine what content to quiz on
    let quizContent = "";
    if (weekNumber && weekNumber !== "all") {
      const week = plan.weeks.find((w: any) => w.weekNumber === parseInt(weekNumber));
      if (week) {
        quizContent = `Topic: ${plan.topic}, Week ${week.weekNumber}: ${week.title}. Subtopics: ${week.subtopics.map((s: any) => s.title).join(", ")}`;
      }
    } else {
      quizContent = `Overall Topic: ${plan.topic}. Course covers: ${plan.weeks.map((w: any) => w.title).join(", ")}`;
    }

    const systemPrompt = `You are an expert educational assessment AI. Create a high-quality quiz based on the provided content.
Rules:
- Output ONLY valid JSON.
- Create 5 questions in total.
- Support "mcq" (Multiple Choice) and "short" (Short Answer) types.
- For mcq: provide "question", "options" (array of 4), and "correctAnswer" (index 0-3).
- For short: provide "question".
- Difficulty level: ${difficulty || "adaptive"}.
- Question type preference: ${questionType || "mixed"}.

Return a JSON object:
{
  "questions": [
    {
      "id": 1,
      "type": "mcq",
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correctAnswer": 0
    },
    {
      "id": 2,
      "type": "short",
      "question": "..."
    }
  ]
}`;

    const userPrompt = `Generate a quiz for this content: ${quizContent}. 
Student Level: ${plan.level}. 
Topics they find confusing: ${plan.confusingTopics || "none"}.`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
