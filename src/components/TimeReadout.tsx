import { formatDuration, formatTarget } from "../domain/time";
import { RollingTime } from "./RollingTime";

type TimeReadoutProps = {
  kind: "focus" | "day";
  remainingMs: number;
  target: Date;
  size?: "hero" | "popup" | "compact";
};

export function TimeReadout({ kind, remainingMs, target, size = "hero" }: TimeReadoutProps) {
  return (
    <section className={`time-readout time-readout--${kind}`} aria-label={`${kind} time remaining`}>
      <p className="time-readout__label">{kind.toUpperCase()} LEFT</p>
      <RollingTime value={formatDuration(remainingMs)} size={size} />
      <p className="time-readout__target">until {kind} ends at {formatTarget(target)}</p>
    </section>
  );
}
