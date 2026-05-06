import { clientEnv } from "@/lib/env";

export function getSiteUrl() {
  return clientEnv.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export function getInviteUrl(slug: string) {
  return new URL(`/invite/${slug}`, getSiteUrl()).toString();
}

export function getWhatsAppShareUrl(slug: string, coupleNames: string) {
  const inviteUrl = getInviteUrl(slug);
  const text = `You're invited to ${coupleNames}'s wedding. View the invite and RSVP here: ${inviteUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
