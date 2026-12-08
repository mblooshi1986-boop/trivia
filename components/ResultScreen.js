function message(score, total) {
  const pct = score / total;
  if (pct === 1) return "Perfect score! 🏆";
  if (pct >= 0.7) return "Great job! 🎉";
  if (pct >= 0.4) return "Not bad, keep practicing! 👍";
  return "Better luck next time! 💪";
}

export default function ResultScreen({ score, total, onRestart }) {
  return (
    <section className="screen">
      <h1>Done!</h1>
      <p className="final-score">
        {score} / {total}
      </p>
      <p className="subtitle">{message(score, total)}</p>
      <button className="btn primary" onClick={onRestart}>
        Play again
      </button>
    </section>
  );
}
