"use client";

import * as React from "react";
import Image from "next/image";
import imageCompression from "browser-image-compression";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useWizardStore } from "@/lib/wizard/store";

const themes = [
  { id: "royal", name: "Royal", accent: "bg-primary" },
  { id: "floral", name: "Floral", accent: "bg-pink-500" },
  { id: "minimal", name: "Minimal", accent: "bg-zinc-700" },
  { id: "south-indian", name: "South Indian", accent: "bg-emerald-600" },
  { id: "punjabi", name: "Punjabi", accent: "bg-amber-500" },
  { id: "nikah", name: "Nikah", accent: "bg-teal-700" },
];

const steps = [
  "Couple",
  "Theme",
  "Events",
  "Photo",
  "Story",
];

const coupleSchema = z.object({
  brideName: z.string().min(1, "Bride name is required."),
  groomName: z.string().min(1, "Groom name is required."),
  weddingDate: z.string().min(1, "Wedding date is required."),
});

type CoupleFormValues = z.infer<typeof coupleSchema>;

export function OnboardingWizard() {
  const {
    currentStep,
    setCurrentStep,
    brideName,
    groomName,
    weddingDate,
    themeId,
    events,
    coverPhotoName,
    story,
    updateField,
    updateEvent,
    addEvent,
    removeEvent,
    moveEvent,
  } = useWizardStore();
  const coupleForm = useForm<CoupleFormValues>({
    resolver: zodResolver(coupleSchema),
    mode: "onChange",
    values: {
      brideName,
      groomName,
      weddingDate,
    },
  });
  const brideNameField = coupleForm.register("brideName");
  const groomNameField = coupleForm.register("groomName");
  const weddingDateField = coupleForm.register("weddingDate");
  const [coverPreviewUrl, setCoverPreviewUrl] = React.useState("");
  const [coverStatus, setCoverStatus] = React.useState("");
  const [weddingId, setWeddingId] = React.useState<string | null>(null);
  const [saveStatus, setSaveStatus] = React.useState("Draft not created");
  const [manualSlug, setManualSlug] = React.useState("");
  const [publishStatus, setPublishStatus] = React.useState("");

  React.useEffect(() => {
    return () => {
      if (coverPreviewUrl) {
        URL.revokeObjectURL(coverPreviewUrl);
      }
    };
  }, [coverPreviewUrl]);

  async function handleCoverFile(file?: File) {
    if (!file) {
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setCoverStatus("Choose a photo under 10MB.");
      return;
    }

    setCoverStatus("Compressing photo...");

    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.2,
        maxWidthOrHeight: 1600,
        fileType: "image/webp",
        useWebWorker: true,
      });

      if (coverPreviewUrl) {
        URL.revokeObjectURL(coverPreviewUrl);
      }

      setCoverPreviewUrl(URL.createObjectURL(compressed));
      updateField("coverPhotoName", compressed.name.replace(/\.[^.]+$/, ".webp"));
      setCoverStatus(`${Math.ceil(compressed.size / 1024)}KB WebP preview ready.`);
    } catch (error) {
      setCoverStatus(error instanceof Error ? error.message : "Could not compress this photo.");
    }
  }

  React.useEffect(() => {
    if (!brideName || !groomName || !weddingDate) {
      setSaveStatus("Add couple details to start autosave");
      return;
    }

    const timeout = window.setTimeout(() => {
      async function saveDraft() {
        setSaveStatus("Saving...");

        const payload = {
          brideName,
          groomName,
          weddingDate,
          themeId,
          story: story || null,
        };

        try {
          const response = await fetch(weddingId ? `/api/weddings/${weddingId}` : "/api/weddings", {
            method: weddingId ? "PATCH" : "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          });

          const data = (await response.json().catch(() => ({}))) as { id?: string; error?: string };

          if (!response.ok) {
            throw new Error(data.error ?? "Could not save draft.");
          }

          if (data.id) {
            setWeddingId(data.id);
          }

          setSaveStatus("Saved");
        } catch (error) {
          setSaveStatus(error instanceof Error ? error.message : "Could not save draft.");
        }
      }

      void saveDraft();
    }, 10000);

    return () => window.clearTimeout(timeout);
  }, [brideName, groomName, weddingDate, themeId, story, weddingId]);

  React.useEffect(() => {
    if (brideName && groomName && weddingDate && !manualSlug) {
      const year = new Date(`${weddingDate}T00:00:00`).getFullYear();
      setManualSlug(`${brideName}-${groomName}-${year}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
    }
  }, [brideName, groomName, weddingDate, manualSlug]);

  async function publishWedding() {
    if (!weddingId) {
      setPublishStatus("Save the draft before publishing.");
      return;
    }

    setPublishStatus("Publishing...");

    try {
      const response = await fetch(`/api/weddings/${weddingId}/publish`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isPublished: true,
          slug: manualSlug,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { slug?: string; error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Could not publish.");
      }

      setPublishStatus(`Published at /invite/${data.slug}`);
    } catch (error) {
      setPublishStatus(error instanceof Error ? error.message : "Could not publish.");
    }
  }

  return (
    <div className="container grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="space-y-6">
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">Step {currentStep} of 5</p>
          <p className="text-sm text-muted-foreground">{saveStatus}</p>
          <div className="grid grid-cols-5 gap-2">
            {steps.map((step, index) => {
              const stepNumber = index + 1;
              return (
                <button
                  key={step}
                  type="button"
                  className={cn(
                    "h-11 rounded-md border text-xs font-medium transition-colors sm:text-sm",
                    currentStep === stepNumber
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground",
                  )}
                  onClick={() => setCurrentStep(stepNumber)}
                >
                  {step}
                </button>
              );
            })}
          </div>
        </div>

        {currentStep === 1 ? (
          <Card>
            <CardHeader>
              <CardTitle>Couple details</CardTitle>
              <CardDescription>Names and the main wedding date.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="bride-name">Bride name</Label>
                <Input
                  id="bride-name"
                  {...brideNameField}
                  onChange={(event) => {
                    brideNameField.onChange(event);
                    updateField("brideName", event.target.value);
                  }}
                />
                {coupleForm.formState.errors.brideName ? (
                  <p className="text-sm text-destructive">{coupleForm.formState.errors.brideName.message}</p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="groom-name">Groom name</Label>
                <Input
                  id="groom-name"
                  {...groomNameField}
                  onChange={(event) => {
                    groomNameField.onChange(event);
                    updateField("groomName", event.target.value);
                  }}
                />
                {coupleForm.formState.errors.groomName ? (
                  <p className="text-sm text-destructive">{coupleForm.formState.errors.groomName.message}</p>
                ) : null}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="wedding-date">Wedding date</Label>
                <Input
                  id="wedding-date"
                  type="date"
                  {...weddingDateField}
                  onChange={(event) => {
                    weddingDateField.onChange(event);
                    updateField("weddingDate", event.target.value);
                  }}
                />
                {coupleForm.formState.errors.weddingDate ? (
                  <p className="text-sm text-destructive">{coupleForm.formState.errors.weddingDate.message}</p>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ) : null}

        {currentStep === 2 ? (
          <Card>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
              <CardDescription>Choose a starting visual direction.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  className={cn(
                    "h-28 rounded-lg border bg-background p-4 text-left transition-colors",
                    themeId === theme.id ? "border-primary ring-2 ring-primary/20" : "border-border",
                  )}
                  onClick={() => updateField("themeId", theme.id)}
                >
                  <span className={cn("mb-4 block h-8 rounded-md", theme.accent)} />
                  <span className="font-medium">{theme.name}</span>
                </button>
              ))}
            </CardContent>
          </Card>
        ) : null}

        {currentStep === 3 ? (
          <Card>
            <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
              <div>
                <CardTitle>Events</CardTitle>
                <CardDescription>Add ceremonies in guest-facing order.</CardDescription>
              </div>
              <Button type="button" size="sm" onClick={addEvent}>
                <Plus className="mr-2 size-4" aria-hidden="true" />
                Add
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {events.map((event, index) => (
                <div key={event.id} className="rounded-lg border p-4">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">Event {index + 1}</p>
                    <div className="flex gap-1">
                      <Button type="button" size="icon" variant="ghost" onClick={() => moveEvent(event.id, "up")} aria-label="Move up">
                        <ArrowUp className="size-4" />
                      </Button>
                      <Button type="button" size="icon" variant="ghost" onClick={() => moveEvent(event.id, "down")} aria-label="Move down">
                        <ArrowDown className="size-4" />
                      </Button>
                      <Button type="button" size="icon" variant="ghost" onClick={() => removeEvent(event.id)} aria-label="Remove event">
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input value={event.name} onChange={(change) => updateEvent(event.id, { name: change.target.value })} aria-label="Event name" />
                    <Input type="date" value={event.eventDate} onChange={(change) => updateEvent(event.id, { eventDate: change.target.value })} aria-label="Event date" />
                    <Input type="time" value={event.startTime} onChange={(change) => updateEvent(event.id, { startTime: change.target.value })} aria-label="Start time" />
                    <Input type="time" value={event.endTime} onChange={(change) => updateEvent(event.id, { endTime: change.target.value })} aria-label="End time" />
                    <Input value={event.venueName} onChange={(change) => updateEvent(event.id, { venueName: change.target.value })} placeholder="Venue name" />
                    <Input value={event.dressCode} onChange={(change) => updateEvent(event.id, { dressCode: change.target.value })} placeholder="Dress code" />
                    <Textarea className="sm:col-span-2" value={event.venueAddress} onChange={(change) => updateEvent(event.id, { venueAddress: change.target.value })} placeholder="Venue address" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : null}

        {currentStep === 4 ? (
          <Card>
            <CardHeader>
              <CardTitle>Cover photo</CardTitle>
              <CardDescription>Drag in a photo or choose one from your device.</CardDescription>
            </CardHeader>
            <CardContent>
              <Label
                htmlFor="cover-photo"
                className="relative flex min-h-60 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed bg-muted/40 p-6 text-center"
                onDragOver={(event) => {
                  event.preventDefault();
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  void handleCoverFile(event.dataTransfer.files[0]);
                }}
              >
                {coverPreviewUrl ? (
                  <Image
                    src={coverPreviewUrl}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <>
                    <Upload className="mb-3 size-8 text-muted-foreground" aria-hidden="true" />
                    <span className="font-medium">{coverPhotoName || "Choose a photo"}</span>
                    <span className="mt-1 text-sm text-muted-foreground">JPG, PNG, or HEIC up to 10MB</span>
                  </>
                )}
                {coverPreviewUrl ? (
                  <span className="absolute bottom-3 left-3 rounded-md bg-background/90 px-3 py-1 text-sm font-medium">
                    {coverPhotoName}
                  </span>
                ) : null}
              </Label>
              <Input
                id="cover-photo"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  void handleCoverFile(event.target.files?.[0]);
                }}
              />
              {coverStatus ? <p className="mt-3 text-sm text-muted-foreground">{coverStatus}</p> : null}
            </CardContent>
          </Card>
        ) : null}

        {currentStep === 5 ? (
          <Card>
            <CardHeader>
              <CardTitle>Story</CardTitle>
              <CardDescription>Write 50 to 500 characters, or skip for now.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea value={story} onChange={(event) => updateField("story", event.target.value.slice(0, 500))} placeholder="How did you meet?" />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className={cn("text-sm", story.length > 0 && story.length < 50 ? "text-destructive" : "text-muted-foreground")}>
                  {story.length}/500 characters
                </p>
                <Button type="button" variant="outline" onClick={() => updateField("story", "")}>
                  Skip for now
                </Button>
              </div>
              <div className="space-y-3 rounded-lg border p-4">
                <div className="space-y-2">
                  <Label htmlFor="invite-slug">Invite URL slug</Label>
                  <Input
                    id="invite-slug"
                    value={manualSlug}
                    onChange={(event) => setManualSlug(event.target.value)}
                    placeholder="priya-rohan-2026"
                  />
                </div>
                <Button type="button" onClick={publishWedding}>
                  Publish invite
                </Button>
                {publishStatus ? <p className="text-sm text-muted-foreground">{publishStatus}</p> : null}
              </div>
            </CardContent>
          </Card>
        ) : null}

        <div className="flex justify-between gap-3">
          <Button type="button" variant="outline" disabled={currentStep === 1} onClick={() => setCurrentStep(currentStep - 1)}>
            <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
            Back
          </Button>
          <Button type="button" disabled={currentStep === 5} onClick={() => setCurrentStep(currentStep + 1)}>
            Next
            <ArrowRight className="ml-2 size-4" aria-hidden="true" />
          </Button>
        </div>
      </section>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <Card>
          <CardHeader>
            <CardTitle>{brideName || "Bride"} & {groomName || "Groom"}</CardTitle>
            <CardDescription>{weddingDate || "Wedding date"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-secondary p-4">
              <p className="text-sm font-medium">Theme</p>
              <p className="text-sm text-muted-foreground">{themes.find((theme) => theme.id === themeId)?.name}</p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Events</p>
              <div className="space-y-2">
                {events.map((event) => (
                  <div key={event.id} className="rounded-md border p-3 text-sm">
                    <p className="font-medium">{event.name}</p>
                    <p className="text-muted-foreground">{event.eventDate || "Date pending"} · {event.startTime}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
