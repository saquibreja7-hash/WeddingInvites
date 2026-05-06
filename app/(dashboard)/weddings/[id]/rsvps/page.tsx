import { notFound } from "next/navigation";
import { RsvpDashboard } from "@/components/dashboard/rsvp-dashboard";
import { requireUser } from "@/lib/auth/get-user";
import { getWeddingRsvps } from "@/lib/rsvp/dashboard-data";

type RsvpsPageProps = {
  params: {
    id: string;
  };
};

export default async function RsvpsPage({ params }: RsvpsPageProps) {
  const user = await requireUser();
  const rsvps = await getWeddingRsvps(params.id, user.id);

  if (!rsvps) {
    notFound();
  }

  return (
    <main className="container min-h-screen py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold">RSVPs</h1>
        <p className="text-muted-foreground">Track attendance, food preferences, and selected events.</p>
      </div>
      <RsvpDashboard weddingId={params.id} initialRsvps={rsvps} />
    </main>
  );
}
