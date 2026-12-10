// Always-visible score bar at the top of the page.
export default function ScoreBoard({ t, score, total }) {
  return (
    <div className="scoreboard" aria-live="polite">
      <span>{t.score}</span>
      <strong>
        {score} / {total}
      </strong>
    </div>
  );
}
