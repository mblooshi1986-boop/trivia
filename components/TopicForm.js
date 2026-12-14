"use client";

import { useState } from "react";

// AI mode start screen: the player types any topic and taps "Quiz me".
export default function TopicForm({ t, initialTopic = "", onSubmit }) {
  const [topic, setTopic] = useState(initialTopic);
  const trimmed = topic.trim();

  function handleSubmit(e) {
    e.preventDefault();
    if (trimmed) onSubmit(trimmed);
  }

  return (
    <form className="topic-form" onSubmit={handleSubmit}>
      <label htmlFor="topic">{t.topicLabel}</label>
      <div className="topic-row">
        <input
          id="topic"
          type="text"
          value={topic}
          maxLength={80}
          placeholder={t.topicPlaceholder}
          onChange={(e) => setTopic(e.target.value)}
          autoFocus
        />
        <button type="submit" className="btn primary" disabled={!trimmed}>
          {t.quizMe}
        </button>
      </div>
      {/* One-tap topics: go straight into a game, no typing. */}
      <div className="topic-chips">
        {t.quickTopics.map((quick) => (
          <button key={quick} type="button" className="topic-chip" onClick={() => onSubmit(quick.replace(/^\S+\s+/, ""))}>
            {quick}
          </button>
        ))}
      </div>
    </form>
  );
}
