import { useContext, useState, useEffect } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { getTexts } from "../utils/lang";

export default function General() {
  const { user, setUser } = useContext(SettingsContext);
  const t = getTexts(user?.language);
  const [saving, setSaving] = useState(false);

  // Fake save indicator for better UX
  useEffect(() => {
    const t1 = setTimeout(() => setSaving(true), 0);
    const t2 = setTimeout(() => setSaving(false), 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [user.language, user.dateFormat]);

  const updateSetting = (key, value) => {
    setUser({ ...user, [key]: value });
  };

  return (
    <div className="card">
      <div className="section-header">
        <h3>{t.generalSettings}</h3>
        {saving && (
          <div className="save-indicator">
            <span className="dot" /> Saving...
          </div>
        )}
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Profile Information</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div>
            <label className="field-label">Full Name</label>
            <input type="text" value={user.name || ""} disabled style={{ opacity: 0.7, cursor: "not-allowed" }} />
          </div>
          <div>
            <label className="field-label">{t.email}</label>
            <input type="email" value={user.email || ""} disabled style={{ opacity: 0.7, cursor: "not-allowed" }} />
          </div>
        </div>
        <p className="field-hint" style={{ marginTop: -10 }}>Profile details cannot be changed from this screen.</p>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Localization</div>
        <label className="field-label" htmlFor="lang-select">{t.language}</label>
        <p className="field-hint">Choose the primary language for the interface.</p>
        <select
          id="lang-select"
          value={user.language || "English"}
          onChange={(e) => updateSetting("language", e.target.value)}
        >
          <option value="English">English</option>
          <option value="Telugu">Telugu</option>
          <option value="Hindi">Hindi</option>
        </select>

        <label className="field-label" htmlFor="date-select">{t.dateFormat}</label>
        <p className="field-hint">Choose how dates should be displayed across the application.</p>
        <select
          id="date-select"
          value={user.dateFormat || "MM/DD/YYYY"}
          onChange={(e) => updateSetting("dateFormat", e.target.value)}
        >
          <option value="MM/DD/YYYY">MM/DD/YYYY (US format)</option>
          <option value="DD/MM/YYYY">DD/MM/YYYY (European format)</option>
          <option value="YYYY-MM-DD">YYYY-MM-DD (ISO format)</option>
        </select>

        <label className="field-label" htmlFor="time-select">{t.timeFormat || "Time Format"}</label>
        <p className="field-hint">Choose your preferred time format.</p>
        <select
          id="time-select"
          value={user.timeFormat || "12h"}
          onChange={(e) => updateSetting("timeFormat", e.target.value)}
        >
          <option value="12h">12 Hour</option>
          <option value="24h">24 Hour</option>
        </select>
      </div>
    </div>
  );
}