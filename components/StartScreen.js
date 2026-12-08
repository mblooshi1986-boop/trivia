export default function StartScreen({ best, total, onStart }) {
  return (
    <section className="screen">
      <h1>Trivia Quiz</h1>
      <p className="subtitle">{total} questions. 15 seconds each. How much do you know?</p>
      <p className="best">{best !== null ? `Best score: ${best} / ${total}` : ""}</p>
      <button className="btn primary" onClick={onStart}>
        Start
      </button>
    </section>
  );
}
