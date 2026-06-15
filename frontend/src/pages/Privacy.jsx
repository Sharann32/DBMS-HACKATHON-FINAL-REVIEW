import { useContext, useState, useEffect } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { getTexts } from "../utils/lang";
import Toggle from "../components/Toggle";

export default function Privacy() {
  const { user, setUser } = useContext(SettingsContext);
  const t = getTexts(user?.language);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setSaving(true), 0);
    const t2 = setTimeout(() => setSaving(false), 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [user.privateAccount, user.showEmail, user.activity, user.dataSharing]);

  const updateUser = (field, value) => {
    setUser({ ...user, [field]: value });
  };

  return (
    <div className="card">
      <div className="section-header">
        <h3>{t.privacySettings}</h3>
        {saving && (
          <div className="save-indicator">
            <span className="dot" /> Saving...
          </div>
        )}
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Visibility Options</div>
        <Toggle
          label={<><div>{t.privateAccount}</div><div style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 400 }}>Only approved users can see your profile and activity.</div></>}
          value={user.privateAccount || false}
          onChange={(val) => updateUser("privateAccount", val)}
        />

        <Toggle
          label={<><div>{t.showEmail}</div><div style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 400 }}>Display your email address publicly on your profile.</div></>}
          value={user.showEmail || false}
          onChange={(val) => updateUser("showEmail", val)}
        />

        <Toggle
          label={<><div>{t.activityStatus}</div><div style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 400 }}>Allow others to see when you are online.</div></>}
          value={user.activity || false}
          onChange={(val) => updateUser("activity", val)}
        />
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Data & Telemetry</div>
        <Toggle
          label={<><div>{t.dataSharing}</div><div style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 400 }}>Share anonymized usage data to help us improve.</div></>}
          value={user.dataSharing || false}
          onChange={(val) => updateUser("dataSharing", val)}
        />
        
        <p className="field-hint" style={{ marginTop: 24 }}>
          <span aria-hidden="true">🔒</span> {t.privacyDescription || "Your data is encrypted at rest and in transit. We never sell your personal information."}
        </p>
      </div>
    </div>
  );
}