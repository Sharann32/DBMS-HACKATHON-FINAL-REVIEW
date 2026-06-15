import { useState, useCallback, useRef } from "react";
import { createContext, useContext } from "react";

// eslint-disable-next-line react-refresh/only-export-components
export const ToastContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counterRef = useRef(0);

  const addToast = useCallback((text, type = "info", duration = 4000) => {
    const id = ++counterRef.current;
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <ToastStack toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

const ICONS = {
  success: "✓",
  error: "✕",
  warning: "⚠",
  info: "ℹ",
};

function ToastStack({ toasts, onRemove }) {
  if (toasts.length === 0) return null;
  return (
    <div className="toast-stack" role="region" aria-label="Notifications" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type} toast-enter`} role="status">
          <span className="toast-icon">{ICONS[t.type]}</span>
          <span className="toast-body">{t.text}</span>
          <button className="toast-close" onClick={() => onRemove(t.id)} aria-label="Dismiss notification">×</button>
        </div>
      ))}
    </div>
  );
}
