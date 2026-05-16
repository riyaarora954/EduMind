import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { StudyPlan } from "@/lib/models/StudyPlan";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    // Try getServerSession first, fall back to JWT token
    let userEmail: string | null = null;

    const session = await getServerSession(authOptions);
    if (session?.user?.email) {
      userEmail = session.user.email;
    } else {
      // Fallback: read JWT directly from cookie
      const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
      if (token?.email) {
        userEmail = token.email as string;
      }
    }

    if (!userEmail) {
      console.error("[save-plan] No session or token found");
      return NextResponse.json({ error: "Unauthorized – please log in again" }, { status: 401 });
    }

    const body = await req.json();
    const { topic, level, examDate, hoursPerWeek, confusingTopics, weeks } = body;

    if (!topic || !Array.isArray(weeks) || weeks.length === 0) {
      console.warn("[save-plan] Validation failed:", { topic, weeksLength: weeks?.length });
      return NextResponse.json({ error: "Missing topic or weeks" }, { status: 400 });
    }

    await connectDB();

    const plan = await StudyPlan.create({
      userId: userEmail,
      topic,
      level: level || "Beginner",
      examDate: examDate || "",
      hoursPerWeek: hoursPerWeek || 0,
      confusingTopics: confusingTopics || "",
      weeks: weeks.map((w: any) => ({
        ...w,
        completed: w.completed ?? false,
        progress: w.progress ?? 0,
        subtopics: w.subtopics.map((s: any) => ({
          ...s,
          skipped: s.skipped ?? false,
          completed: s.completed ?? false
        }))
      })),
    });

    console.log(`[save-plan] Saved plan "${topic}" for ${userEmail}, id=${plan._id}`);
    return NextResponse.json({ planId: plan._id.toString(), success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[save-plan] error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
