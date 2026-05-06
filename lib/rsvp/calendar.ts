import type { InviteEvent, InviteWedding } from "@/lib/invite/data";

function toCalendarDate(date: string, time: string) {
  const value = new Date(`${date}T${time}:00+05:30`);
  return value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function getGoogleCalendarUrl(wedding: InviteWedding, event: InviteEvent) {
  const title = `${wedding.brideName} & ${wedding.groomName} - ${event.name}`;
  const start = toCalendarDate(event.eventDate, event.startTime);
  const end = toCalendarDate(event.eventDate, event.endTime ?? event.startTime);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${start}/${end}`,
    details: event.description ?? "Wedding event",
    location: event.venueAddress,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function getIcsContent(wedding: InviteWedding, event: InviteEvent) {
  const start = toCalendarDate(event.eventDate, event.startTime);
  const end = toCalendarDate(event.eventDate, event.endTime ?? event.startTime);

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ShaadiInvite//Wedding Invite//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@shaadiinvite`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${wedding.brideName} & ${wedding.groomName} - ${event.name}`,
    `LOCATION:${event.venueAddress}`,
    `DESCRIPTION:${event.description ?? "Wedding event"}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
