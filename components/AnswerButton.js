// One answer option. `status` controls how it looks:
//   "idle"    - not answered yet, clickable
//   "correct" - the right answer (shown green after any click)
//   "wrong"   - the answer the player picked, and it was wrong (red)
//   "neutral" - another option after answering (dimmed)
const ICONS = { correct: "✓", wrong: "✗" };

export default function AnswerButton({ text, status = "idle", onClick }) {
  return (
    <button
      className={`answer ${status}`}
      disabled={status !== "idle"}
      onClick={onClick}
    >
      <span>{text}</span>
      {ICONS[status] && <span className="answer-icon">{ICONS[status]}</span>}
    </button>
  );
}
