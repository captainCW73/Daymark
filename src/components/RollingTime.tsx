type RollingTimeProps = {
  value: string;
  size?: "hero" | "popup" | "compact";
};

export function RollingTime({ value, size = "hero" }: RollingTimeProps) {
  return (
    <div className={`rolling-time rolling-time--${size}`} aria-label={value}>
      {value.split("").map((character, index) =>
        character === ":" ? (
          <span className="rolling-time__separator" key={`separator-${index}`} aria-hidden="true">:</span>
        ) : (
          <span className="rolling-time__slot" key={`slot-${index}`} aria-hidden="true">
            <span className="rolling-time__digit" key={`${index}-${character}`}>{character}</span>
          </span>
        ),
      )}
    </div>
  );
}
