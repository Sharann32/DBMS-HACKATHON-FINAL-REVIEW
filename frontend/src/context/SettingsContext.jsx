/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useRef } from "react";

export const SettingsContext = createContext();

export default function SettingsProvider({ children }) {
  const [user, setUser] = useState(null);
  const savingRef = useRef(false);
  const lastSavedRef = useRef("");
  const prevUserIdRef = useRef(null);

  // Load from localStorage on boot
  useEffect(() => {
    const saved = localStorage.getItem("currentUser");
    if (saved) {
      const parsedUser = JSON.parse(saved);
      setUser(parsedUser);
      // Initialize refs
      const settingsStr = getSettingsString(parsedUser);
      lastSavedRef.current = settingsStr;
      prevUserIdRef.current = parsedUser.id;
    }
  }, []);

  // Helper to extract settings fields into a serialized JSON string for change detection
  function getSettingsString(u) {
    if (!u) return "";
    return JSON.stringify({
      theme: u.theme || "Light",
      language: u.language || "English",
      accent: u.accent || "#2563eb",
      dateFormat: u.dateFormat || "MM/DD/YYYY",
      timeFormat: u.timeFormat || "12h",
      fontSize: u.fontSize || "medium",
      density: u.density || "comfortable",
      privateAccount: !!u.privateAccount,
      showEmail: !!u.showEmail,
      activity: !!u.activity,
      dataSharing: !!u.dataSharing,
      securityAlerts: !!u.securityAlerts,
      deviceSessions: !!u.deviceSessions,
      autoSave: !!u.autoSave,
      performanceMode: !!u.performanceMode,
    });
  }

  useEffect(() => {
    if (user) {
      // Local persistence (existing behavior)
      localStorage.setItem("currentUser", JSON.stringify(user));

      // UI updates (theme / accent)
      document.body.classList.toggle("dark", user.theme === "Dark");
      document.documentElement.style.setProperty(
        "--accent",
        user.accent || "#2563eb"
      );

      // Global font size — applied to the document root so every page rescales
      // immediately (rem-based UI inherits from the root font-size). Also exposed
      // as a CSS variable for any component that wants to read it directly.
      const FONT_SIZES = { small: "14px", medium: "16px", large: "18px" };
      const rootFontSize = FONT_SIZES[user.fontSize] || FONT_SIZES.medium;
      document.documentElement.style.setProperty("--app-font-size", rootFontSize);
      document.documentElement.style.fontSize = rootFontSize;

      const currentSettingsStr = getSettingsString(user);

      // If user session changed (login, fresh boot, user switch), align refs and skip PUT
      if (user.id !== prevUserIdRef.current) {
        prevUserIdRef.current = user.id;
        lastSavedRef.current = currentSettingsStr;
        return;
      }

      // Persist to backend ONLY if settings actually changed and we aren't currently saving
      if (user.id && currentSettingsStr !== lastSavedRef.current && !savingRef.current) {
        savingRef.current = true;
        (async () => {
          try {
            const headers = { "Content-Type": "application/json" };
            if (user.token) headers["Authorization"] = `Bearer ${user.token}`;

            const res = await fetch(`/api/users/${user.id}/settings`, {
              method: "PUT",
              headers,
              body: currentSettingsStr,
            });

            if (res.ok) {
              lastSavedRef.current = currentSettingsStr;
            }
          } catch (e) {
            console.debug("Settings: backend save failed", e);
          } finally {
            savingRef.current = false;
          }
        })();
      }
    }
  }, [user]);

  const logout = () => {
    localStorage.removeItem("currentUser");
    setUser(null);
    lastSavedRef.current = "";
    prevUserIdRef.current = null;
    // Reset root font size so the login screen renders at the default scale
    document.documentElement.style.fontSize = "";
    document.documentElement.style.removeProperty("--app-font-size");
  };

  return (
    <SettingsContext.Provider value={{ user, setUser, logout }}>
      {children}
    </SettingsContext.Provider>
  );
}