import { useEffect, useState, useContext } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { formatDateTime } from "../utils/formatters";
import { Spinner, EmptyState } from "./Loading";

export default function AdminAudit() {
  const { user } = useContext(SettingsContext);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.token) return;
    fetch("/api/history/audit", { headers: { Authorization: `Bearer ${user.token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(d => setAuditLogs(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div style={{ padding: 40, textAlign: "center" }}><Spinner /></div>;

  if (auditLogs.length === 0) return (
    <div className="card">
      <EmptyState icon="🏛" title="No Audit Logs" description="Admin configuration changes will appear here." />
    </div>
  );

  return (
    <div className="card" style={{ maxHeight: 600, overflowY: "auto" }}>
      <h3>System Audit Trail</h3>
      <table className="users-table" style={{ width: "100%", marginTop: 16 }}>
        <thead>
          <tr>
            <th>Admin ID</th>
            <th>Setting Key</th>
            <th>Old Value</th>
            <th>New Value</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {auditLogs.map(log => (
            <tr key={log._id}>
              <td>{log.adminId}</td>
              <td style={{ fontWeight: 600 }}>{log.settingKey}</td>
              <td style={{ color: "#ef4444" }}>{String(log.oldValue || "none")}</td>
              <td style={{ color: "#10b981", fontWeight: 600 }}>{String(log.newValue || "none")}</td>
              <td style={{ color: "var(--muted)" }}>{formatDateTime(log.timestamp, user.dateFormat, user.timeFormat)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
