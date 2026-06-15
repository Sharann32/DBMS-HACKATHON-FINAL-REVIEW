import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { SettingsContext } from "../context/SettingsContext";
import { getTexts } from "../utils/lang";

export default function PremiumSettings() {
  const { user } = useContext(SettingsContext);
  const t = getTexts(user?.language);
  const navigate = useNavigate();

  const cards = [
    { title: t.generalSettings, desc: t.generalSummary, route: "/general" },
    { title: t.appearanceSettings, desc: t.appearanceSummary, route: "/appearance" },
    { title: t.privacySettings, desc: t.privacySummary, route: "/privacy" },
    { title: t.notificationSettings, desc: t.notificationSummary, route: "/notifications" },
    { title: t.securitySettings, desc: t.securitySummary, route: "/security" },
    { title: t.systemSettings, desc: t.systemSummary, route: "/system" },
    { title: t.accountSettings, desc: t.accountSummary, route: "/account" },
  ];

  return (
    <div>
      <div className="hero-card">
        <p className="eyebrow">Premium</p>
        <h1>{t.manageYourSettings}</h1>
        <p className="hero-copy">{t.premiumIntro}</p>
      </div>

      <div className="cards-grid">
        {cards.map((c) => (
          <div
            className="glass-card"
            key={c.title}
            onClick={() => navigate(c.route)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && navigate(c.route)}
          >
            <h3>{c.title}</h3>
            <p>{c.desc}</p>
            <button className="card-action">{t.open}</button>
          </div>
        ))}
      </div>
    </div>
  );
}
