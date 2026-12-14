"use client";

import { useEffect, useRef, useState } from "react";
import { getFilmQuestions } from "@/lib/opentdb";
import { STRINGS } from "@/lib/i18n";
import { QUESTIONS as OFFLINE_QUESTIONS } from "@/data/questions";
import ScoreBoard from "./ScoreBoard";
import QuestionCard from "./QuestionCard";
import ResultScreen from "./ResultScreen";
import StatusMessage from "./StatusMessage";
import ModeSwitch from "./ModeSwitch";
import TopicForm from "./TopicForm";

const TOTAL = 5;

// Arabic mode only uses the offline questions, which carry Arabic text.
function toArabic(q) {
  return {
    category: STRINGS.ar.category,
    question: q.question_ar,
    answers: q.answers_ar,
    correct: q.correct,
  };
}

export default function Quiz() {
  const [lang, setLang] = useState("en"); // "en" | "ar"
  const [round, setRound] = useState(0); // bump to load a fresh set of questions
  const [status, setStatus] = useState("loading"); // "loading" | "error" | "ready"
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null); // answer index clicked for the current question
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  // AI mode
  const [mode, setMode] = useState("live"); // "live" | "ai"
  const [topic, setTopic] = useState("");
  const [errorCode, setErrorCode] = useState(null);
  const [aiModel, setAiModel] = useState("");
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const aiRequest = useRef(0); // lets us ignore an AI answer the player no longer wants

  const t = STRINGS[lang];
  // AI questions are already written in the chosen language.
  const shown = mode === "live" && lang === "ar" ? questions.map(toArabic) : questions;

  // Load questions from Open Trivia DB whenever a new round starts.
  useEffect(() => {
    let ignore = false;
    getFilmQuestions(round)
      .then((qs) => {
        if (ignore || modeRef.current !== "live") return;
        setQuestions(qs);
        setStatus("ready");
      })
      .catch((err) => {
        if (ignore || modeRef.current !== "live") return;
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

  // Arabic only has offline questions, so "Play again" stays offline in Arabic.
  function restart() {
    if (lang === "ar") playOffline();
    else loadNewRound();
  }

  function switchLanguage(next) {
    if (next === lang) return;
    setLang(next);
    if (mode === "ai") {
      // The AI writes in the chosen language, so go back to the topic box.
      showTopicForm();
    } else if (next === "ar") playOffline();
    else loadNewRound();
  }

  // ---------- AI mode ----------

  function showTopicForm() {
    aiRequest.current++; // forget any answer still on its way
    resetGame();
    setQuestions([]);
    setStatus("pick");
  }

  async function askAi(newTopic) {
    const requestId = ++aiRequest.current;
    setTopic(newTopic);
    resetGame();
    setQuestions([]);
    setStatus("loading");
    try {
      const res = await fetch("/api/ai-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: newTopic, language: lang === "ar" ? "Arabic" : "English" }),
      });
      const data = await res.json().catch(() => ({}));
      if (requestId !== aiRequest.current) return;
      if (!res.ok || !Array.isArray(data.questions)) {
        setErrorCode(data.status || res.status);
        setStatus("error");
        return;
      }
      setQuestions(data.questions);
      setAiModel(data.model || "");
      setStatus("ready");
    } catch {
      if (requestId !== aiRequest.current) return;
      setErrorCode(503); // our own server couldn't be reached
      setStatus("error");
    }
  }

  function switchMode(next) {
    if (next === mode) return;
    setMode(next);
    modeRef.current = next;
    if (next === "ai") showTopicForm();
    else {
      aiRequest.current++;
      restart(); // back to Tuesday's live questions, exactly as before
    }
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
  if (mode === "ai" && status === "pick") {
    body = <TopicForm key={lang} t={t} initialTopic={topic} onSubmit={askAi} />;
  } else if (mode === "ai" && status === "loading") {
    body = <StatusMessage>{t.aiLoading(topic)}</StatusMessage>;
  } else if (mode === "ai" && status === "error") {
    body = (
      <StatusMessage
        tone="error"
        actions={[
          { label: t.tryAgain, onClick: () => askAi(topic) },
          { label: t.changeTopic, onClick: showTopicForm, secondary: true },
        ]}
        note={t.errorCode(errorCode)}
      >
        {t.aiCouldntLoad} {t.aiErrors[errorCode] ?? t.aiErrors.default}
      </StatusMessage>
    );
  } else if (status === "loading") {
    body = <StatusMessage>{t.loading}</StatusMessage>;
  } else if (status === "error") {
    body = (
      <StatusMessage
        tone="error"
        actions={[
          { label: t.tryAgain, onClick: loadNewRound },
          { label: t.playOffline, onClick: playOffline, secondary: true },
        ]}
      >
        {t.couldntLoad} {error}
      </StatusMessage>
    );
  } else if (finished) {
    body = (
      <ResultScreen
        t={t}
        score={score}
        total={shown.length}
        onRestart={mode === "ai" ? showTopicForm : restart}
      />
    );
  } else {
    body = (
      <QuestionCard
        t={t}
        question={shown[current]}
        number={current + 1}
        total={shown.length}
        selected={selected}
        onSelect={handleSelect}
        onNext={handleNext}
        isLast={current === shown.length - 1}
      />
    );
  }

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
      <div className="lang-switch" role="group" aria-label={t.languageLabel}>
        {["en", "ar"].map((code) => (
          <button
            key={code}
            className={`lang-btn ${lang === code ? "active" : ""}`}
            aria-pressed={lang === code}
            onClick={() => switchLanguage(code)}
          >
            {code === "en" ? STRINGS.en.english : STRINGS.ar.arabic}
          </button>
        ))}
      </div>
      <ModeSwitch t={t} mode={mode} onChange={switchMode} />
      <header className="page-header">
        <h1>{t.title}</h1>
        <ScoreBoard t={t} score={score} total={shown.length || TOTAL} />
      </header>
      {body}
      {mode === "ai" && status === "ready" && (
        <p className="credit">{t.aiCredit(aiModel.split("/").pop().replace(":free", ""))}</p>
      )}
      {mode === "live" && lang === "en" && (
        <p className="credit">
          {t.credit}{" "}
          <a href="https://opentdb.com" target="_blank" rel="noreferrer">
            Open Trivia DB
          </a>{" "}
          {t.creditLicense}
        </p>
      )}
    </div>
  );
}
