import { useContext, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { SettingsContext } from "../context/SettingsContext";
import { getTexts } from "../utils/lang";
import { PageSpinner, EmptyState } from "../components/Loading";
import { SkeletonStatCard } from "../components/Loading";
import { formatDateTime, formatDate, formatTime } from "../utils/formatters";

const EVENT_ICONS = {
  login: "🟢", logout_all_sessions: "🟡", password_change: "🔴", registration: "🔵",
};

function StatCard({ icon, value, label, loading }) {
  if (loading) return <SkeletonStatCard />;
  return (
    <div className="stat-card">
      <span className="stat-icon" aria-hidden="true">{icon}</span>
      <div className="stat-num">{value ?? "—"}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function RecentActivityFeed({ activities, loading, user }) {
  if (loading) return (
    <div className="card">
      <h3>Recent Activity</h3>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="activity-item">
          <div className="skeleton skeleton-avatar" />
          <div style={{ flex: 1 }}>
            <div className="skeleton skeleton-line medium" />
            <div className="skeleton skeleton-line short" style={{ marginTop: 6 }} />
          </div>
        </div>
      ))}
    </div>
  );

  if (!activities.length) return (
    <div className="card">
      <h3>Recent Activity</h3>
      <EmptyState icon="📊" title="No Recent Activity" description="Activity will appear here as users interact with the system." />
    </div>
  );

  return (
    <div className="card">
      <h3>Recent Activity</h3>
      <div style={{ maxHeight: 360, overflowY: "auto" }}>
        {activities.map(a => (
          <div key={a.id} className="activity-item">
            <div className={`activity-dot ${a.eventType?.replace("_", "") || "default"}`} />
            <div className="activity-content">
              <div className="event-type">{(a.eventType || "event").replace(/_/g, " ")}</div>
              <div className="event-email">{a.userEmail || "Unknown user"}</div>
              <div className="event-time">{formatDateTime(a.createdAt, user?.dateFormat, user?.timeFormat)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useContext(SettingsContext);
  const t = getTexts(user?.language);

  const [time, setTime] = useState(new Date());
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingActivity, setLoadingActivity] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch admin stats if admin
  useEffect(() => {
    if (!user?.token || user?.role !== "ROLE_ADMIN") return;
    const t = setTimeout(() => setLoadingStats(true), 0);
    fetch("/api/admin/stats", { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => { clearTimeout(t); return r.ok ? r.json() : null; })
      .then(d => { if (d) setStats(d); })
      .catch(() => {})
      .finally(() => setLoadingStats(false));
  }, [user?.token, user?.role]);

  // Fetch recent activity if admin
  useEffect(() => {
    if (!user?.token || user?.role !== "ROLE_ADMIN") return;
    const t = setTimeout(() => setLoadingActivity(true), 0);
    fetch("/api/admin/activity?limit=10", { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => { clearTimeout(t); return r.ok ? r.json() : []; })
      .then(d => setActivities(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoadingActivity(false));
  }, [user?.token, user?.role]);

  const initials = user?.name ? user.name.slice(0, 2).toUpperCase() : "U";

  const greeting = () => {
    const h = time.getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div>
      {/* Hero */}
      <div className="hero-card" style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          <div className="avatar-circle" aria-hidden="true">{initials}</div>
          <div>
            <div className="eyebrow" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span>{greeting()}</span>
              <span className={`badge badge-${user?.role === "ROLE_ADMIN" ? "admin" : "user"}`}>
                {user?.role === "ROLE_ADMIN" ? "Admin" : "User"}
              </span>
            </div>
            <h1>{t.welcome}, {user?.name} 👋</h1>
            <p className="hero-copy" style={{ margin: 0 }}>
              {formatDate(time.toISOString(), user?.dateFormat)}
              &nbsp;·&nbsp;
              {formatTime(time.toISOString(), user?.timeFormat)}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <NavLink to="/general" className="quick-action">
          <span className="qa-icon">⚙</span>
          <span className="qa-label">General</span>
        </NavLink>
        <NavLink to="/appearance" className="quick-action">
          <span className="qa-icon">🎨</span>
          <span className="qa-label">Appearance</span>
        </NavLink>
        <NavLink to="/security" className="quick-action">
          <span className="qa-icon">🛡</span>
          <span className="qa-label">Security</span>
        </NavLink>
        <NavLink to="/account" className="quick-action">
          <span className="qa-icon">👤</span>
          <span className="qa-label">Account</span>
        </NavLink>
        {user?.role === "ROLE_ADMIN" && (
          <NavLink to="/admin" className="quick-action">
            <span className="qa-icon">🏛</span>
            <span className="qa-label">Admin</span>
          </NavLink>
        )}
      </div>

      {/* Admin Stats */}
      {user?.role === "ROLE_ADMIN" && (
        <>
          <div className="stats-row" style={{ marginBottom: 28 }}>
            <StatCard icon="👥" value={stats?.totalUsers} label="Total Users" loading={loadingStats} />
            <StatCard icon="⚙" value={stats?.totalSettings} label="Total Settings" loading={loadingStats} />
            <StatCard icon="🔧" value={stats?.totalConfigurationGroups} label="Config Groups" loading={loadingStats} />
            <StatCard icon="🔐" value={stats?.totalLogins} label="Total Logins" loading={loadingStats} />
          </div>
          <RecentActivityFeed activities={activities} loading={loadingActivity} user={user} />
        </>
      )}

      {/* User Dashboard Cards */}
      {user?.role !== "ROLE_ADMIN" && (
        <div className="dashboard-grid">
          <div className="card dashboard-card">
            <div style={{ fontSize: "1.5rem", marginBottom: 8 }}>🎨</div>
            <h3>{t.theme}</h3>
            <div className="stat-val">{user?.theme || "Light"}</div>
          </div>
          <div className="card dashboard-card">
            <div style={{ fontSize: "1.5rem", marginBottom: 8 }}>🌍</div>
            <h3>{t.language}</h3>
            <div className="stat-val">{user?.language || "English"}</div>
          </div>
          <div className="card dashboard-card">
            <div style={{ fontSize: "1.5rem", marginBottom: 8 }}>🔒</div>
            <h3>{t.status}</h3>
            <div className="stat-val">{user?.privateAccount ? t.private : t.public}</div>
          </div>
          <div className="card dashboard-card">
            <div style={{ fontSize: "1.5rem", marginBottom: 8 }}>✉</div>
            <h3>{t.email}</h3>
            <p style={{ wordBreak: "break-all" }}>{user?.email}</p>
          </div>
        </div>
      )}
    </div>
  );
}