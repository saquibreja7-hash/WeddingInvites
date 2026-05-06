import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitePage } from "@/components/invite/invite-page";
import { getInviteBySlug, getPublishedInviteSlugs } from "@/lib/invite/data";
import { formatInviteDate } from "@/lib/invite/format";

type InviteRouteProps = {
  params: {
    slug: string;
  };
};

export const revalidate = 60;

export async function generateStaticParams() {
  const weddings = await getPublishedInviteSlugs();
  return weddings.map((wedding) => ({
    slug: wedding.slug,
  }));
}

export async function generateMetadata({ params }: InviteRouteProps): Promise<Metadata> {
  const wedding = await getInviteBySlug(params.slug);

  if (!wedding) {
    return {
      title: "Invite not found",
    };
  }

  const title = `${wedding.brideName} & ${wedding.groomName}`;
  const description = `Join us on ${formatInviteDate(wedding.weddingDate)}.`;
  const image = `/api/og/invite?slug=${encodeURIComponent(wedding.slug)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function PublicInvitePage({ params }: InviteRouteProps) {
  const wedding = await getInviteBySlug(params.slug);

  if (!wedding) {
    notFound();
  }

  return <InvitePage wedding={wedding} />;
}
