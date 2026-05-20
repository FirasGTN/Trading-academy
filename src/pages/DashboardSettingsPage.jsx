import { useState } from "react";

const DashboardSettingsPage = () => {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(false);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Settings</h1>
        <p className="mt-2 text-sm text-brand-muted">Adjust your learning and notification preferences.</p>
      </div>

      <div className="glass-card space-y-4 rounded-2xl p-6">
        <label className="flex items-center justify-between rounded-xl border border-brand-border bg-white/5 p-4">
          <span className="text-sm">Email notifications for new lessons</span>
          <input
            type="checkbox"
            checked={emailAlerts}
            onChange={(event) => setEmailAlerts(event.target.checked)}
            className="h-4 w-4 accent-brand-emerald"
          />
        </label>

        <label className="flex items-center justify-between rounded-xl border border-brand-border bg-white/5 p-4">
          <span className="text-sm">Weekly trading performance report</span>
          <input
            type="checkbox"
            checked={weeklyReports}
            onChange={(event) => setWeeklyReports(event.target.checked)}
            className="h-4 w-4 accent-brand-emerald"
          />
        </label>
      </div>
    </section>
  );
};

export default DashboardSettingsPage;
