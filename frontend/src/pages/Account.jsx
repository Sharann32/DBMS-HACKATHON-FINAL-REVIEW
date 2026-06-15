import { useContext, useState, useEffect } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { getTexts } from "../utils/lang";
import { useToast } from "../context/ToastContext";
import { Spinner } from "../components/Loading";
import { formatDateTime } from "../utils/formatters";

export default function Account() {
  const { user, setUser, logout } = useContext(SettingsContext);
  const t = getTexts(user?.language);
  const { addToast } = useToast();

  const [newPass, setNewPass] = useState("");
  const [logs, setLogs] = useState([]);
  const [loadingPass, setLoadingPass] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);

  useEffect(() => {
    const all = JSON.parse(localStorage.getItem("securityLogs")) || [];
    setLogs(
      all.filter((l) => l.email === user.email).sort((a, b) => new Date(b.at) - new Date(a.at))
    );
  }, [user.email]);

  const calcStrength = (val) => {
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const label = score <= 1 ? "Weak" : score === 2 ? "Fair" : score === 3 ? "Good" : "Strong";
    return { score, label };
  };

  const strength = calcStrength(newPass);

  const pushLog = (event) => {
    const entry = { email: user.email, event, at: new Date().toISOString() };
    const all = JSON.parse(localStorage.getItem("securityLogs")) || [];
    all.push(entry);
    localStorage.setItem("securityLogs", JSON.stringify(all));
    setLogs((s) => [entry, ...s]);
  };

  const updatePassword = async () => {
    if (newPass.length < 8) {
      addToast("Password must be at least 8 characters", "warning");
      return;
    }
    setLoadingPass(true);

    const localUpdate = () => {
      let users = JSON.parse(localStorage.getItem("users")) || [];
      const updatedUsers = users.map((u) =>
        u.email === user.email ? { ...u, password: newPass } : u
      );
      localStorage.setItem("users", JSON.stringify(updatedUsers));
      setUser({ ...user, password: newPass });
      pushLog("password_changed");
      addToast("Password updated successfully", "success");
      setNewPass("");
    };

    if (user.id) {
      try {
        const headers = { "Content-Type": "application/json" };
        if (user.token) headers["Authorization"] = `Bearer ${user.token}`;
        const res = await fetch(`/api/users/${user.id}/password`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ password: newPass }),
        });
        if (!res.ok) throw new Error("Server password change failed");
        localUpdate();
      } catch {
        addToast("Could not change password on server", "error");
      } finally {
        setLoadingPass(false);
      }
    } else {
      localUpdate();
      setLoadingPass(false);
    }
  };

  const logoutAllSessions = async () => {
    setLoadingLogout(true);
    const localLogout = () => {
      localStorage.removeItem("userSessions");
      pushLog("logout_all_devices");
      addToast("Logged out from all devices", "success");
    };

    if (user.id) {
      try {
        const headers = {};
        if (user.token) headers["Authorization"] = `Bearer ${user.token}`;
        const res = await fetch(`/api/users/${user.id}/sessions`, {
          method: "DELETE",
          headers,
        });
        if (!res.ok) throw new Error("Server sessions clearance failed");
        localLogout();
      } catch {
        addToast("Could not revoke sessions on server", "error");
      } finally {
        setLoadingLogout(false);
      }
    } else {
      localLogout();
      setLoadingLogout(false);
    }
  };

  return (
    <div className="card">
      <div className="profile-header">
        <div className="avatar-circle" aria-hidden="true">
          {user.name?.slice(0, 2).toUpperCase() || "U"}
        </div>
        <div className="profile-info">
          <h3>{t.accountSettings}</h3>
          <p>{user.name} • {user.email}</p>
          <span className={`badge badge-${user.role === "ROLE_ADMIN" ? "admin" : "user"}`}>
            {user.role === "ROLE_ADMIN" ? "Admin" : "User"}
          </span>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Security Settings</div>
        <label className="field-label">New Password</label>
        <p className="field-hint">Must be at least 8 characters. We recommend mixing letters, numbers, and symbols.</p>
        
        <input
          type="password"
          placeholder="New Password"
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
        />
        
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 20 }}>
          <div className="strength-bar" style={{ flex: 1, margin: 0 }}>
            <div className={`bar s${strength.score}`} style={{ width: `${(strength.score / 4) * 100}%` }} />
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)", width: 45, fontWeight: 600 }}>{strength.label}</div>
        </div>
        
        <button onClick={updatePassword} disabled={loadingPass || newPass.length < 8}>
          {loadingPass ? <Spinner /> : null} Update Password
        </button>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Login Activity</div>
        <div style={{ maxHeight: 200, overflowY: "auto", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: 12 }}>
          {logs.length === 0 ? (
            <div style={{ textAlign: "center", padding: "20px 0", color: "var(--muted)", fontSize: "0.9rem" }}>
              <span style={{ fontSize: "2rem", display: "block", marginBottom: 8 }}>👀</span>
              No recent activity logs
            </div>
          ) : (
            logs.map((l, i) => (
              <div key={i} style={{ padding: "10px 0", borderBottom: i === logs.length - 1 ? "none" : "1px solid var(--border)" }}>
                <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--text)" }}>{(l.event || "").replace(/_/g, " ")}</div>
                <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: 2 }}>{formatDateTime(l.at, user.dateFormat, user.timeFormat)}</div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Danger Zone</div>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <button className="btn-warning" onClick={logoutAllSessions} disabled={loadingLogout}>
            {loadingLogout ? <Spinner /> : null} Logout From All Devices
          </button>
          <button className="btn-danger" onClick={logout}>
            {t.logout} Current Session
          </button>
        </div>
      </div>
    </div>
  );
}