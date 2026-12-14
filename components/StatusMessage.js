// A centered message for loading and error states, with optional buttons
// and an optional small note (e.g. the error's status code).
export default function StatusMessage({ children, tone = "info", actions = [], note }) {
  return (
    <section className={`status ${tone}`} role={tone === "error" ? "alert" : "status"}>
      <p>{children}</p>
      {actions.length > 0 && (
        <div className="status-actions">
          {actions.map((action) => (
            <button
              key={action.label}
              className={`btn ${action.secondary ? "secondary" : "primary"}`}
              onClick={action.onClick}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
      {note && <small className="status-note">{note}</small>}
    </section>
  );
}
