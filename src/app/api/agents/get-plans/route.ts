import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { StudyPlan } from "@/lib/models/StudyPlan";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    let userEmail: string | null = null;

    const session = await getServerSession(authOptions);
    if (session?.user?.email) {
      userEmail = session.user.email;
    } else {
      const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
      if (token?.email) userEmail = token.email as string;
    }

    if (!userEmail) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const plans = await StudyPlan.find(
      { userId: userEmail },
      { topic: 1, level: 1, examDate: 1, weeks: 1, createdAt: 1 }
    )
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json({ plans });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
