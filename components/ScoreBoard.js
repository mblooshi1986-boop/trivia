// Always-visible score bar at the top of the page.
export default function ScoreBoard({ score, total }) {
  return (
    <div className="scoreboard" aria-live="polite">
      <span>Score</span>
      <strong>
        {score} / {total}
      </strong>
    </div>
  );
}
