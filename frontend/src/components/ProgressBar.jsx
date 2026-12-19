// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
// Progress toward a sales goal, shown as a bar with dollar amounts and a percentage.
export function formatMoney(amount) {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export default function ProgressBar({ label, sales, goal }) {
  if (goal === null || goal === undefined) {
    return (
      <div className="progress-block">
        <div className="row spread">
          <strong>{label}</strong>
          <span className="muted">No goal set</span>
        </div>
        <p className="muted">{formatMoney(sales)} in sales so far</p>
      </div>
    );
  }

  const percent = goal > 0 ? Math.round((sales / goal) * 100) : 100;
  const width = Math.min(percent, 100);
  const reached = percent >= 100;

  return (
    <div className="progress-block">
      <div className="row spread">
        <strong>{label}</strong>
        <span className={reached ? 'success' : 'muted'}>{reached ? `Goal reached! ${percent}%` : `${percent}%`}</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={`${label} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={width}
      >
        <div className={`progress-fill ${reached ? 'reached' : ''}`} style={{ width: `${width}%` }} />
      </div>
      <p className="muted">
        {formatMoney(sales)} of {formatMoney(goal)}
      </p>
    </div>
  );
}
