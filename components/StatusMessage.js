// A centered message for loading and error states, with optional buttons.
export default function StatusMessage({ children, tone = "info", actions = [] }) {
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
    </section>
  );
}
