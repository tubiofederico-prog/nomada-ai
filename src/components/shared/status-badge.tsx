import { Badge } from "@/components/ui/badge";
import { statusColor, type LeadStatus } from "@/lib/data";

const channelVariant: Record<string, string> = {
  WhatsApp: "success",
  Instagram: "purple",
  Facebook: "info",
  Web: "default",
  Referido: "warning",
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <Badge variant={statusColor[status] as never}>{status}</Badge>;
}

export function ChannelBadge({ channel }: { channel: string }) {
  return <Badge variant={(channelVariant[channel] ?? "slate") as never}>{channel}</Badge>;
}
