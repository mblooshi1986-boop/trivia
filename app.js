const QUESTIONS_PER_GAME = 10;
const SECONDS_PER_QUESTION = 15;
const BEST_KEY = "trivia-best-score";

const screens = {
  start: document.getElementById("start-screen"),
  quiz: document.getElementById("quiz-screen"),
  result: document.getElementById("result-screen"),
};

const el = {
  best: document.getElementById("best-score"),
  progressText: document.getElementById("progress-text"),
  scoreText: document.getElementById("score-text"),
  progressBar: document.getElementById("progress-bar"),
  timerBar: document.getElementById("timer-bar"),
  category: document.getElementById("category"),
  question: document.getElementById("question"),
  answers: document.getElementById("answers"),
  next: document.getElementById("next-btn"),
  finalScore: document.getElementById("final-score"),
  resultMessage: document.getElementById("result-message"),
};

let questions = [];
let current = 0;
let score = 0;
let timerId = null;
let timeLeft = 0;

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function showBestScore() {
  const best = localStorage.getItem(BEST_KEY);
  el.best.textContent = best !== null ? `Best score: ${best} / ${QUESTIONS_PER_GAME}` : "";
}

function startGame() {
  questions = shuffle(QUESTIONS).slice(0, QUESTIONS_PER_GAME);
  current = 0;
  score = 0;
  showScreen("quiz");
  renderQuestion();
}

function renderQuestion() {
  const q = questions[current];
  el.progressText.textContent = `Question ${current + 1} / ${questions.length}`;
  el.scoreText.textContent = `Score: ${score}`;
  el.progressBar.style.width = `${(current / questions.length) * 100}%`;
  el.category.textContent = q.category;
  el.question.textContent = q.question;
  el.next.classList.add("hidden");

  // Shuffle the answer order but remember which one is correct.
  const options = shuffle(q.answers.map((text, i) => ({ text, isCorrect: i === q.correct })));
  el.answers.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "answer";
    btn.textContent = opt.text;
    btn.dataset.correct = opt.isCorrect;
    btn.addEventListener("click", () => selectAnswer(btn));
    el.answers.appendChild(btn);
  });

  startTimer();
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = SECONDS_PER_QUESTION;
  el.timerBar.style.width = "100%";
  timerId = setInterval(() => {
    timeLeft -= 0.1;
    el.timerBar.style.width = `${Math.max(timeLeft / SECONDS_PER_QUESTION, 0) * 100}%`;
    if (timeLeft <= 0) selectAnswer(null); // time ran out
  }, 100);
}

function selectAnswer(chosen) {
  clearInterval(timerId);
  const buttons = el.answers.querySelectorAll(".answer");
  buttons.forEach((btn) => {
    btn.disabled = true;
    if (btn.dataset.correct === "true") btn.classList.add("correct");
  });

  if (chosen && chosen.dataset.correct === "true") {
    score++;
  } else if (chosen) {
    chosen.classList.add("wrong");
  }

  el.scoreText.textContent = `Score: ${score}`;
  el.next.textContent = current === questions.length - 1 ? "See results" : "Next";
  el.next.classList.remove("hidden");
}

function nextQuestion() {
  current++;
  if (current < questions.length) {
    renderQuestion();
  } else {
    endGame();
  }
}

function endGame() {
  el.progressBar.style.width = "100%";
  el.finalScore.textContent = `${score} / ${questions.length}`;

  const pct = score / questions.length;
  el.resultMessage.textContent =
    pct === 1 ? "Perfect score! 🏆" :
    pct >= 0.7 ? "Great job! 🎉" :
    pct >= 0.4 ? "Not bad, keep practicing! 👍" :
    "Better luck next time! 💪";

  const best = Number(localStorage.getItem(BEST_KEY) ?? -1);
  if (score > best) localStorage.setItem(BEST_KEY, score);

  showScreen("result");
}

document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("restart-btn").addEventListener("click", startGame);
el.next.addEventListener("click", nextQuestion);

showBestScore();
