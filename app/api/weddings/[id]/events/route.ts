import { NextResponse, type NextRequest } from "next/server";
import { badRequest, serverError, unauthorized } from "@/lib/api/responses";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { userOwnsWedding } from "@/lib/weddings/access";
import { eventCreateSchema, normalizeEvent } from "@/lib/weddings/schemas";

type RouteParams = {
  params: {
    id: string;
  };
};

export async function POST(request: NextRequest, { params }: RouteParams) {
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

    const body = eventCreateSchema.parse(await request.json());
    const event = normalizeEvent(body);

    const { data, error } = await supabase
      .from("events")
      .insert({
        ...event,
        wedding_id: params.id,
      })
      .select("id")
      .single();

    if (error) {
      return serverError(error);
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return badRequest(error);
  }
}
