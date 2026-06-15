import { useContext, useState, useEffect } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { getTexts } from "../utils/lang";
import { useToast } from "../context/ToastContext";
import Toggle from "../components/Toggle";

export default function System() {
  const { user, setUser } = useContext(SettingsContext);
  const t = getTexts(user?.language);
  const { addToast } = useToast();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setSaving(true), 0);
    const t2 = setTimeout(() => setSaving(false), 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [user.autoSave, user.performanceMode]);

  const updateField = (field, value) => setUser({ ...user, [field]: value });

  const clearCache = () => {
    setUser({ ...user, cacheReset: new Date().toISOString() });
    addToast("Application cache cleared successfully", "success");
  };

  return (
    <div className="card">
      <div className="section-header">
        <h3>{t.systemSettings}</h3>
        {saving && (
          <div className="save-indicator">
            <span className="dot" /> Saving...
          </div>
        )}
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Application Behavior</div>
        <Toggle
          label={<><div>{t.autoSave}</div><div style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 400 }}>Automatically save form drafts and unsaved changes.</div></>}
          value={user.autoSave ?? true}
          onChange={(val) => updateField("autoSave", val)}
        />

        <Toggle
          label={<><div>{t.performanceMode}</div><div style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 400 }}>Reduce animations and visual effects to save battery and improve performance.</div></>}
          value={user.performanceMode ?? false}
          onChange={(val) => updateField("performanceMode", val)}
        />
      </div>

      <div className="settings-section" style={{ marginBottom: 0 }}>
        <div className="settings-section-title">Storage & Cache</div>
        <label className="field-label">{t.cacheManagement}</label>
        <p className="field-hint">Clear local browser cache if the application is behaving unexpectedly. This will not log you out.</p>
        <button className="btn-ghost" onClick={clearCache} style={{ width: "fit-content" }}>
          {t.clearCache}
        </button>
      </div>
    </div>
  );
}
