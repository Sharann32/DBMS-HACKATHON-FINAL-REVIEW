import { useState, useContext } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { Spinner } from "../components/Loading";

const validateEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export default function Register({ setShowRegister }) {
  const { setUser } = useContext(SettingsContext);
  const { addToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !email || !pass) { setError("Please fill in all fields."); return; }
    if (!validateEmail(email)) { setError("Please enter a valid email address."); return; }
    if (pass.length < 8) { setError("Password must be at least 8 characters."); return; }

    setError("");
    setLoading(true);

    try {
      const r = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password: pass }),
      });
      if (!r.ok) {
        const err = await r.json().catch(() => ({}));
        throw new Error(err.message || "Registration failed.");
      }
      const data = await r.json();
      setUser({
        id: data.id, name: data.username, email: data.email,
        role: data.role, token: data.token,
        theme: "Light", language: "English", accent: "#2563eb",
      });
      addToast("Account created successfully!", "success");
    } catch (err) {
      if (err.message && err.message !== "Failed to fetch") {
        setError(err.message); setLoading(false); return;
      }
      // Offline fallback
      let users = JSON.parse(localStorage.getItem("users")) || [];
      if (users.find(u => u.email === email)) {
        setError("An account with this email already exists."); setLoading(false); return;
      }
      const newUser = {
        name: name.trim(), email: email.trim(), password: pass,
        theme: "Light", language: "English", accent: "#2563eb",
        privateAccount: false, showEmail: false, notifications: true, activity: false,
      };
      users.push(newUser);
      localStorage.setItem("users", JSON.stringify(users));
      setUser(newUser);
    }
  };

  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="auth-brand">
          <span className="brand-mark">◈</span>
          SettingsHub
        </div>

        <h2 className="auth-headline">Create your account and take control of every setting.</h2>
        <p className="auth-subhead">
          Join in seconds and unlock a premium, secure workspace where every preference,
          session and configuration change is yours to manage — beautifully.
        </p>

        <div className="auth-features">
          <div className="auth-feature">
            <span className="af-icon" aria-hidden="true">🎨</span>
            <div>
              <div className="af-title">Personalize Instantly</div>
              <div className="af-desc">Themes, accents, density and fonts that apply live.</div>
            </div>
          </div>
          <div className="auth-feature">
            <span className="af-icon" aria-hidden="true">🔒</span>
            <div>
              <div className="af-title">Stay Secure</div>
              <div className="af-desc">Account lockout protection, alerts and session control.</div>
            </div>
          </div>
          <div className="auth-feature">
            <span className="af-icon" aria-hidden="true">📜</span>
            <div>
              <div className="af-title">Full History</div>
              <div className="af-desc">Track and review every configuration change over time.</div>
            </div>
          </div>
          <div className="auth-feature">
            <span className="af-icon" aria-hidden="true">🌐</span>
            <div>
              <div className="af-title">Multi-Language</div>
              <div className="af-desc">Work in English, Telugu or Hindi — your choice.</div>
            </div>
          </div>
        </div>

        <div className="auth-trust">
          <span className="auth-chip">✅ Free to get started</span>
          <span className="auth-chip">🔐 Privacy-first by design</span>
          <span className="auth-chip">⚡ Ready in under a minute</span>
        </div>
      </aside>

      <div className="auth-main">
    <div className="login">
      <div className="login-brand">
        <span className="brand-icon">◈</span>
        <h1>Create Account</h1>
        <p>Join SettingsHub today</p>
      </div>

      {error && (
        <div className="error-alert" role="alert">
          <span>✕</span> {error}
        </div>
      )}

      <form onSubmit={handleRegister} noValidate>
        <label className="field-label" htmlFor="reg-name">Full Name</label>
        <input id="reg-name" placeholder="Your name" value={name}
          onChange={e => setName(e.target.value)} required autoComplete="name" />

        <label className="field-label" htmlFor="reg-email">Email</label>
        <input id="reg-email" type="email" placeholder="you@example.com" value={email}
          onChange={e => setEmail(e.target.value)} required autoComplete="email" />

        <label className="field-label" htmlFor="reg-pass">Password</label>
        <input id="reg-pass" type="password" placeholder="Min. 8 characters" value={pass}
          onChange={e => setPass(e.target.value)} required autoComplete="new-password" />

        <button type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading ? <><Spinner /> Creating account…</> : "Create Account"}
        </button>
      </form>

      <p className="link" onClick={() => setShowRegister(false)} role="button" tabIndex={0}
        onKeyDown={e => e.key === "Enter" && setShowRegister(false)}>
        Already have an account? Sign in
      </p>
    </div>
      </div>
    </div>
  );
}