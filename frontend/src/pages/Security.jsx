import { useContext, useState, useEffect } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { getTexts } from "../utils/lang";
import { useToast } from "../context/ToastContext";
import { Spinner } from "../components/Loading";
import { formatDateTime } from "../utils/formatters";

export default function Security() {
  const { user } = useContext(SettingsContext);
  const t = getTexts(user?.language);
  const { addToast } = useToast();

  const [sessions, setSessions] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.token) {
      fetchSecurityData();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchSecurityData = async () => {
    try {
      const headers = { Authorization: `Bearer ${user.token}` };
      const [sessRes, logsRes] = await Promise.all([
        fetch(`/api/security/users/${user.id}/sessions`, { headers }),
        fetch(`/api/security/users/${user.id}/logs`, { headers })
      ]);
      
      if (sessRes.ok) setSessions(await sessRes.json());
      if (logsRes.ok) setLogs(await logsRes.json());
    } catch {
      addToast("Failed to fetch security data", "error");
    } finally {
      setLoading(false);
    }
  };

  const revokeSession = async (sessionId) => {
    try {
      const headers = { Authorization: `Bearer ${user.token}` };
      const res = await fetch(`/api/security/users/${user.id}/sessions/${sessionId}`, {
        method: "DELETE",
        headers
      });
      if (res.ok) {
        setSessions(sessions.filter(s => s.id !== sessionId));
        addToast("Session revoked successfully", "success");
        fetchSecurityData(); // Refresh logs
      } else {
        throw new Error("Failed to revoke");
      }
    } catch {
      addToast("Failed to revoke session", "error");
    }
  };

  // Calculate Security Score
  const calculateScore = () => {
    let score = 50;
    if (sessions.length <= 3) score += 20; // Fewer active sessions is safer
    
    const recentPasswordChange = logs.find(l => l.eventType === "password_change" && new Date(l.createdAt) > new Date(Date.now() - 30*24*60*60*1000));
    if (recentPasswordChange) score += 15;
    
    const failedLogins = logs.filter(l => l.eventType === "login_failed").length;
    score -= (failedLogins * 5); // penalize
    
    if (score > 100) score = 100;
    if (score < 10) score = 10;
    return score;
  };

  const getEventIcon = (type) => {
    switch (type) {
      case "login": return "✅";
      case "login_failed": return "❌";
      case "password_change": return "🔑";
      case "logout_all_sessions": return "🛑";
      case "session_revoked": return "🗑️";
      case "lockout": return "🚫";
      case "registration": return "🎉";
      default: return "ℹ️";
    }
  };

  const formatEventName = (type) => {
    return type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  if (loading) {
    return <div style={{ padding: 40, textAlign: "center" }}><Spinner /> Loading security metrics...</div>;
  }

  const score = calculateScore();

  return (
    <div className="card">
      <div className="section-header">
        <h3>{t.securitySettings || "Security Dashboard"}</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: "0.9rem", color: "var(--muted)", fontWeight: 600 }}>Security Score</div>
          <div style={{ 
            background: score > 80 ? "rgba(16, 185, 129, 0.2)" : score > 50 ? "rgba(245, 158, 11, 0.2)" : "rgba(239, 68, 68, 0.2)",
            color: score > 80 ? "#10b981" : score > 50 ? "#f59e0b" : "#ef4444",
            padding: "6px 12px", 
            borderRadius: "20px", 
            fontWeight: 700 
          }}>
            {score}/100
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Active Sessions Manager</div>
        <p className="field-hint" style={{ marginBottom: 16 }}>Manage devices currently logged into your account.</p>
        
        {sessions.length === 0 ? (
          <div style={{ textAlign: "center", padding: "20px", color: "var(--muted)", fontSize: "0.9rem" }}>No active sessions found.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {sessions.map(s => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 16, background: "rgba(255,255,255,0.03)", borderRadius: "var(--radius-md)", border: "1px solid var(--border)" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: 4 }}>{s.deviceInfo || "Unknown Device"}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                    Started: {formatDateTime(s.createdAt, user.dateFormat, user.timeFormat)} <br/>
                    {user.token === s.sessionToken && <span style={{ color: "#10b981", fontWeight: 600 }}>Current Session</span>}
                  </div>
                </div>
                {user.token !== s.sessionToken && (
                  <button className="btn-ghost" style={{ color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)" }} onClick={() => revokeSession(s.id)}>
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="settings-section" style={{ marginBottom: 0 }}>
        <div className="settings-section-title">Login History Timeline</div>
        <p className="field-hint" style={{ marginBottom: 16 }}>Review recent activity on your account.</p>
        
        <div style={{ maxHeight: 300, overflowY: "auto", paddingRight: 8 }}>
          {logs.length === 0 ? (
            <div style={{ textAlign: "center", padding: "20px", color: "var(--muted)" }}>No security events recorded.</div>
          ) : (
            <div style={{ borderLeft: "2px solid var(--border)", marginLeft: 16, paddingLeft: 20 }}>
              {logs.map(log => (
                <div key={log.id} style={{ position: "relative", marginBottom: 20 }}>
                  <div style={{ 
                    position: "absolute", left: -33, top: 0, width: 24, height: 24, 
                    background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem"
                  }}>
                    {getEventIcon(log.eventType)}
                  </div>
                  <div style={{ fontWeight: 600, color: log.eventType.includes("failed") || log.eventType === "lockout" ? "#ef4444" : "var(--text)" }}>
                    {formatEventName(log.eventType)}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: 4 }}>
                    {formatDateTime(log.createdAt, user.dateFormat, user.timeFormat)} • IP: {log.ipAddress}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: 2 }}>
                    {log.userAgent}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
