import { NextResponse, type NextRequest } from "next/server";
import { badRequest, serverError, unauthorized } from "@/lib/api/responses";
import { getUser } from "@/lib/auth/get-user";
import { rsvpSchema } from "@/lib/rsvp/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { userOwnsWedding } from "@/lib/weddings/access";

type RouteParams = {
  params: {
    id: string;
    rsvpId: string;
  };
};

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const user = await getUser();

  if (!user) {
    return unauthorized();
  }

  const supabase = createSupabaseServerClient();

  try {
    if (!(await userOwnsWedding(supabase, params.id, user.id))) {
      return unauthorized();
    }

    const body = rsvpSchema.parse(await request.json());
    const { error } = await supabase
      .from("rsvps")
      .update({
        guest_name: body.guestName,
        guest_phone: body.guestPhone,
        attending: body.attending,
        guest_count: body.guestCount,
        food_preference: body.foodPreference,
        message: body.message ?? null,
      })
      .eq("id", params.rsvpId)
      .eq("wedding_id", params.id);

    if (error) {
      return serverError(error);
    }

    await supabase.from("rsvp_events").delete().eq("rsvp_id", params.rsvpId);

    if (body.eventIds.length > 0) {
      const { error: eventError } = await supabase.from("rsvp_events").insert(
        body.eventIds.map((eventId) => ({
          rsvp_id: params.rsvpId,
          event_id: eventId,
        })),
      );

      if (eventError) {
        return serverError(eventError);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return badRequest(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const user = await getUser();

  if (!user) {
    return unauthorized();
  }

  const supabase = createSupabaseServerClient();

  try {
    if (!(await userOwnsWedding(supabase, params.id, user.id))) {
      return unauthorized();
    }

    const { error } = await supabase
      .from("rsvps")
      .delete()
      .eq("id", params.rsvpId)
      .eq("wedding_id", params.id);

    if (error) {
      return serverError(error);
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return serverError(error);
  }
}
