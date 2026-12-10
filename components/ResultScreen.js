function message(t, score, total) {
  const m = t.resultMessages;
  if (score === total) return m.perfect;
  if (score >= total * 0.6) return m.great;
  if (score > 0) return m.notBad;
  return m.better;
}

export default function ResultScreen({ t, score, total, onRestart }) {
  return (
    <section className="result">
      <h2>{t.quizComplete}</h2>
      <p className="final-score">
        {score} / {total}
      </p>
      <p className="subtitle">{message(t, score, total)}</p>
      <button className="btn primary" onClick={onRestart}>
        {t.playAgain}
      </button>
    </section>
  );
}
