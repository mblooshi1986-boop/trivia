"use client";

import { useEffect, useState } from "react";
import { QUESTIONS } from "@/data/questions";
import StartScreen from "./StartScreen";
import QuestionCard from "./QuestionCard";
import ResultScreen from "./ResultScreen";

export const QUESTIONS_PER_GAME = 10;
const BEST_KEY = "trivia-best-score";

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Pick random questions and shuffle each one's answers,
// keeping track of which shuffled answer is correct.
function buildGame() {
  return shuffle(QUESTIONS)
    .slice(0, QUESTIONS_PER_GAME)
    .map((q) => ({
      ...q,
      options: shuffle(q.answers.map((text, i) => ({ text, isCorrect: i === q.correct }))),
    }));
}

export default function Quiz() {
  const [screen, setScreen] = useState("start"); // "start" | "quiz" | "result"
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(null);

  // localStorage only exists in the browser, so read it after mount.
  useEffect(() => {
    const saved = localStorage.getItem(BEST_KEY);
    if (saved !== null) setBest(Number(saved));
  }, []);

  function startGame() {
    setQuestions(buildGame());
    setCurrent(0);
    setScore(0);
    setScreen("quiz");
  }

  function handleAnswer(isCorrect) {
    if (isCorrect) setScore((s) => s + 1);
  }

  function handleNext() {
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
    } else {
      if (best === null || score > best) {
        localStorage.setItem(BEST_KEY, score);
        setBest(score);
      }
      setScreen("result");
    }
  }

  if (screen === "start") {
    return <StartScreen best={best} total={QUESTIONS_PER_GAME} onStart={startGame} />;
  }

  if (screen === "result") {
    return <ResultScreen score={score} total={questions.length} onRestart={startGame} />;
  }

  return (
    <QuestionCard
      key={current} // new key resets the card's state for each question
      question={questions[current]}
      index={current}
      total={questions.length}
      score={score}
      onAnswer={handleAnswer}
      onNext={handleNext}
    />
  );
}
