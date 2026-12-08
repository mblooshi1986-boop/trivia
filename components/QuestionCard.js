import AnswerButton from "./AnswerButton";

// Shows one question with its answer buttons, and feedback once answered.
// `selected` is the index the player clicked, or null if not answered yet.
export default function QuestionCard({ question, number, total, selected, onSelect, onNext, isLast }) {
  const answered = selected !== null;
  const gotItRight = answered && selected === question.correct;

  function statusFor(i) {
    if (!answered) return "idle";
    if (i === question.correct) return "correct";
    if (i === selected) return "wrong";
    return "neutral";
  }

  return (
    <section className="question-card">
      <p className="meta">
        <span className="category">{question.category}</span>
        <span>
          Question {number} of {total}
        </span>
      </p>
      <h2>{question.question}</h2>

      <div className="answers">
        {question.answers.map((answer, i) => (
          <AnswerButton key={answer} text={answer} status={statusFor(i)} onClick={() => onSelect(i)} />
        ))}
      </div>

      {answered && (
        <div className={`feedback ${gotItRight ? "right" : "wrong"}`} role="status">
          {gotItRight
            ? "✅ Correct!"
            : `❌ Wrong! The right answer is "${question.answers[question.correct]}".`}
        </div>
      )}

      {answered && (
        <button className="btn primary" onClick={onNext}>
          {isLast ? "See final score" : "Next question"}
        </button>
      )}
    </section>
  );
}
