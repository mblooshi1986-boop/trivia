// AI mode: asks a free model on OpenRouter to write 5 questions about any topic.
// Runs only on your laptop's Next.js server (see app/api/ai-quiz/route.js),
// so the key in .env.local is never sent to the browser or to GitHub.

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// Backup brain: try these free models in order. If one is busy (429),
// broken or sends an unreadable reply, the next one takes over.
export const MODELS = [
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "nvidia/nemotron-3.5-lightning:free",
];

// The hidden instructions sent along with the player's topic.
function hiddenInstructions(language) {
  return `You write trivia questions for a quiz game.
Write exactly 5 multiple-choice questions about the topic the user gives you.
Each question has exactly one right answer and exactly three wrong answers.
All four answers must be different and believable. Use only facts you are sure of.
If the topic is very small or local, ask about well-known facts connected to it instead of inventing details.
Write the questions and answers in ${language}.
Reply with JSON only: no markdown, no code fences, no explanation, nothing before or after the JSON.
Use exactly this shape:
{"questions":[{"question":"...","correct_answer":"...","incorrect_answers":["...","...","..."]}]}`;
}

// ---------- Reading a messy reply ----------

// Try hard to get JSON out of whatever the model sent back.
// Returns null if it really can't be read.
function readJson(text) {
  const attempts = [];
  const noFences = text.replace(/```(?:json)?/gi, "").trim();
  attempts.push(noFences);
  // The model sometimes adds a sentence before or after the JSON.
  const firstBrace = noFences.indexOf("{");
  const lastBrace = noFences.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) attempts.push(noFences.slice(firstBrace, lastBrace + 1));
  const firstBracket = noFences.indexOf("[");
  const lastBracket = noFences.lastIndexOf("]");
  if (firstBracket !== -1 && lastBracket > firstBracket) attempts.push(noFences.slice(firstBracket, lastBracket + 1));

  for (const attempt of attempts) {
    try {
      // Also forgive trailing commas like [1, 2, ] which models often add.
      return JSON.parse(attempt.replace(/,\s*([}\]])/g, "$1"));
    } catch {
      // try the next way
    }
  }
  return null;
}

const isText = (v) => typeof v === "string" && v.trim() !== "";

// Turn one question from the model into the shape the game already uses:
// { category, question, answers: [4], correct: index }
function toGameQuestion(raw, topic) {
  if (!raw || typeof raw !== "object") return null;
  const question = raw.question;
  const right = raw.correct_answer ?? raw.answer ?? raw.correct;
  const wrong = raw.incorrect_answers ?? raw.wrong_answers;
  if (!isText(question) || !isText(right) || !Array.isArray(wrong)) return null;

  const wrongTexts = wrong.filter(isText).map((a) => a.trim()).slice(0, 3);
  const answers = [right.trim(), ...wrongTexts];
  const unique = new Set(answers.map((a) => a.toLowerCase()));
  if (wrongTexts.length !== 3 || unique.size !== 4) return null;

  // Put the right answer in a random place (models like to put it first).
  for (let i = answers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [answers[i], answers[j]] = [answers[j], answers[i]];
  }
  return {
    category: topic,
    question: question.trim(),
    answers,
    correct: answers.indexOf(right.trim()),
  };
}

// An error that remembers the status code, so the player can see it.
export class QuizError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// ---------- Asking the model ----------

// Try each model in turn. Returns { questions, model }.
export async function writeQuiz(topic, language = "English") {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new QuizError("OPENROUTER_API_KEY is missing from .env.local.", 401);

  let lastError;
  for (const model of MODELS) {
    try {
      const questions = await askModel(model, apiKey, topic, language);
      return { questions, model };
    } catch (err) {
      lastError = err;
      console.warn(`${model} failed (${err.status}): ${err.message}`);
      // A wrong key (401) or a paid model (402) won't be fixed by another model.
      if (err.status === 401 || err.status === 402) break;
    }
  }
  throw lastError;
}

async function askModel(model, apiKey, topic, language) {
  let res;
  try {
    res = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "X-Title": "Trivia App",
      },
      body: JSON.stringify({
        model,
        temperature: 0.9,
        messages: [
          { role: "system", content: hiddenInstructions(language) },
          { role: "user", content: `Topic: ${topic}` },
        ],
      }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch (err) {
    if (err.name === "TimeoutError") throw new QuizError("The AI took too long to answer.", 504);
    throw new QuizError("Couldn't reach OpenRouter. Check your internet connection.", 503);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok || data?.error) {
    const status = data?.error?.code || res.status;
    // metadata.raw holds the real reason; message is often just "Provider returned error".
    const reason = data?.error?.metadata?.raw || data?.error?.message || `HTTP ${res.status}`;
    throw new QuizError(reason, typeof status === "number" ? status : res.status);
  }

  const text = data?.choices?.[0]?.message?.content;
  const parsed = isText(text) ? readJson(text) : null;
  const list = Array.isArray(parsed) ? parsed : parsed?.questions;
  const questions = Array.isArray(list) ? list.map((q) => toGameQuestion(q, topic)).filter(Boolean) : [];

  if (questions.length < 5) {
    throw new QuizError("The AI's reply was messy and couldn't be turned into 5 questions.", 422);
  }
  return questions.slice(0, 5);
}
