import { useEffect, useState, useContext } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { EmptyState } from "./Loading";
import { formatDateTime } from "../utils/formatters";

const DOT_CLASS = {
  login: "login",
  logout_all_sessions: "logout",
  password_change: "password",
  registration: "registration",
};

export default function RecentActivity() {
  const { user } = useContext(SettingsContext);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.token) return;
    setLoading(true);
    fetch("/api/admin/activity?limit=20", {
      headers: { Authorization: `Bearer ${user.token}` },
    })
      .then(r => r.ok ? r.json() : [])
      .then(d => setLogs(Array.isArray(d) ? d : []))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.token]);

  return (
    <div className="card">
      <h3>Security Log</h3>

      {loading && (
        <div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="activity-item">
              <div className="skeleton" style={{ width: 10, height: 10, borderRadius: "50%", flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton skeleton-line medium" />
                <div className="skeleton skeleton-line short" style={{ marginTop: 6, height: 12 }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && logs.length === 0 && (
        <EmptyState icon="🔍" title="No Activity Yet" description="Security events will appear here as users interact with the system." />
      )}

      {!loading && logs.length > 0 && (
        <div style={{ maxHeight: 420, overflowY: "auto" }}>
          {logs.map(l => (
            <div key={l.id} className="activity-item">
              <div className={`activity-dot ${DOT_CLASS[l.eventType] || "default"}`} />
              <div className="activity-content">
                <div className="event-type">{(l.eventType || "event").replace(/_/g, " ")}</div>
                <div className="event-email">{l.userEmail || "Unknown user"}</div>
                <div className="event-time">
                  {formatDateTime(l.createdAt, user.dateFormat, user.timeFormat)} · {l.ipAddress}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
