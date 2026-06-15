import { useContext, useState, useEffect } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { getTexts } from "../utils/lang";
import Toggle from "../components/Toggle";

export default function Notifications() {
  const { user, setUser } = useContext(SettingsContext);
  const t = getTexts(user?.language);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setSaving(true), 0);
    const t2 = setTimeout(() => setSaving(false), 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [user.emailNotifications, user.pushNotifications, user.systemNotifications, user.soundNotifications]);

  const updateField = (field, value) => setUser({ ...user, [field]: value });

  return (
    <div className="card">
      <div className="section-header">
        <h3>{t.notificationSettings}</h3>
        {saving && (
          <div className="save-indicator">
            <span className="dot" /> Saving...
          </div>
        )}
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Delivery Channels</div>
        <Toggle
          label={<><div>{t.emailNotifications}</div><div style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 400 }}>Receive daily digests and important alerts via email.</div></>}
          value={user.emailNotifications ?? true}
          onChange={(val) => updateField("emailNotifications", val)}
        />

        <Toggle
          label={<><div>{t.pushNotifications}</div><div style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 400 }}>Receive instant push notifications on this device.</div></>}
          value={user.pushNotifications ?? false}
          onChange={(val) => updateField("pushNotifications", val)}
        />
      </div>

      <div className="settings-section">
        <div className="settings-section-title">In-App Experience</div>
        <Toggle
          label={<><div>{t.systemNotifications}</div><div style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 400 }}>Show toast notifications for background tasks and updates.</div></>}
          value={user.systemNotifications ?? true}
          onChange={(val) => updateField("systemNotifications", val)}
        />

        <Toggle
          label={<><div>{t.soundNotifications}</div><div style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 400 }}>Play a sound when a new notification arrives.</div></>}
          value={user.soundNotifications ?? true}
          onChange={(val) => updateField("soundNotifications", val)}
        />
      </div>
    </div>
  );
}
