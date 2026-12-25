import { Loader2 } from "lucide-react";

interface DrawerSubmitButtonProps {
  label: string;
  isBusy: boolean;
}

export default function DrawerSubmitButton({ label, isBusy }: DrawerSubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isBusy}
      className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#00285C] text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer outline-none focus:outline-none flex items-center justify-center gap-2 disabled:opacity-50"
    >
      {isBusy && <Loader2 className="w-4 h-4 animate-spin" />}
      <span>{label}</span>
    </button>
  );
}
