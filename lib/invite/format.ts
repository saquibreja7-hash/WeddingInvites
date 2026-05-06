export function formatInviteDate(value: string, locale = "en-IN") {
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function formatInviteTime(value: string) {
  const [hours = "0", minutes = "0"] = value.split(":");
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2026, 0, 1, Number(hours), Number(minutes)));
}

export function getCountdownLabel(value: string) {
  const today = new Date();
  const weddingDate = new Date(`${value}T00:00:00`);
  const days = Math.ceil((weddingDate.getTime() - today.getTime()) / 86_400_000);

  if (days > 1) return `${days} days to go`;
  if (days === 1) return "Tomorrow";
  if (days === 0) return "Today";
  return "Celebrated with love";
}
