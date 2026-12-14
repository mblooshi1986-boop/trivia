// Tabs to choose between Tuesday's live questions and the AI mode.
export default function ModeSwitch({ t, mode, onChange }) {
  const modes = [
    { id: "live", label: t.modeLive },
    { id: "ai", label: t.modeAi },
  ];
  return (
    <div className="mode-switch" role="tablist">
      {modes.map((m) => (
        <button
          key={m.id}
          role="tab"
          aria-selected={mode === m.id}
          className={`mode-btn ${mode === m.id ? "active" : ""}`}
          onClick={() => onChange(m.id)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
