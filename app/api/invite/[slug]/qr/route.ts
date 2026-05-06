import { type NextRequest } from "next/server";
import QRCode from "qrcode";
import { getInviteUrl } from "@/lib/share/url";

export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  const { searchParams } = new URL(request.url);
  const caption = searchParams.get("caption");
  const inviteUrl = getInviteUrl(params.slug);
  const dataUrl = await QRCode.toDataURL(inviteUrl, {
    width: 1024,
    margin: 2,
    errorCorrectionLevel: "H",
    color: {
      dark: "#21150f",
      light: "#ffffff",
    },
  });
  const base64 = dataUrl.split(",")[1];
  const png = Buffer.from(base64, "base64");

  if (!caption) {
    return new Response(png, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${params.slug}-qr.png"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="${params.slug}-qr.png"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
