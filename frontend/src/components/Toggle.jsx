export default function Toggle({ label, value, onChange }) {
  return (
    <label className="toggle">
      
      {/* LEFT SIDE TEXT */}
      <span>{label}</span>

      {/* RIGHT SIDE CHECKBOX */}
      <input
        type="checkbox"
        checked={value}
        onChange={(e) => onChange(e.target.checked)}
      />

    </label>
  );
}