import { useEffect, useState, useContext } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { SkeletonStatCard } from "./Loading";

const ICONS = {
  totalUsers: "👥",
  totalSettings: "⚙",
  totalConfigurationGroups: "🔧",
  totalLogins: "🔐",
};

const LABELS = {
  totalUsers: "Total Users",
  totalSettings: "Settings Rows",
  totalConfigurationGroups: "Config Groups",
  totalLogins: "Total Logins",
};

export default function AdminStats() {
  const { user } = useContext(SettingsContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.token) return;
    setLoading(true);
    fetch("/api/admin/stats", {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d) setStats(d); })
      .catch(() => {})
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.token]);

  if (loading) {
    return (
      <>
        {["a", "b", "c", "d"].map(k => <SkeletonStatCard key={k} />)}
      </>
    );
  }

  if (!stats) return null;

  return (
    <>
      {Object.keys(LABELS).map(key => (
        <div key={key} className="stat-card">
          <span className="stat-icon" aria-hidden="true">{ICONS[key]}</span>
          <div className="stat-num">{stats[key] ?? "—"}</div>
          <div className="stat-label">{LABELS[key]}</div>
        </div>
      ))}
    </>
  );
}
