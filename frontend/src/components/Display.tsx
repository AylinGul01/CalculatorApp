interface DisplayProps {
  value: string;
  error: string | null;
  isLoading: boolean;
}

export function Display({ value, error, isLoading }: DisplayProps) {
  return (
    <div className="display" data-testid="display">
      <div className="display__status" aria-live="polite">
        {isLoading ? "calculating…" : error ?? "\u00A0"}
      </div>
      <div className={`display__value ${error ? "display__value--error" : ""}`}>{value}</div>
    </div>
  );
}
