// Fetches film questions from Open Trivia DB (https://opentdb.com).
// Category 11 = "Entertainment: Film". type=multiple gives 4 answers.
// encode=url3986 returns URL-encoded text, which decodes cleanly
// (the default encoding is HTML entities like &quot; and &#039;).
const API_URL = "https://opentdb.com/api.php?amount=5&category=11&type=multiple&encode=url3986";

// Response codes from the API docs.
const RATE_LIMITED = 5; // only 1 request per IP every 5 seconds
const MESSAGES = {
  1: "Not enough questions available for this category.",
  2: "The request had an invalid parameter.",
  3: "Session token not found.",
  4: "Session token has used all questions.",
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Turn an API result into the shape our components use:
// { category, question, answers: [4 strings], correct: index }
function toQuestion(result) {
  const correctAnswer = decodeURIComponent(result.correct_answer);
  const answers = shuffle([correctAnswer, ...result.incorrect_answers.map(decodeURIComponent)]);
  return {
    category: decodeURIComponent(result.category),
    question: decodeURIComponent(result.question),
    answers,
    correct: answers.indexOf(correctAnswer),
  };
}

async function fetchFilmQuestions(retries = 2) {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error(`Open Trivia DB returned HTTP ${res.status}.`);
  const data = await res.json();

  if (data.response_code === RATE_LIMITED && retries > 0) {
    await wait(5500);
    return fetchFilmQuestions(retries - 1);
  }
  if (data.response_code !== 0) {
    throw new Error(MESSAGES[data.response_code] ?? "Too many requests, please wait a few seconds.");
  }
  return data.results.map(toQuestion);
}

// React runs effects twice in development, which would fire two requests at
// once and trip the rate limit. Sharing one request per round avoids that.
let shared = { round: null, promise: null };

export function getFilmQuestions(round) {
  if (shared.round !== round) {
    shared = { round, promise: fetchFilmQuestions() };
  }
  return shared.promise;
}
