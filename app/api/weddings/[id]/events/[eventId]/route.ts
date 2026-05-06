import { NextResponse, type NextRequest } from "next/server";
import { badRequest, serverError, unauthorized } from "@/lib/api/responses";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { userOwnsWedding } from "@/lib/weddings/access";
import { eventPatchSchema, normalizeEvent } from "@/lib/weddings/schemas";

type RouteParams = {
  params: {
    id: string;
    eventId: string;
  };
};

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return unauthorized();
  }

  try {
    if (!(await userOwnsWedding(supabase, params.id, user.id))) {
      return unauthorized();
    }

    const body = eventPatchSchema.parse(await request.json());
    const event = normalizeEvent(body);

    const { data, error } = await supabase
      .from("events")
      .update(event)
      .eq("id", params.eventId)
      .eq("wedding_id", params.id)
      .select("id")
      .single();

    if (error) {
      return serverError(error);
    }

    return NextResponse.json(data);
  } catch (error) {
    return badRequest(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return unauthorized();
  }

  try {
    if (!(await userOwnsWedding(supabase, params.id, user.id))) {
      return unauthorized();
    }
  } catch (error) {
    return serverError(error);
  }

  const { error } = await supabase
    .from("events")
    .delete()
    .eq("id", params.eventId)
    .eq("wedding_id", params.id);

  if (error) {
    return serverError(error);
  }

  return new NextResponse(null, { status: 204 });
}
