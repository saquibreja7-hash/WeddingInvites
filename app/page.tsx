import { CalendarDays, MessageCircle, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    icon: CalendarDays,
    title: "Multi-event timelines",
    description: "Haldi, Mehendi, Sangeet, Wedding, and Reception details in one mobile invite.",
  },
  {
    icon: MessageCircle,
    title: "Guest RSVP tracking",
    description: "Guests respond without signup while hosts track attendance and food preferences.",
  },
  {
    icon: QrCode,
    title: "WhatsApp and QR sharing",
    description: "Share the invite link, QR code, and event updates through familiar channels.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <section className="container grid min-h-screen content-center gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_0.9fr] lg:items-center">
        <div className="max-w-2xl space-y-7">
          <p className="text-sm font-medium uppercase tracking-widest text-accent">
            Digital wedding invitations for India
          </p>
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold leading-tight text-foreground sm:text-5xl lg:text-6xl">
              ShaadiInvite
            </h1>
            <p className="max-w-xl text-lg leading-8 text-muted-foreground">
              Create a beautiful wedding site, share it on WhatsApp, and manage RSVPs across every ceremony.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg">Create free invite</Button>
            <Button size="lg" variant="outline">
              Preview demo
            </Button>
          </div>
        </div>

        <div className="grid gap-4">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader className="flex-row items-center gap-4 space-y-0">
                <span className="grid size-11 place-items-center rounded-md bg-secondary text-primary">
                  <feature.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="hidden" />
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
