import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { badRequest, serverError, unauthorized } from "@/lib/api/responses";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSlugAllowed, slugify } from "@/lib/weddings/slug";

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
    const body = (await request.json().catch(() => ({}))) as {
      isPublished?: boolean;
      slug?: string;
    };
    const patch: { is_published: boolean; slug?: string } = {
      is_published: body.isPublished ?? true,
    };

    if (body.slug) {
      const slug = slugify(body.slug);
      if (!slug || !isSlugAllowed(slug)) {
        return badRequest(new Error("Slug is not allowed."));
      }
      patch.slug = slug;
    }

    const { data, error } = await supabase
      .from("weddings")
      .update(patch)
      .eq("id", params.id)
      .eq("user_id", user.id)
      .select("id, slug, is_published")
      .single();

    if (error) {
      return serverError(error);
    }

    revalidatePath(`/invite/${data.slug}`);

    return NextResponse.json(data);
  } catch (error) {
    return badRequest(error);
  }
}
