import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

const OPTIONS = [
  { label: "General", route: "/general", keywords: ["general", "language", "profile", "date", "username"] },
  { label: "Appearance", route: "/appearance", keywords: ["appearance", "theme", "accent", "font", "density"] },
  { label: "Privacy", route: "/privacy", keywords: ["privacy", "private", "visibility", "data"] },
  { label: "Notifications", route: "/notifications", keywords: ["notifications", "email", "push", "sound", "system"] },
  { label: "Security", route: "/security", keywords: ["security", "password", "device", "alerts", "login"] },
  { label: "System", route: "/system", keywords: ["system", "auto save", "performance", "cache"] },
  { label: "Account", route: "/account", keywords: ["account", "profile", "email", "username"] },
  { label: "Settings", route: "/settings", keywords: ["settings", "search", "advanced", "premium"] }
];

function highlight(text, query) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.substring(0, idx)}
      <mark>{text.substring(idx, idx + query.length)}</mark>
      {text.substring(idx + query.length)}
    </>
  );
}

export default function SettingsSearch() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!q) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([]);
      setOpen(false);
      return;
    }

    const matches = OPTIONS.filter((o) =>
      o.label.toLowerCase().includes(q.toLowerCase()) ||
      o.keywords.some((k) => k.includes(q.toLowerCase()))
    );

    setResults(matches);
    setOpen(true);
    setActiveIndex(0);
  }, [q]);

  useEffect(() => {
    const onKey = (e) => {
      if (!open) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (results[activeIndex]) {
          navigate(results[activeIndex].route);
          setQ("");
          setOpen(false);
        }
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, activeIndex, navigate]);

  return (
    <div className="settings-search">
      <input
        ref={inputRef}
        placeholder="Search settings..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => q && setOpen(true)}
      />

      {open && (
        <ul className="search-suggestions">
          {results.length === 0 && (
            <li className="empty">No settings found for "{q}"</li>
          )}

          {results.map((r, idx) => (
            <li
              key={r.route}
              className={idx === activeIndex ? "active" : ""}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => {
                navigate(r.route);
                setQ("");
                setOpen(false);
              }}
            >
              {highlight(r.label, q)}
              <div className="small">{r.keywords.join(" • ")}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
