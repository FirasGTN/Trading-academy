import { toPercent } from "../utils/format";

const ProgressBar = ({ value = 0 }) => (
  <div>
    <div className="mb-2 flex items-center justify-between text-xs text-brand-muted">
      <span>Progress</span>
      <span>{toPercent(value)}</span>
    </div>
    <div className="h-2 w-full rounded-full bg-slate-800">
      <div
        className="h-full rounded-full bg-gradient-to-r from-brand-emerald to-brand-gold transition-all duration-500"
        style={{ width: toPercent(value) }}
      />
    </div>
  </div>
);

export default ProgressBar;
