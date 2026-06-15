import { useContext, useState, useEffect } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { formatDateTime } from "../utils/formatters";
import { Spinner, EmptyState } from "../components/Loading";
import { useToast } from "../context/ToastContext";

export default function HistoryDashboard() {
  const { user, setUser } = useContext(SettingsContext);
  const { addToast } = useToast();

  const [history, setHistory] = useState([]);
  const [snapshots, setSnapshots] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingSnaps, setLoadingSnaps] = useState(true);

  useEffect(() => {
    if (!user?.token || !user?.id) return;
    
    // Fetch History
    fetch(`/api/history/settings/${user.id}`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(d => setHistory(d))
      .catch(() => addToast("Failed to load settings history", "error"))
      .finally(() => setLoadingHistory(false));

    // Fetch Snapshots
    fetch(`/api/history/snapshots/${user.id}`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(d => setSnapshots(d))
      .catch(() => {})
      .finally(() => setLoadingSnaps(false));
  }, [user]);

  const requestRollback = async (snapshotId) => {
    try {
      const res = await fetch(`/api/history/rollback/${snapshotId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      // Actually apply the restored snapshot to the live settings.
      // setUser persists to the backend and re-applies theme/accent/font instantly.
      if (data && data.snapshot && typeof data.snapshot === "object") {
        setUser({ ...user, ...data.snapshot });
      }
      addToast("Rollback applied successfully!", "success");
      // Hard refresh to reload settings
      setTimeout(() => window.location.reload(), 1500);
    } catch {
      addToast("Rollback failed", "error");
    }
  };

  const createSnapshot = async () => {
    try {
      const currentConfig = {
        theme: user.theme,
        language: user.language,
        dateFormat: user.dateFormat,
        timeFormat: user.timeFormat,
        fontSize: user.fontSize,
        density: user.density,
        privateAccount: user.privateAccount,
        showEmail: user.showEmail,
        autoSave: user.autoSave,
        performanceMode: user.performanceMode,
      };

      const res = await fetch(`/api/history/snapshots`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}` 
        },
        body: JSON.stringify({ userId: user.id, snapshot: currentConfig })
      });
      if (!res.ok) throw new Error();
      const newSnap = await res.json();
      setSnapshots([newSnap, ...snapshots]);
      addToast("Configuration snapshot created!", "success");
    } catch {
      addToast("Failed to create snapshot", "error");
    }
  };

  return (
    <div>
      <div className="section-header" style={{ marginBottom: 20 }}>
        <h2>Configuration History</h2>
        <button className="btn-primary" onClick={createSnapshot}>Create Snapshot</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
        
        {/* Settings History Timeline */}
        <div className="card" style={{ maxHeight: 600, overflowY: "auto" }}>
          <div className="settings-section-title">Change History</div>
          {loadingHistory ? <div style={{ padding: 20, textAlign: "center" }}><Spinner /></div> : null}
          {!loadingHistory && history.length === 0 ? (
            <EmptyState icon="📜" title="No Changes Yet" description="Your configuration history will appear here." />
          ) : (
            <div style={{ borderLeft: "2px solid var(--border)", marginLeft: 16, paddingLeft: 20, marginTop: 20 }}>
              {history.map(h => (
                <div key={h._id} style={{ position: "relative", marginBottom: 20 }}>
                  <div style={{ position: "absolute", left: -26, top: 4, width: 10, height: 10, background: "var(--accent)", borderRadius: "50%" }} />
                  <div style={{ fontWeight: 600 }}>{h.settingKey.replace(/([A-Z])/g, ' $1').trim()} Updated</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--muted)", margin: "4px 0" }}>
                    {formatDateTime(h.timestamp, user.dateFormat, user.timeFormat)}
                  </div>
                  <div style={{ background: "rgba(255,255,255,0.05)", padding: "8px 12px", borderRadius: "var(--radius-sm)", fontSize: "0.9rem" }}>
                    <span style={{ color: "#ef4444", textDecoration: "line-through" }}>{String(h.oldValue || "none")}</span>
                    <span style={{ margin: "0 8px" }}>→</span>
                    <span style={{ color: "#10b981", fontWeight: 600 }}>{String(h.newValue || "none")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Version Snapshots */}
        <div className="card">
          <div className="settings-section-title">Version Snapshots</div>
          <p className="field-hint">Restore your settings to a previous state.</p>
          {loadingSnaps ? <div style={{ padding: 20, textAlign: "center" }}><Spinner /></div> : null}
          {!loadingSnaps && snapshots.length === 0 ? (
            <div style={{ textAlign: "center", padding: 20, color: "var(--muted)" }}>No snapshots.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {snapshots.map(s => (
                <div key={s._id} style={{ padding: 12, border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <div style={{ fontWeight: 600 }}>Version {s.version}</div>
                    <button className="btn-ghost" style={{ padding: "4px 8px", fontSize: "0.8rem", color: "var(--accent)" }} onClick={() => requestRollback(s._id)}>
                      Restore
                    </button>
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                    {formatDateTime(s.createdAt, user.dateFormat, user.timeFormat)}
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
