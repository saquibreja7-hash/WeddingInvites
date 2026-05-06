export type DashboardRsvp = {
  id: string;
  guestName: string;
  guestPhone: string;
  attending: boolean;
  guestCount: number;
  foodPreference: "veg" | "non_veg" | "jain";
  message: string | null;
  createdAt: string;
  eventNames: string[];
};

export type RsvpStats = {
  total: number;
  attending: number;
  notAttending: number;
  byFood: Record<string, number>;
  byEvent: Record<string, number>;
};

export function getRsvpStats(rsvps: DashboardRsvp[]): RsvpStats {
  return rsvps.reduce<RsvpStats>(
    (stats, rsvp) => {
      stats.total += 1;
      if (rsvp.attending) {
        stats.attending += 1;
      } else {
        stats.notAttending += 1;
      }

      stats.byFood[rsvp.foodPreference] = (stats.byFood[rsvp.foodPreference] ?? 0) + rsvp.guestCount;
      rsvp.eventNames.forEach((eventName) => {
        stats.byEvent[eventName] = (stats.byEvent[eventName] ?? 0) + rsvp.guestCount;
      });

      return stats;
    },
    {
      total: 0,
      attending: 0,
      notAttending: 0,
      byFood: {},
      byEvent: {},
    },
  );
}

export function toCsv(rsvps: DashboardRsvp[]) {
  const rows = [
    ["Name", "Phone", "Attending", "Guests", "Food", "Events", "Message", "Created At"],
    ...rsvps.map((rsvp) => [
      rsvp.guestName,
      rsvp.guestPhone,
      rsvp.attending ? "Yes" : "No",
      String(rsvp.guestCount),
      rsvp.foodPreference,
      rsvp.eventNames.join("; "),
      rsvp.message ?? "",
      rsvp.createdAt,
    ]),
  ];

  return rows
    .map((row) =>
      row
        .map((cell) => `"${cell.replace(/"/g, '""')}"`)
        .join(","),
    )
    .join("\n");
}
