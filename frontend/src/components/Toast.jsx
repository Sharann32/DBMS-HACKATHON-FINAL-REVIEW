import { useEffect } from "react";

export default function Toast({ type = "info", text = "", onClose = () => {} }) {
  useEffect(() => {
    const t = setTimeout(() => onClose(), 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`toast ${type}`} role="status" aria-live="polite">
      <div className="toast-body">{text}</div>
      <button className="toast-close" onClick={onClose} aria-label="close">×</button>
    </div>
  );
}
