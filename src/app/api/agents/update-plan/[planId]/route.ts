import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { StudyPlan } from "@/lib/models/StudyPlan";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ planId: string }> }
) {
  const { planId } = await params;
  try {
    let userEmail: string | null = null;
    const session = await getServerSession(authOptions);
    if (session?.user?.email) {
      userEmail = session.user.email;
    } else {
      const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
      if (token?.email) userEmail = token.email as string;
    }
    if (!userEmail) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { weekIndex, subtopicIndex, completed, weekCompleted } = await req.json();

    await connectDB();
    const plan = await StudyPlan.findOne({ _id: planId, userId: userEmail });
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

    // Update a specific subtopic's completion flag
    if (subtopicIndex !== undefined && weekIndex !== undefined) {
      const sub = plan.weeks[weekIndex].subtopics[subtopicIndex];
      // If we provided 'completed' in body, use it, otherwise toggle
      if (completed !== undefined) {
        sub.completed = completed;
      } else {
        sub.completed = !sub.completed;
      }
      
      // Recalculate week progress
      const week = plan.weeks[weekIndex];
      const active = week.subtopics.filter(s => !s.skipped);
      if (active.length > 0) {
        const done = active.filter(s => s.completed).length;
        week.progress = Math.round((done / active.length) * 100);
        week.completed = week.progress === 100;
      }
    }

    // Manual week-level completion toggle (legacy support or force override)
    if (weekCompleted !== undefined && weekIndex !== undefined && subtopicIndex === undefined) {
      plan.weeks[weekIndex].completed = weekCompleted;
      plan.weeks[weekIndex].progress = weekCompleted ? 100 : 0;
      // Mark all subtopics in that week as completed if week is marked complete
      plan.weeks[weekIndex].subtopics.forEach(s => {
        if (!s.skipped) s.completed = weekCompleted;
      });
    }

    plan.markModified("weeks");
    await plan.save();

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[update-plan] error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ planId: string }> }
) {
  const { planId } = await params;
  try {
    let userEmail: string | null = null;
    const session = await getServerSession(authOptions);
    if (session?.user?.email) {
      userEmail = session.user.email;
    } else {
      const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
      if (token?.email) userEmail = token.email as string;
    }
    if (!userEmail) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const plan = await StudyPlan.findOne({ _id: planId, userId: userEmail }).lean();
    if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

    return NextResponse.json({ plan });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
