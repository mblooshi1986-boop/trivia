import { writeQuiz, QuizError } from "@/lib/ai-quiz";

// POST /api/ai-quiz   body: { topic: "Studio Ghibli", language: "English" }
// Returns { questions, model } or { error, status }.
// This file runs on your laptop's Next.js server, never in the browser,
// so the OpenRouter key stays private.
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const topic = String(body.topic ?? "").trim().slice(0, 80);
  const language = body.language === "Arabic" ? "Arabic" : "English";

  if (!topic) {
    return Response.json({ error: "Please type a topic.", status: 400 }, { status: 400 });
  }

  try {
    const { questions, model } = await writeQuiz(topic, language);
    return Response.json({ questions, model });
  } catch (err) {
    const status = err instanceof QuizError ? err.status : 500;
    console.error(`AI quiz failed (${status}):`, err.message);
    return Response.json({ error: err.message, status }, { status });
  }
}
