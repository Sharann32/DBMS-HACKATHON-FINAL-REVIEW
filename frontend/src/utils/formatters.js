export const formatDate = (isoString, format = "MM/DD/YYYY") => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;

  const D = String(date.getDate()).padStart(2, '0');
  const M = String(date.getMonth() + 1).padStart(2, '0');
  const Y = date.getFullYear();

  switch (format) {
    case "DD/MM/YYYY": return `${D}/${M}/${Y}`;
    case "YYYY-MM-DD": return `${Y}-${M}-${D}`;
    case "MM/DD/YYYY":
    default:
      return `${M}/${D}/${Y}`;
  }
};

export const formatTime = (isoString, timeFormat = "12h") => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;

  const is12 = timeFormat === "12h";
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: is12
  });
};

export const formatDateTime = (isoString, dateFormat = "MM/DD/YYYY", timeFormat = "12h") => {
  if (!isoString) return "";
  return `${formatDate(isoString, dateFormat)} ${formatTime(isoString, timeFormat)}`;
};
