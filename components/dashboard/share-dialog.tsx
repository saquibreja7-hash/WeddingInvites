"use client";

import * as React from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { Copy, Download, MessageCircle, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { getInviteUrl, getWhatsAppShareUrl } from "@/lib/share/url";

type ShareDialogProps = {
  slug: string;
  coupleNames: string;
};

export function ShareDialog({ slug, coupleNames }: ShareDialogProps) {
  const inviteUrl = getInviteUrl(slug);
  const whatsappUrl = getWhatsAppShareUrl(slug, coupleNames);
  const [qrDataUrl, setQrDataUrl] = React.useState("");

  React.useEffect(() => {
    QRCode.toDataURL(inviteUrl, {
      width: 1024,
      margin: 2,
      errorCorrectionLevel: "H",
    }).then(setQrDataUrl);
  }, [inviteUrl]);

  async function copyLink() {
    await navigator.clipboard.writeText(inviteUrl);
    toast({
      title: "Link copied",
      description: inviteUrl,
    });
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <QrCode className="mr-2 size-4" aria-hidden="true" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share invite</DialogTitle>
          <DialogDescription>{inviteUrl}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="mx-auto grid size-56 place-items-center rounded-lg border bg-white p-3">
            {qrDataUrl ? <Image src={qrDataUrl} alt="Invite QR code" width={200} height={200} unoptimized /> : null}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button asChild>
              <a href={whatsappUrl} target="_blank" rel="noreferrer">
                <MessageCircle className="mr-2 size-4" aria-hidden="true" />
                WhatsApp
              </a>
            </Button>
            <Button type="button" variant="outline" onClick={() => void copyLink()}>
              <Copy className="mr-2 size-4" aria-hidden="true" />
              Copy Link
            </Button>
            <Button asChild variant="outline" className="sm:col-span-2">
              <a href={`/api/invite/${slug}/qr?caption=${encodeURIComponent(coupleNames)}`}>
                <Download className="mr-2 size-4" aria-hidden="true" />
                Download QR PNG
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
