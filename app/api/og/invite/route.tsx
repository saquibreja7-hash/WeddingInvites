import { ImageResponse } from "next/og";
import { type NextRequest } from "next/server";
import { getInviteBySlug } from "@/lib/invite/data";
import { formatInviteDate } from "@/lib/invite/format";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") ?? "";
  const wedding = await getInviteBySlug(slug);

  if (!wedding) {
    return new Response("Not found", { status: 404 });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #7f1232, #f4c76b)",
          color: "white",
        }}
      >
        <div style={{ fontSize: 36, letterSpacing: 8, textTransform: "uppercase", color: "#fff0bf" }}>
          ShaadiInvite
        </div>
        <div style={{ marginTop: 40, fontSize: 92, fontWeight: 700 }}>
          {wedding.brideName} & {wedding.groomName}
        </div>
        <div style={{ marginTop: 28, fontSize: 42 }}>{formatInviteDate(wedding.weddingDate)}</div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
