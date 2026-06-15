import { Routes, Route } from "react-router-dom";
import { useContext, useState } from "react";
import { SettingsContext } from "./context/SettingsContext";
import { ToastProvider } from "./context/ToastContext";

import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import General from "./pages/General";
import Appearance from "./pages/Appearance";
import Privacy from "./pages/Privacy";
import Notifications from "./pages/Notifications";
import Security from "./pages/Security";
import System from "./pages/System";
import Account from "./pages/Account";
import PremiumSettings from "./pages/PremiumSettings";
import AdminDashboard from "./pages/AdminDashboard";
import HistoryDashboard from "./pages/HistoryDashboard";

function AppContent() {
  const { user } = useContext(SettingsContext);
  const [showRegister, setShowRegister] = useState(false);

  if (!user) {
    return showRegister
      ? <Register setShowRegister={setShowRegister} />
      : <Login setShowRegister={setShowRegister} />;
  }

  return (
    <div className="layout">
      <Sidebar />

      <div className="main" id="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/general" element={<General />} />
          <Route path="/appearance" element={<Appearance />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/account" element={<Account />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/security" element={<Security />} />
          <Route path="/system" element={<System />} />
          <Route path="/settings" element={<PremiumSettings />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/history" element={<HistoryDashboard />} />
          <Route path="*" element={
            <div className="error-page" role="alert">
              <div className="error-code">404</div>
              <h2>Page Not Found</h2>
              <p>The page you are looking for doesn't exist or has been moved.</p>
              <a href="/" className="btn-ghost" style={{ textDecoration: "none", display: "inline-block", marginTop: 12 }}>
                Return to Dashboard
              </a>
            </div>
          } />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}