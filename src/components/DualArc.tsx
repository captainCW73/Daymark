type DualArcProps = {
  focusElapsed: number;
  dayElapsed: number;
  compact?: boolean;
  focusEndLabel?: string;
  dayEndLabel?: string;
};

const clamp = (value: number) => Math.max(0, Math.min(100, value));

export function DualArc({ focusElapsed, dayElapsed, compact = false, focusEndLabel = "5:00 PM", dayEndLabel = "10:00 PM" }: DualArcProps) {
  const focus = clamp(focusElapsed);
  const day = clamp(dayElapsed);
  if (compact) {
    return (
      <div className="dual-arc dual-arc--compact" aria-hidden="true">
        <svg viewBox="0 0 220 112" role="presentation">
          <path className="dual-arc__track dual-arc__track--day" pathLength="100" d="M 20 98 A 92 92 0 0 1 204 98" />
          <path className="dual-arc__value dual-arc__value--day" pathLength="100" strokeDasharray={`${day} ${100 - day}`} d="M 20 98 A 92 92 0 0 1 204 98" />
          <path className="dual-arc__warning" pathLength="100" strokeDasharray="18 82" strokeDashoffset="-82" d="M 20 98 A 92 92 0 0 1 204 98" />
          <path className="dual-arc__track dual-arc__track--focus" pathLength="100" d="M 42 98 A 70 70 0 0 1 182 98" />
          <path className="dual-arc__value dual-arc__value--focus" pathLength="100" strokeDasharray={`${focus} ${100 - focus}`} d="M 42 98 A 70 70 0 0 1 182 98" />
        </svg>
      </div>
    );
  }
  return (
    <div className="dual-arc" aria-hidden="true">
      <svg viewBox="0 0 420 620" role="presentation">
        <path className="dual-arc__track dual-arc__track--day" pathLength="100" d="M 86 54 A 260 260 0 1 1 85 566" />
        <path
          className="dual-arc__value dual-arc__value--day"
          pathLength="100"
          strokeDasharray={`${day} ${100 - day}`}
          d="M 86 54 A 260 260 0 1 1 85 566"
        />
        <path className="dual-arc__warning" pathLength="100" strokeDasharray="18 82" strokeDashoffset="-82" d="M 86 54 A 260 260 0 1 1 85 566" />
        <path className="dual-arc__ticks" pathLength="100" d="M 108 76 A 232 232 0 1 1 107 544" />
        <path className="dual-arc__track dual-arc__track--focus" pathLength="100" d="M 107 92 A 218 218 0 1 1 106 528" />
        <path
          className="dual-arc__value dual-arc__value--focus"
          pathLength="100"
          strokeDasharray={`${focus} ${100 - focus}`}
          d="M 107 92 A 218 218 0 1 1 106 528"
        />
      </svg>
      <div className="dual-arc__ends">
        <span><strong>{focusEndLabel}</strong>FOCUS ENDS</span>
        <span><strong>{dayEndLabel}</strong>DAY ENDS</span>
      </div>
    </div>
  );
}
