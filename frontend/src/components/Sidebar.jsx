import { NavLink, useNavigate } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { getTexts } from "../utils/lang";
import SettingsSearch from "./SettingsSearch";

const NAV_ITEMS = [
  { to: "/",             label: k => k.dashboard,     icon: "⊞", end: true },
  { to: "/general",      label: k => k.general,        icon: "⚙" },
  { to: "/appearance",   label: k => k.appearance,     icon: "🎨" },
  { to: "/privacy",      label: k => k.privacy,         icon: "🔒" },
  { to: "/notifications",label: k => k.notifications,   icon: "🔔" },
  { to: "/security",     label: k => k.security,        icon: "🛡" },
  { to: "/system",       label: k => k.system,          icon: "💻" },
  { to: "/account",      label: k => k.account,         icon: "👤" },
  { to: "/history",      label: () => "History",         icon: "📜" },
  { to: "/settings",     label: k => k.settings,        icon: "✦" },
];

export default function Sidebar() {
  const { user, logout } = useContext(SettingsContext);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const t = getTexts(user?.language);
  const initials = user?.name ? user.name.slice(0, 2).toUpperCase() : "U";
  const isAdmin = user?.role === "ROLE_ADMIN";

  // Close sidebar on route change (mobile)
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate("/");
  };

  const activeClass = ({ isActive }) => (isActive ? "active" : "");

  return (
    <>
      {/* Mobile Hamburger */}
      <button
        className="hamburger"
        onClick={() => setOpen(o => !o)}
        aria-label="Toggle navigation"
        aria-expanded={open}
      >
        <span style={{ transform: open ? "rotate(45deg) translate(5px, 5px)" : "" }} />
        <span style={{ opacity: open ? 0 : 1 }} />
        <span style={{ transform: open ? "rotate(-45deg) translate(5px, -5px)" : "" }} />
      </button>

      {/* Overlay */}
      {open && (
        <div className="sidebar-overlay" onClick={() => setOpen(false)} aria-hidden="true" />
      )}

      <nav className={`sidebar${open ? " open" : ""}`} aria-label="Main navigation">
        {/* Logo / Brand */}
        <div className="sidebar-logo">
          <span className="logo-icon">◈</span>
          <h2>SettingsHub</h2>
        </div>

        <SettingsSearch />

        <div className="sidebar-section-label">Navigation</div>

        {NAV_ITEMS.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={activeClass}
            onClick={() => setOpen(false)}
          >
            <span className="nav-icon" aria-hidden="true">{icon}</span>
            {label(t)}
          </NavLink>
        ))}

        {user?.role === "ROLE_ADMIN" && (
          <>
            <div className="sidebar-section-label">Admin</div>
            <NavLink to="/admin" className={activeClass} onClick={() => setOpen(false)}>
              <span className="nav-icon" aria-hidden="true">🏛</span>
              Admin Dashboard
            </NavLink>
          </>
        )}

        {/* Current user identity + role badge (reuses profile-header / avatar-circle / badge styles) */}
        <div className="profile-header" style={{ marginTop: "auto", marginBottom: 16, gap: 12, alignItems: "center" }}>
          <div className="avatar-circle" style={{ width: 44, height: 44, fontSize: "1rem" }} aria-hidden="true">{initials}</div>
          <div className="profile-info" style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, color: "#f8fafc", fontSize: "0.92rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.name}</div>
            <div style={{ fontSize: "0.78rem", color: "#94a3b8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.email}</div>
            <span className={`badge badge-${isAdmin ? "admin" : "user"}`} style={{ marginTop: 6 }}>
              {isAdmin ? "Admin" : "User"}
            </span>
          </div>
        </div>

        <button className="logout" onClick={handleLogout} aria-label="Logout">
          <span aria-hidden="true">⏻</span>
          {t.logout}
        </button>
      </nav>
    </>
  );
}