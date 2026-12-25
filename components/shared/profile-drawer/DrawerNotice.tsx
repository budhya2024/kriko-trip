import { AlertCircle, CheckCircle2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type NoticeTone = "success" | "error";

const NOTICE_TONES: Record<NoticeTone, { Icon: LucideIcon; boxClassName: string; iconClassName: string }> = {
  success: { Icon: CheckCircle2, boxClassName: "bg-emerald-50 text-emerald-800", iconClassName: "text-emerald-600" },
  error: { Icon: AlertCircle, boxClassName: "bg-rose-50 text-rose-800", iconClassName: "text-rose-600" },
};

interface DrawerNoticeProps {
  tone: NoticeTone;
  message: string;
  className?: string;
}

export default function DrawerNotice({ tone, message, className = "p-3 duration-150" }: DrawerNoticeProps) {
  const { Icon, boxClassName, iconClassName } = NOTICE_TONES[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("rounded-lg text-xs font-medium flex items-center gap-2 animate-in fade-in", boxClassName, className)}
    >
      <Icon className={cn("w-4 h-4 shrink-0", iconClassName)} />
      <span>{message}</span>
    </div>
  );
}
