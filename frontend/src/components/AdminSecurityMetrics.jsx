import { useState, useEffect, useContext } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { Spinner } from "./Loading";

export default function AdminSecurityMetrics() {
  const { user } = useContext(SettingsContext);
  const { addToast } = useToast();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.token) {
      fetch("/api/admin/security/metrics", {
        headers: { Authorization: `Bearer ${user.token}` }
      })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        setMetrics(data);
        setLoading(false);
      })
      .catch(() => {
        addToast("Failed to load security metrics", "error");
        setLoading(false);
      });
    }
  }, [user.token, addToast]);

  if (loading) return <div style={{ padding: 20 }}><Spinner /> Loading metrics...</div>;
  if (!metrics) return null;

  return (
    <div style={{ marginTop: 24 }}>
      <h3 style={{ marginBottom: 16 }}>Security Analytics</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
        
        <div className="card" style={{ padding: 16, background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.3)" }}>
          <div style={{ color: "var(--muted)", fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase" }}>Success Rate</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#10b981" }}>{metrics.loginSuccessRate}%</div>
        </div>

        <div className="card" style={{ padding: 16, background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.3)" }}>
          <div style={{ color: "var(--muted)", fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase" }}>Failed Logins</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#ef4444" }}>{metrics.failedLogins}</div>
        </div>

        <div className="card" style={{ padding: 16, background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.3)" }}>
          <div style={{ color: "var(--muted)", fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase" }}>Locked Accounts</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#f59e0b" }}>{metrics.lockedAccounts}</div>
        </div>

        <div className="card" style={{ padding: 16, background: "rgba(59, 130, 246, 0.1)", border: "1px solid rgba(59, 130, 246, 0.3)" }}>
          <div style={{ color: "var(--muted)", fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase" }}>Active Sessions</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#3b82f6" }}>{metrics.activeSessions}</div>
        </div>

      </div>
    </div>
  );
}
