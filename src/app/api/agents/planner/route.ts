import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildDateRanges(examDate: string, hoursPerWeek: number): string[] {
  const [y, m, d] = examDate.split("-").map(Number);
  const exam = new Date(y, m - 1, d);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const weeksAvailable = Math.max(1, Math.floor((exam.getTime() - now.getTime()) / msPerWeek));
  // Cap at 12 weeks, minimum 1
  const totalWeeks = Math.min(weeksAvailable, 12);

  const ranges: string[] = [];
  for (let i = 0; i < totalWeeks; i++) {
    const start = new Date(now.getTime() + i * msPerWeek);
    const end = new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
    ranges.push(
      `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${end.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
    );
  }
  return ranges;
}

function buildSystemPrompt(): string {
  return `You are an expert academic planner AI. Your job is to create highly personalized, structured study roadmaps in strict JSON format.
Rules:
- Output ONLY valid JSON, no markdown, no explanation.
- Every subtopic must have a difficulty: "Quick" (under 1 hour), "Medium" (1-3 hours), or "Deep Dive" (3+ hours).
- Order subtopics by learning dependency (prerequisites first).
- Keep whyItMatters to 1 short sentence.
- Keep outcome to 1 actionable sentence starting with "You'll be able to...".
- Spread topics realistically across the given weeks based on hoursPerWeek.
- If the student listed confusing topics, dedicate extra time to those in the plan.
- If a syllabus is provided, extract ALL major topics and subtopics from it and map them to the timeline. Do not skip key syllabus points.`;
}

function buildUserPrompt(params: {
  topic: string;
  level: string;
  examDate: string;
  hoursPerWeek: number;
  confusingTopics: string;
  syllabus: string;
  dateRanges: string[];
}): string {
  const { topic, level, examDate, hoursPerWeek, confusingTopics, syllabus, dateRanges } = params;
  const totalWeeks = dateRanges.length;

  return `Create a ${totalWeeks}-week personalized study plan for a student with the following profile:

Topic: "${topic}"
Current level: ${level}
Exam/deadline date: ${examDate}
Hours available per week: ${hoursPerWeek} hours
Topics the student finds confusing: ${confusingTopics || "None specified"}
Syllabus / Context: ${syllabus || "No syllabus provided, generate a standard high-quality plan for the topic."}
Weeks available (reverse-engineered from exam date): ${totalWeeks}

Use exactly these date ranges for the weeks:
${dateRanges.map((r, i) => `Week ${i + 1}: ${r}`).join("\n")}

Return a JSON object with this exact structure:
{
  "weeks": [
    {
      "weekNumber": 1,
      "dateRange": "${dateRanges[0] ?? ""}",
      "title": "Short week theme title",
      "whyItMatters": "One sentence explaining why this week is critical",
      "outcome": "You'll be able to [specific skill/achievement]",
      "subtopics": [
        {
          "title": "Subtopic name",
          "difficulty": "Quick" | "Medium" | "Deep Dive"
        }
      ]
    }
  ]
}

Make the plan appropriate for a ${level} student. Include 3-5 subtopics per week. Distribute content so each week matches ~${hoursPerWeek} hours of study. Pay special attention to: ${confusingTopics || "no specific weak areas mentioned"}.
${syllabus ? "IMPORTANT: Ensure all core concepts from the provided syllabus are covered in the plan." : ""}`;
}

// ── Route Handler ──────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { topic, level, examDate, hoursPerWeek, confusingTopics, syllabus } = body;

    if (!topic || !level || !examDate || !hoursPerWeek) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Get today's date in YYYY-MM-DD format (UTC for server consistency, or match frontend)
    const today = new Date();
    const todayStr = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');

    if (examDate <= todayStr) {
      return NextResponse.json({ error: "Exam date must be in the future (tomorrow or later)" }, { status: 400 });
    }

    const dateRanges = buildDateRanges(examDate, hoursPerWeek);

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: buildSystemPrompt() },
        { role: "user", content: buildUserPrompt({ topic, level, examDate, hoursPerWeek, confusingTopics, syllabus, dateRanges }) },
      ],
      temperature: 0.4,
      max_tokens: 4000,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    let parsed: { weeks: unknown[] };
    try {
      parsed = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: "LLM returned invalid JSON", raw }, { status: 500 });
    }

    if (!Array.isArray(parsed.weeks)) {
      return NextResponse.json({ error: "Unexpected LLM response shape", raw }, { status: 500 });
    }

    // Inject skipped:false and progress:0 into every subtopic for frontend state
    const weeks = (parsed.weeks as Array<{
      weekNumber: number;
      dateRange: string;
      title: string;
      whyItMatters: string;
      outcome: string;
      subtopics: Array<{ title: string; difficulty: string }>;
    }>).map((w) => ({
      ...w,
      completed: false,
      progress: 0,
      subtopics: w.subtopics.map((s) => ({ ...s, skipped: false, completed: false })),
    }));

    return NextResponse.json({ weeks });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[planner] error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
