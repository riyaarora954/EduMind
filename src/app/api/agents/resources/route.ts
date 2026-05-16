import { NextRequest, NextResponse } from "next/server";
import { tavily } from "@tavily/core";

// ── Resource type classification via LLM isn't needed:
// We classify by URL patterns + Tavily's own metadata ─────────────────────────

const RESOURCE_TYPE_RULES: Array<{ pattern: RegExp; type: string; emoji: string }> = [
  { pattern: /youtube\.com|youtu\.be|vimeo\.com|loom\.com/i, type: "Video", emoji: "🎥" },
  { pattern: /arxiv\.org|scholar\.google|researchgate|semanticscholar/i, type: "Paper", emoji: "📄" },
  { pattern: /leetcode|hackerrank|codewars|exercism|brilliant\.org|khanacademy/i, type: "Practice", emoji: "🧪" },
];

function classifyResource(url: string): { type: string; emoji: string } {
  for (const rule of RESOURCE_TYPE_RULES) {
    if (rule.pattern.test(url)) return { type: rule.type, emoji: rule.emoji };
  }
  return { type: "Article", emoji: "📖" };
}

// ── Route Handler ──────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { subtopic, topic, level } = body as {
      subtopic: string;
      topic: string;
      level: string;
    };

    if (!subtopic || !topic) {
      return NextResponse.json({ error: "subtopic and topic are required" }, { status: 400 });
    }

    const levelHint = level === "Beginner" ? "for beginners" : level === "Advanced" ? "advanced" : "";

    // Fire 3 targeted queries in parallel
    const client = tavily({ apiKey: process.env.TAVILY_API_KEY! });

    const queries = [
      `${subtopic} ${levelHint} explained ${topic}`,
      `${subtopic} practice problems exercises`,
      `${subtopic} visual explanation tutorial`,
    ];

    const results = await Promise.allSettled(
      queries.map((q) =>
        client.search(q, {
          maxResults: 2,
          searchDepth: "basic",
          includeAnswer: false,
        })
      )
    );

    const resources: Array<{
      title: string;
      url: string;
      snippet: string;
      type: string;
      emoji: string;
    }> = [];

    const seen = new Set<string>();

    for (const result of results) {
      if (result.status !== "fulfilled") continue;
      for (const r of result.value.results) {
        if (seen.has(r.url)) continue;
        seen.add(r.url);
        const { type, emoji } = classifyResource(r.url);
        resources.push({
          title: r.title,
          url: r.url,
          snippet: r.content?.slice(0, 140) ?? "",
          type,
          emoji,
        });
      }
    }

    return NextResponse.json({ resources: resources.slice(0, 6) });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[resources] error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
