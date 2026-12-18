"use client";
import { useState, type ReactNode } from "react";
export function AccountForm({
  action,
  children,
  label,
  pendingLabel,
  disabled = false,
  buttonClassName = "button",
}: {
  action: string;
  children: ReactNode;
  label: string;
  pendingLabel: string;
  disabled?: boolean;
  buttonClassName?: string;
}) {
  const [pending, setPending] = useState(false);
  return (
    <form
      action={action}
      method="post"
      className="auth-form"
      aria-busy={pending}
      onSubmit={() => setPending(true)}
    >
      {children}
      <button
        type="submit"
        className={buttonClassName}
        disabled={disabled || pending}
      >
        {pending ? pendingLabel : label}
      </button>
    </form>
  );
}
