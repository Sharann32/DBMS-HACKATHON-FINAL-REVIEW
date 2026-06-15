import { useContext, useState } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { Spinner } from "../components/Loading";

export default function Login({ setShowRegister }) {
  const { setUser } = useContext(SettingsContext);
  const { addToast } = useToast();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !pass) { setError("Please fill in all fields."); return; }
    setLoading(true);
    setError("");

    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass }),
      });
      if (!r.ok) {
        const err = await r.json().catch(() => ({}));
        throw new Error(err.message || "Invalid email or password");
      }
      const data = await r.json();
      const userData = {
        id: data.id, name: data.username, email: data.email,
        role: data.role, token: data.token,
        theme: "Light", language: "English", accent: "#2563eb",
      };
      try {
        const sr = await fetch(`/api/users/${data.id}/settings`, {
          headers: { Authorization: `Bearer ${data.token}` },
        });
        if (sr.ok) Object.assign(userData, await sr.json());
      } catch { /* settings fetch failed, use defaults */ }
      setUser(userData);
      addToast(`Welcome back, ${data.username}!`, "success");
    } catch (err) {
      if (err.message && err.message !== "Failed to fetch") {
        setError(err.message); setLoading(false); return;
      }
      // Offline fallback
      const users = JSON.parse(localStorage.getItem("users")) || [];
      const found = users.find(u => u.email === email && u.password === pass);
      if (!found) { setError("Invalid credentials."); setLoading(false); return; }
      setUser(found);
    }
  };

  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="auth-brand">
          <span className="brand-mark">◈</span>
          SettingsHub
        </div>

        <h2 className="auth-headline">The enterprise console for settings, security &amp; configuration.</h2>
        <p className="auth-subhead">
          One calm, glass-clear workspace to manage every preference, audit every change,
          and keep accounts secure — for individuals and administrators alike.
        </p>

        <div className="auth-features">
          <div className="auth-feature">
            <span className="af-icon" aria-hidden="true">⚙️</span>
            <div>
              <div className="af-title">Settings Management</div>
              <div className="af-desc">Theme, language, font, date &amp; time — updated live, no reload.</div>
            </div>
          </div>
          <div className="auth-feature">
            <span className="af-icon" aria-hidden="true">🛡️</span>
            <div>
              <div className="af-title">Security &amp; Sessions</div>
              <div className="af-desc">Session manager, login history and a live security score.</div>
            </div>
          </div>
          <div className="auth-feature">
            <span className="af-icon" aria-hidden="true">📜</span>
            <div>
              <div className="af-title">Configuration History</div>
              <div className="af-desc">Every change versioned and tracked for full auditability.</div>
            </div>
          </div>
          <div className="auth-feature">
            <span className="af-icon" aria-hidden="true">🏛️</span>
            <div>
              <div className="af-title">Admin Control</div>
              <div className="af-desc">Role-based dashboard, user directory and audit trail.</div>
            </div>
          </div>
        </div>

        <div className="auth-trust">
          <span className="auth-chip">🔐 Encrypted at rest &amp; in transit</span>
          <span className="auth-chip">🌐 English · తెలుగు · हिन्दी</span>
          <span className="auth-chip">⚡ Instant, live updates</span>
        </div>
      </aside>

      <div className="auth-main">
    <div className="login">
      <div className="login-brand">
        <span className="brand-icon">◈</span>
        <h1>Welcome back</h1>
        <p>Sign in to your SettingsHub workspace</p>
      </div>

      {error && (
        <div className="error-alert" role="alert">
          <span>✕</span> {error}
        </div>
      )}

      <form onSubmit={handleLogin} noValidate>
        <label className="field-label" htmlFor="login-email">Email</label>
        <input
          id="login-email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          autoComplete="email"
        />

        <label className="field-label" htmlFor="login-pass">Password</label>
        <input
          id="login-pass"
          type="password"
          placeholder="••••••••"
          value={pass}
          onChange={e => setPass(e.target.value)}
          required
          autoComplete="current-password"
        />

        <button type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading ? <><Spinner /> Signing in…</> : "Sign In"}
        </button>
      </form>

      <p className="link" onClick={() => setShowRegister(true)} role="button" tabIndex={0}
        onKeyDown={e => e.key === "Enter" && setShowRegister(true)}>
        New user? Create account
      </p>
    </div>
      </div>
    </div>
  );
}