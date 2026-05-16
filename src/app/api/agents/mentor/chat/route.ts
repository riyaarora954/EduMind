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
    const { messages, planId } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Messages array is required" }, { status: 400 });
    }

    await connectDB();
    
    let contextPrompt = "You are a helpful AI Mentor for EduMind, an AI-powered study platform.";
    
    if (planId) {
      const plan = await StudyPlan.findById(planId).lean();
      if (plan) {
        contextPrompt += `
The student is currently following a study plan for: "${plan.topic}".
Level: ${plan.level}
Goal Date: ${plan.examDate}
Confusing Topics: ${plan.confusingTopics || "None specified"}
Weekly Breakdown:
${plan.weeks.map((w: any) => `Week ${w.weekNumber}: ${w.title} (${w.subtopics.map((s: any) => s.title).join(", ")})`).join("\n")}

Always refer to this plan when answering questions. If the student asks something outside this plan, politely guide them back or relate it to their current goals.
Keep responses educational, encouraging, and clear.
`;
      }
    }

    const chatMessages = [
      { role: "system", content: contextPrompt },
      ...messages.map((m: any) => ({
        role: m.role,
        content: m.content
      }))
    ];

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: chatMessages as any,
      temperature: 0.7,
      max_tokens: 1024,
    });

    const response = completion.choices[0]?.message?.content ?? "I'm sorry, I couldn't generate a response.";

    return NextResponse.json({ content: response });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
