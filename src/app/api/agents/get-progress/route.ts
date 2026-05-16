import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { QuizAttempt } from "@/lib/models/QuizAttempt";
import { StudyPlan } from "@/lib/models/StudyPlan";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const userEmail = session.user.email;

    // 1. Fetch Quizzes
    const quizzes = await QuizAttempt.find({ userEmail })
      .sort({ timestamp: -1 })
      .lean();

    // 2. Fetch Plans
    const plans = await StudyPlan.find({ userId: userEmail }).lean();

    console.log(`Fetching progress for ${userEmail}: Found ${quizzes.length} quizzes and ${plans.length} plans.`);

    // Calculate Progress Per Plan
    const planProgress = plans.map(plan => {
      let planTotalTopics = 0;
      let planCompletedTopics = 0;
      
      plan.weeks.forEach((week: any) => {
        week.subtopics.forEach((sub: any) => {
          planTotalTopics++;
          if (sub.completed) planCompletedTopics++;
        });
      });

      const planQuizzes = quizzes.filter(q => q.planId && q.planId.toString() === plan._id.toString());
      
      return {
        id: plan._id.toString(),
        title: plan.topic,
        level: plan.level,
        completion: planTotalTopics > 0 ? Math.round((planCompletedTopics / planTotalTopics) * 100) : 0,
        avgScore: planQuizzes.length > 0 ? Math.round(planQuizzes.reduce((acc, q) => acc + q.score, 0) / planQuizzes.length) : 0,
        quizCount: planQuizzes.length,
        lastActive: planQuizzes[0]?.timestamp || plan.createdAt
      };
    });

    // Handle Quizzes without a Plan (orphans or general quizzes)
    const orphanedQuizzes = quizzes.filter(q => !q.planId);
    if (orphanedQuizzes.length > 0) {
      const avgScore = Math.round(orphanedQuizzes.reduce((acc, q) => acc + q.score, 0) / orphanedQuizzes.length);
      planProgress.push({
        id: "general-knowledge",
        title: "General Knowledge & Reviews",
        level: "N/A" as any,
        completion: 100, // Always 100% for completed general quizzes
        avgScore: avgScore,
        quizCount: orphanedQuizzes.length,
        lastActive: orphanedQuizzes[0]?.timestamp
      });
    }

    // Global Stats
    const totalScore = quizzes.reduce((acc, q) => acc + q.score, 0);
    const avgScore = quizzes.length > 0 ? Math.round(totalScore / quizzes.length) : 0;

    // Study Streak (Unique days in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const activeDays = new Set(
      quizzes
        .filter(q => q.timestamp >= sevenDaysAgo)
        .map(q => new Date(q.timestamp).toLocaleDateString())
    );
    const streakDays = activeDays.size;

    return NextResponse.json({
      avgScore,
      streakDays,
      planProgress: planProgress.sort((a, b) => new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime()),
      // Mastered vs Weak Areas (Global or based on active plans)
      weakAreas: planProgress.filter(p => p.avgScore > 0 && p.avgScore < 70).map(p => ({
        topic: p.title,
        score: p.avgScore
      }))
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
