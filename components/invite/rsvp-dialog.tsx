"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarPlus, Download } from "lucide-react";
import type { InviteWedding } from "@/lib/invite/data";
import { getGoogleCalendarUrl, getIcsContent } from "@/lib/rsvp/calendar";
import { rsvpSchema, type RsvpFormInput, type RsvpInput } from "@/lib/rsvp/schemas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type RsvpDialogProps = {
  wedding: InviteWedding;
};

export function RsvpDialog({ wedding }: RsvpDialogProps) {
  const [status, setStatus] = React.useState<"idle" | "success">("idle");
  const [message, setMessage] = React.useState("");
  const form = useForm<RsvpFormInput>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      guestName: "",
      guestPhone: "+91",
      attending: true,
      guestCount: 1,
      eventIds: wedding.events.map((event) => event.id),
      foodPreference: "veg",
      message: "",
    },
  });
  const selectedEvent = wedding.events[0];

  async function submitRsvp(values: RsvpFormInput) {
    setMessage("");
    const parsedValues = rsvpSchema.parse(values);

    const response = await fetch(`/api/invite/${wedding.slug}/rsvp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parsedValues),
    });
    const data = (await response.json().catch(() => ({}))) as { status?: string; error?: string };

    if (!response.ok) {
      setMessage(data.error ?? "Could not save RSVP.");
      return;
    }

    setStatus("success");
    setMessage(data.status === "updated" ? "We updated your RSVP." : "Thank you for your RSVP.");
  }

  function downloadIcs() {
    if (!selectedEvent) return;

    const blob = new Blob([getIcsContent(wedding, selectedEvent)], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${wedding.slug}.ics`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full sm:w-auto" size="lg">
          RSVP
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>RSVP</DialogTitle>
          <DialogDescription>Confirm attendance for the wedding events.</DialogDescription>
        </DialogHeader>
        {status === "success" ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{message}</p>
            {selectedEvent ? (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button asChild variant="outline">
                  <a href={getGoogleCalendarUrl(wedding, selectedEvent)} target="_blank" rel="noreferrer">
                    <CalendarPlus className="mr-2 size-4" aria-hidden="true" />
                    Google Calendar
                  </a>
                </Button>
                <Button type="button" variant="outline" onClick={downloadIcs}>
                  <Download className="mr-2 size-4" aria-hidden="true" />
                  Apple Calendar
                </Button>
              </div>
            ) : null}
          </div>
        ) : (
          <form className="space-y-4" onSubmit={form.handleSubmit(submitRsvp)}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="guest-name">Name</Label>
                <Input id="guest-name" {...form.register("guestName")} />
                {form.formState.errors.guestName ? <p className="text-sm text-destructive">{form.formState.errors.guestName.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="guest-phone">Phone</Label>
                <Input id="guest-phone" inputMode="tel" {...form.register("guestPhone")} />
                {form.formState.errors.guestPhone ? <p className="text-sm text-destructive">{form.formState.errors.guestPhone.message}</p> : null}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Attending</Label>
                <Select
                  defaultValue="yes"
                  onValueChange={(value) => form.setValue("attending", value === "yes")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="guest-count">Guests</Label>
                <Input
                  id="guest-count"
                  type="number"
                  min={1}
                  max={10}
                  {...form.register("guestCount", { valueAsNumber: true })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Events</Label>
              <div className="grid gap-2">
                {wedding.events.map((event) => (
                  <label key={event.id} className="flex min-h-11 items-center gap-3 rounded-md border px-3 text-sm">
                    <input type="checkbox" value={event.id} {...form.register("eventIds")} />
                    {event.name}
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Food preference</Label>
              <Select
                defaultValue="veg"
                onValueChange={(value) => form.setValue("foodPreference", value as RsvpInput["foodPreference"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="veg">Veg</SelectItem>
                  <SelectItem value="non_veg">Non-veg</SelectItem>
                  <SelectItem value="jain">Jain</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="guest-message">Message</Label>
              <Textarea id="guest-message" {...form.register("message")} />
            </div>
            {message ? <p className="text-sm text-destructive">{message}</p> : null}
            <Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>
              Submit RSVP
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
