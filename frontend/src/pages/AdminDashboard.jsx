import { useContext } from "react";
import { SettingsContext } from "../context/SettingsContext";
import AdminUsers from "../components/AdminUsers";
import AdminStats from "../components/AdminStats";
import RecentActivity from "../components/RecentActivity";
import AdminAudit from "../components/AdminAudit";

import AdminSecurityMetrics from "../components/AdminSecurityMetrics";

export default function AdminDashboard() {
  const { user } = useContext(SettingsContext);

  if (!user || user.role !== "ROLE_ADMIN") {
    return (
      <div className="error-page" role="alert">
        <div className="error-code">403</div>
        <h2>Access Denied</h2>
        <p>You do not have permission to view the administrator dashboard. If you believe this is an error, please contact support.</p>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <h2>Admin Dashboard</h2>
      <div className="stats-row">
        <AdminStats />
      </div>
      
      <AdminSecurityMetrics />

      <div className="admin-main" style={{ marginTop: 24 }}>
        <div className="left" style={{ minWidth: 0 }}>
          <AdminUsers />
        </div>
        <div className="right">
          <RecentActivity />
        </div>
      </div>
      
      <div style={{ marginTop: 24 }}>
        <AdminAudit />
      </div>
    </div>
  );
}
