import { NextResponse, type NextRequest } from "next/server";
import { unauthorized } from "@/lib/api/responses";
import { getUser } from "@/lib/auth/get-user";
import { getWeddingRsvps } from "@/lib/rsvp/dashboard-data";
import { toCsv } from "@/lib/rsvp/dashboard";

type RouteParams = {
  params: {
    id: string;
  };
};

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const user = await getUser();

  if (!user) {
    return unauthorized();
  }

  const rsvps = await getWeddingRsvps(params.id, user.id);

  if (!rsvps) {
    return unauthorized();
  }

  return new NextResponse(toCsv(rsvps), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rsvps-${params.id}.csv"`,
    },
  });
}
