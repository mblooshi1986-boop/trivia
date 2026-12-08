function message(score, total) {
  if (score === total) return "Perfect score! You're a film buff 🏆";
  if (score >= total * 0.6) return "Great job! 🎬";
  if (score > 0) return "Not bad, keep watching! 🍿";
  return "Better luck next time! 💪";
}

export default function ResultScreen({ score, total, onRestart }) {
  return (
    <section className="result">
      <h2>Quiz complete!</h2>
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
