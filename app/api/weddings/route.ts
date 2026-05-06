import { NextResponse, type NextRequest } from "next/server";
import { badRequest, serverError, unauthorized } from "@/lib/api/responses";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { normalizeCreateWedding, weddingCreateSchema } from "@/lib/weddings/schemas";

export async function POST(request: NextRequest) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return unauthorized();
  }

  try {
    const body = weddingCreateSchema.parse(await request.json());
    const wedding = normalizeCreateWedding(body);

    const { data, error } = await supabase
      .from("weddings")
      .insert({
        ...wedding,
        user_id: user.id,
      })
      .select("id, slug")
      .single();

    if (error) {
      return serverError(error);
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return badRequest(error);
  }
}
