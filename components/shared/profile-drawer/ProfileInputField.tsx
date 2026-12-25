import React from "react";
import type { LucideIcon } from "lucide-react";

const FIELD_CONTROL_CLASS =
  "w-full text-xs sm:text-sm text-gray-900 bg-transparent outline-none focus:outline-none ring-0 focus:ring-0 font-normal";

interface ProfileFieldShellProps {
  id: string;
  label: string;
  icon: LucideIcon;
  multiline?: boolean;
  children: React.ReactNode;
}

function ProfileFieldShell({ id, label, icon: Icon, multiline = false, children }: ProfileFieldShellProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-gray-700 mb-1">
        {label}
      </label>
      <div
        className={
          multiline
            ? "flex items-start gap-2 px-3 py-2 rounded-lg bg-white border border-gray-200/90 focus-within:border-[#1877F2] transition-colors"
            : "flex items-center gap-2 px-3 py-2.5 rounded-lg bg-white border border-gray-200/90 focus-within:border-[#1877F2] transition-colors"
        }
      >
        <Icon className={multiline ? "w-4 h-4 text-gray-400 shrink-0 mt-1" : "w-4 h-4 text-gray-400 shrink-0"} />
        {children}
      </div>
    </div>
  );
}

type ProfileInputFieldProps = Omit<React.ComponentProps<"input">, "id" | "className"> & {
  id: string;
  label: string;
  icon: LucideIcon;
};

export function ProfileInputField({ id, label, icon, ...inputProps }: ProfileInputFieldProps) {
  return (
    <ProfileFieldShell id={id} label={label} icon={icon}>
      <input id={id} className={FIELD_CONTROL_CLASS} {...inputProps} />
    </ProfileFieldShell>
  );
}

type ProfileTextAreaFieldProps = Omit<React.ComponentProps<"textarea">, "id" | "className"> & {
  id: string;
  label: string;
  icon: LucideIcon;
};

export function ProfileTextAreaField({ id, label, icon, ...textAreaProps }: ProfileTextAreaFieldProps) {
  return (
    <ProfileFieldShell id={id} label={label} icon={icon} multiline>
      <textarea id={id} className={`${FIELD_CONTROL_CLASS} resize-none`} {...textAreaProps} />
    </ProfileFieldShell>
  );
}
