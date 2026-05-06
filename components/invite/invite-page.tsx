import Image from "next/image";
import { CalendarDays, MapPin } from "lucide-react";
import type { InviteWedding } from "@/lib/invite/data";
import { formatInviteDate, formatInviteTime, getCountdownLabel } from "@/lib/invite/format";
import { Button } from "@/components/ui/button";
import { RsvpDialog } from "@/components/invite/rsvp-dialog";

type InvitePageProps = {
  wedding: InviteWedding;
};

export function InvitePage({ wedding }: InvitePageProps) {
  return (
    <main className="min-h-screen bg-[#fbf8f1] text-[#21150f]">
      <section className="relative min-h-[92vh] overflow-hidden">
        {wedding.coverImageUrl ? (
          <Image
            src={wedding.coverImageUrl}
            alt=""
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(135deg,#7f1232,#f4c76b_55%,#0f766e)]" />
        )}
        <div className="absolute inset-0 bg-black/35" />
        <div className="container relative flex min-h-[92vh] flex-col justify-end pb-16 pt-16 text-white">
          <div className="max-w-3xl space-y-5">
            <div className="space-y-2">
              {wedding.hosts.map((host) => (
                <p key={host} className="text-sm font-medium uppercase tracking-widest text-[#f7d98a]">
                  {host}
                </p>
              ))}
            </div>
            <h1 className="text-5xl font-semibold leading-tight sm:text-7xl">
              {wedding.brideName} & {wedding.groomName}
            </h1>
            <div className="flex flex-col gap-3 text-lg sm:flex-row sm:items-center">
              <span>{formatInviteDate(wedding.weddingDate)}</span>
              <span className="hidden sm:inline">/</span>
              <span>{getCountdownLabel(wedding.weddingDate)}</span>
            </div>
          </div>
        </div>
      </section>

      {wedding.story ? (
        <section className="container py-12 sm:py-16">
          <div className="max-w-3xl space-y-4">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">How We Met</p>
            <p className="text-2xl leading-10 text-[#3b2a22]">{wedding.story}</p>
          </div>
        </section>
      ) : null}

      <section className="border-y border-[#eadcc5] bg-white py-12 sm:py-16">
        <div className="container space-y-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Events</p>
            <h2 className="mt-2 text-3xl font-semibold">Wedding timeline</h2>
          </div>
          <div className="space-y-5">
            {wedding.events.map((event) => (
              <article key={event.id} className="grid gap-4 rounded-lg border border-[#eadcc5] bg-[#fffdfa] p-5 shadow-sm sm:grid-cols-[160px_1fr]">
                <div className="sticky top-4 self-start rounded-md bg-[#f7ecd3] p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-primary">
                    <CalendarDays className="size-4" aria-hidden="true" />
                    {formatInviteDate(event.eventDate)}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {formatInviteTime(event.startTime)}
                    {event.endTime ? ` - ${formatInviteTime(event.endTime)}` : ""}
                  </p>
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-2xl font-semibold">{event.name}</h3>
                    {event.description ? <p className="mt-2 text-muted-foreground">{event.description}</p> : null}
                  </div>
                  <div className="space-y-2 text-sm">
                    <p className="font-medium">{event.venueName}</p>
                    <p className="text-muted-foreground">{event.venueAddress}</p>
                    {event.dressCode ? <p>Dress code: {event.dressCode}</p> : null}
                  </div>
                  <Button asChild variant="outline">
                    <a href={event.mapLink} target="_blank" rel="noreferrer">
                      <MapPin className="mr-2 size-4" aria-hidden="true" />
                      Get Directions
                    </a>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="container pb-28 pt-10 text-center text-sm text-muted-foreground sm:pb-10">
        Made with love on ShaadiInvite
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-4 backdrop-blur sm:hidden">
        <RsvpDialog wedding={wedding} />
      </div>
      <div className="fixed bottom-6 right-6 z-40 hidden sm:block">
        <RsvpDialog wedding={wedding} />
      </div>
    </main>
  );
}
