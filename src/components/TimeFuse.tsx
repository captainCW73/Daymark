import { formatCompact } from "../domain/time";

type TimeFuseProps = {
  kind: "focus" | "day";
  elapsedPercent: number;
  remainingMs: number;
};

const SEGMENT_COUNT = 32;

export function TimeFuse({ kind, elapsedPercent, remainingMs }: TimeFuseProps) {
  const used = Math.max(0, Math.min(100, elapsedPercent));
  const left = 100 - used;
  const liveSegment = Math.min(SEGMENT_COUNT - 1, Math.floor(used / 100 * SEGMENT_COUNT));
  const label = `${Math.round(used)}% spent. ${formatCompact(remainingMs)} left.`;

  return (
    <div className={`time-fuse time-fuse--${kind}`} role="img" aria-label={label}>
      <div className="time-fuse__rail" aria-hidden="true">
        {Array.from({ length: SEGMENT_COUNT }, (_, index) => {
          const spent = index < liveSegment;
          const current = index === liveSegment;
          return <i className={`${spent ? "is-spent" : "is-left"} ${current ? "is-now" : ""}`} key={index} />;
        })}
        <span className="time-fuse__ember" style={{ insetInlineStart: `${used}%` }}><b /></span>
      </div>
      <div className="time-fuse__legend">
        <span><strong>{Math.round(used)}%</strong> spent</span>
        <span><strong>{Math.round(left)}%</strong> still yours · {formatCompact(remainingMs)}</span>
      </div>
    </div>
  );
}
