import { NextResponse, type NextRequest } from "next/server";
import { badRequest, serverError } from "@/lib/api/responses";
import { rsvpSchema } from "@/lib/rsvp/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getRsvpLimit } from "@/lib/auth/check-plan";
import type { AppPlan } from "@/lib/payments/plans";

type RouteParams = {
  params: {
    slug: string;
  };
};

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const body = rsvpSchema.parse(await request.json());
    const supabase = createSupabaseServerClient();
    const { data: wedding, error: weddingError } = await supabase
      .from("weddings")
      .select("id, user_id, users(plan)")
      .eq("slug", params.slug)
      .eq("is_published", true)
      .single();

    if (weddingError || !wedding) {
      return NextResponse.json({ error: "Invite not found." }, { status: 404 });
    }

    const { data: existing } = await supabase
      .from("rsvps")
      .select("id")
      .eq("wedding_id", wedding.id)
      .eq("guest_phone", body.guestPhone)
      .maybeSingle();

    if (!existing) {
      const hostPlan = getWeddingHostPlan(wedding);
      const limit = getRsvpLimit(hostPlan);

      if (Number.isFinite(limit)) {
        const { count, error: countError } = await supabase
          .from("rsvps")
          .select("id", { count: "exact", head: true })
          .eq("wedding_id", wedding.id);

        if (countError) {
          return serverError(countError);
        }

        if ((count ?? 0) >= limit) {
          return NextResponse.json(
            {
              error: "This invite has reached its RSVP limit.",
              upgradeRequired: true,
            },
            { status: 402 },
          );
        }
      }
    }

    const { data: rsvp, error: rsvpError } = await supabase
      .from("rsvps")
      .upsert(
        {
          wedding_id: wedding.id,
          guest_name: body.guestName,
          guest_phone: body.guestPhone,
          attending: body.attending,
          guest_count: body.guestCount,
          food_preference: body.foodPreference,
          message: body.message ?? null,
        },
        {
          onConflict: "wedding_id,guest_phone",
        },
      )
      .select("id")
      .single();

    if (rsvpError || !rsvp) {
      return serverError(rsvpError);
    }

    const { error: deleteError } = await supabase.from("rsvp_events").delete().eq("rsvp_id", rsvp.id);

    if (deleteError) {
      return serverError(deleteError);
    }

    if (body.eventIds.length > 0) {
      const { error: eventError } = await supabase.from("rsvp_events").insert(
        body.eventIds.map((eventId) => ({
          rsvp_id: rsvp.id,
          event_id: eventId,
        })),
      );

      if (eventError) {
        return serverError(eventError);
      }
    }

    return NextResponse.json({
      status: existing ? "updated" : "created",
    });
  } catch (error) {
    return badRequest(error);
  }
}

function getWeddingHostPlan(wedding: { users?: { plan?: string } | Array<{ plan?: string }> | null }) {
  const users = wedding.users;
  const plan = Array.isArray(users) ? users[0]?.plan : users?.plan;

  if (plan === "pro" || plan === "premium" || plan === "royal") {
    return plan satisfies AppPlan;
  }

  return "free";
}
