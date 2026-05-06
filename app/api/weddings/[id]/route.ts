import { NextResponse, type NextRequest } from "next/server";
import { badRequest, serverError, unauthorized } from "@/lib/api/responses";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { normalizePatchWedding, weddingPatchSchema } from "@/lib/weddings/schemas";

type RouteParams = {
  params: {
    id: string;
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
    const body = weddingPatchSchema.parse(await request.json());
    const patch = normalizePatchWedding(body);

    const { data, error } = await supabase
      .from("weddings")
      .update(patch)
      .eq("id", params.id)
      .eq("user_id", user.id)
      .select("id, slug")
      .single();

    if (error) {
      return serverError(error);
    }

    return NextResponse.json(data);
  } catch (error) {
    return badRequest(error);
  }
}
