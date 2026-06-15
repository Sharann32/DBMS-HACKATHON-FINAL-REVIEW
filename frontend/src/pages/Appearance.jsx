import { useContext, useState, useEffect } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { getTexts } from "../utils/lang";

export default function Appearance() {
  const { user, setUser } = useContext(SettingsContext);
  const t = getTexts(user?.language);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setSaving(true), 0);
    const t2 = setTimeout(() => setSaving(false), 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [user.theme, user.accent, user.fontSize, user.density]);

  const updateSetting = (key, value) => setUser({ ...user, [key]: value });

  return (
    <div className="card">
      <div className="section-header">
        <h3>{t.appearanceSettings}</h3>
        {saving && (
          <div className="save-indicator">
            <span className="dot" /> Saving...
          </div>
        )}
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Theme Preference</div>
        
        <label className="field-label" htmlFor="theme-select">{t.theme}</label>
        <p className="field-hint">Adjust the visual mode of the interface.</p>
        <select
          id="theme-select"
          value={user.theme || "Light"}
          onChange={(e) => updateSetting("theme", e.target.value)}
        >
          <option value="Light">Light Mode ☀️</option>
          <option value="Dark">Dark Mode 🌙</option>
        </select>

        <label className="field-label" htmlFor="accent-select">{t.accent}</label>
        <p className="field-hint">Choose your preferred brand color.</p>
        <select
          id="accent-select"
          value={user.accent || "#2563eb"}
          onChange={(e) => updateSetting("accent", e.target.value)}
        >
          <option value="#2563eb">Blue</option>
          <option value="#16a34a">Green</option>
          <option value="#9333ea">Purple</option>
          <option value="#f59e0b">Orange</option>
        </select>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Typography & Layout</div>

        <label className="field-label" htmlFor="font-select">{t.fontSize}</label>
        <p className="field-hint">Adjust the global text size for better readability.</p>
        <select
          id="font-select"
          value={user.fontSize || "medium"}
          onChange={(e) => updateSetting("fontSize", e.target.value)}
        >
          <option value="small">{t.small} — Best for scanning</option>
          <option value="medium">{t.medium} — Recommended</option>
          <option value="large">{t.large} — Best for readability</option>
        </select>

        <label className="field-label" htmlFor="density-select">{t.density}</label>
        <p className="field-hint">Control the amount of whitespace in the layout.</p>
        <select
          id="density-select"
          value={user.density || "comfortable"}
          onChange={(e) => updateSetting("density", e.target.value)}
        >
          <option value="compact">{t.compact} — Shows more data</option>
          <option value="comfortable">{t.comfortable} — Balanced spacing</option>
          <option value="spacious">{t.spacious} — Maximum whitespace</option>
        </select>
      </div>
    </div>
  );
}