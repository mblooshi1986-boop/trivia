"use client";

import { useEffect, useState } from "react";
import { getFilmQuestions } from "@/lib/opentdb";
import { QUESTIONS as OFFLINE_QUESTIONS } from "@/data/questions";
import ScoreBoard from "./ScoreBoard";
import QuestionCard from "./QuestionCard";
import ResultScreen from "./ResultScreen";
import StatusMessage from "./StatusMessage";

const TOTAL = 5;

export default function Quiz() {
  const [round, setRound] = useState(0); // bump to load a fresh set of questions
  const [status, setStatus] = useState("loading"); // "loading" | "error" | "ready"
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null); // answer index clicked for the current question
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Load questions from Open Trivia DB whenever a new round starts.
  useEffect(() => {
    let ignore = false;
    getFilmQuestions(round)
      .then((qs) => {
        if (ignore) return;
        setQuestions(qs);
        setStatus("ready");
      })
      .catch((err) => {
        if (ignore) return;
        // fetch() throws a TypeError when the network is down or the site is unreachable.
        setError(
          err instanceof TypeError
            ? "Check your internet connection."
            : err.message || "Could not reach Open Trivia DB."
        );
        setStatus("error");
      });
    return () => {
      ignore = true;
    };
  }, [round]);

  function resetGame() {
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  function loadNewRound() {
    resetGame();
    setQuestions([]);
    setStatus("loading");
    setRound((r) => r + 1);
  }

  function playOffline() {
    resetGame();
    setQuestions(OFFLINE_QUESTIONS);
    setStatus("ready");
  }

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

  let body;
  if (status === "loading") {
    body = <StatusMessage>🎞️ Loading questions from Open Trivia DB…</StatusMessage>;
  } else if (status === "error") {
    body = (
      <StatusMessage
        tone="error"
        actions={[
          { label: "Try again", onClick: loadNewRound },
          { label: "Play offline questions", onClick: playOffline, secondary: true },
        ]}
      >
        Couldn&apos;t load questions. {error}
      </StatusMessage>
    );
  } else if (finished) {
    body = <ResultScreen score={score} total={questions.length} onRestart={loadNewRound} />;
  } else {
    body = (
      <QuestionCard
        question={questions[current]}
        number={current + 1}
        total={questions.length}
        selected={selected}
        onSelect={handleSelect}
        onNext={handleNext}
        isLast={current === questions.length - 1}
      />
    );
  }

  return (
    <>
      <header className="page-header">
        <h1>🎬 Film Trivia</h1>
        <ScoreBoard score={score} total={questions.length || TOTAL} />
      </header>
      {body}
      <p className="credit">
        Questions from{" "}
        <a href="https://opentdb.com" target="_blank" rel="noreferrer">
          Open Trivia DB
        </a>{" "}
        (CC BY-SA 4.0)
      </p>
    </>
  );
}
