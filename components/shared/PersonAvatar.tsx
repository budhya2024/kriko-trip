import Image from "next/image";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

interface PersonAvatarProps {
  name: string;
  src?: string | null | undefined;
  className?: string;
}

export default function PersonAvatar({ name, src, className }: PersonAvatarProps) {
  return (
    <div
      className={cn(
        "relative rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-gradient-to-br from-[#1877F2] to-[#03ADFF] text-white font-semibold text-sm",
        className,
      )}
    >
      {src ? (
        <Image src={src} alt={name} fill sizes="48px" className="object-cover" />
      ) : (
        <span aria-label={name}>{getInitials(name)}</span>
      )}
    </div>
  );
}
