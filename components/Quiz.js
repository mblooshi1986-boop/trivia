"use client";

import { useState } from "react";
import { QUESTIONS } from "@/data/questions";
import ScoreBoard from "./ScoreBoard";
import QuestionCard from "./QuestionCard";
import ResultScreen from "./ResultScreen";

export default function Quiz({ questions = QUESTIONS }) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null); // answer index clicked for the current question
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  function handleSelect(i) {
    if (selected !== null) return; // only one try per question
    setSelected(i);
    if (i === questions[current].correct) setScore(score + 1);
  }

  function handleNext() {
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  }

  function restart() {
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  return (
    <>
      <header className="page-header">
        <h1>🎬 Film Trivia</h1>
        <ScoreBoard score={score} total={questions.length} />
      </header>

      {finished ? (
        <ResultScreen score={score} total={questions.length} onRestart={restart} />
      ) : (
        <QuestionCard
          question={questions[current]}
          number={current + 1}
          total={questions.length}
          selected={selected}
          onSelect={handleSelect}
          onNext={handleNext}
          isLast={current === questions.length - 1}
        />
      )}
    </>
  );
}
