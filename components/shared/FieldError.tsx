import { cn } from "@/lib/utils";

interface FieldErrorProps {
  id: string;
  message?: string | undefined;
  className?: string;
}

export default function FieldError({ id, message, className }: FieldErrorProps) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} role="alert" className={cn("mt-1 text-xs text-rose-600", className)}>
      {message}
    </p>
  );
}
