"use client";

import * as React from "react";
import { Download, Pencil, Trash2 } from "lucide-react";
import type { DashboardRsvp } from "@/lib/rsvp/dashboard";
import { getRsvpStats } from "@/lib/rsvp/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type RsvpDashboardProps = {
  weddingId: string;
  initialRsvps: DashboardRsvp[];
};

export function RsvpDashboard({ weddingId, initialRsvps }: RsvpDashboardProps) {
  const [rsvps, setRsvps] = React.useState(initialRsvps);
  const [query, setQuery] = React.useState("");
  const [attendingFilter, setAttendingFilter] = React.useState("all");
  const [foodFilter, setFoodFilter] = React.useState("all");
  const stats = getRsvpStats(rsvps);
  const filtered = rsvps.filter((rsvp) => {
    const matchesQuery =
      rsvp.guestName.toLowerCase().includes(query.toLowerCase()) ||
      rsvp.guestPhone.includes(query);
    const matchesAttending =
      attendingFilter === "all" ||
      (attendingFilter === "yes" && rsvp.attending) ||
      (attendingFilter === "no" && !rsvp.attending);
    const matchesFood = foodFilter === "all" || rsvp.foodPreference === foodFilter;

    return matchesQuery && matchesAttending && matchesFood;
  });

  React.useEffect(() => {
    let supabase: ReturnType<typeof createSupabaseBrowserClient> | null = null;

    try {
      supabase = createSupabaseBrowserClient();
    } catch {
      return;
    }

    const channel = supabase
      .channel(`rsvps:${weddingId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "rsvps",
          filter: `wedding_id=eq.${weddingId}`,
        },
        () => {
          window.location.reload();
        },
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [weddingId]);

  async function deleteRsvp(id: string) {
    const response = await fetch(`/api/weddings/${weddingId}/rsvps/${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      setRsvps((current) => current.filter((rsvp) => rsvp.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total responses" value={stats.total} />
        <StatCard label="Attending" value={stats.attending} />
        <StatCard label="Not attending" value={stats.notAttending} />
      </div>

      <div className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-4">
        <Input placeholder="Search name or phone" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select value={attendingFilter} onValueChange={setAttendingFilter}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All RSVP status</SelectItem>
            <SelectItem value="yes">Attending</SelectItem>
            <SelectItem value="no">Not attending</SelectItem>
          </SelectContent>
        </Select>
        <Select value={foodFilter} onValueChange={setFoodFilter}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All food</SelectItem>
            <SelectItem value="veg">Veg</SelectItem>
            <SelectItem value="non_veg">Non-veg</SelectItem>
            <SelectItem value="jain">Jain</SelectItem>
          </SelectContent>
        </Select>
        <Button asChild variant="outline">
          <a href={`/api/weddings/${weddingId}/rsvps/export`}>
            <Download className="mr-2 size-4" aria-hidden="true" />
            Export CSV
          </a>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Status</th>
                <th className="p-3">Guests</th>
                <th className="p-3">Food</th>
                <th className="p-3">Events</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rsvp) => (
                <tr key={rsvp.id} className="border-t">
                  <td className="p-3">
                    <p className="font-medium">{rsvp.guestName}</p>
                    <p className="text-muted-foreground">{rsvp.guestPhone}</p>
                  </td>
                  <td className="p-3">{rsvp.attending ? "Attending" : "Not attending"}</td>
                  <td className="p-3">{rsvp.guestCount}</td>
                  <td className="p-3">{rsvp.foodPreference}</td>
                  <td className="p-3">{rsvp.eventNames.join(", ") || "-"}</td>
                  <td className="p-3">
                    <div className="flex gap-1">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="icon" variant="ghost" aria-label="Edit RSVP">
                            <Pencil className="size-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Edit RSVP</DialogTitle>
                            <DialogDescription>Inline editing will be expanded with the host workflow.</DialogDescription>
                          </DialogHeader>
                          <pre className="overflow-auto rounded-md bg-muted p-3 text-xs">
                            {JSON.stringify(rsvp, null, 2)}
                          </pre>
                        </DialogContent>
                      </Dialog>
                      <Button size="icon" variant="ghost" aria-label="Delete RSVP" onClick={() => void deleteRsvp(rsvp.id)}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-4">
          <Breakdown title="Food" values={stats.byFood} />
          <Breakdown title="Events" values={stats.byEvent} />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </div>
  );
}

function Breakdown({ title, values }: { title: string; values: Record<string, number> }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="font-medium">{title}</p>
      <div className="mt-3 space-y-2">
        {Object.entries(values).map(([key, value]) => (
          <div key={key} className="flex justify-between gap-3 text-sm">
            <span>{key}</span>
            <span>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
