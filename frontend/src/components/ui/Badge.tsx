import type { ReactNode } from "react";

export type BadgeVariant =
  | "success"
  | "warning"
  | "error"
  | "neutral"
  | "primary";

interface BadgeProps {
  variant?: BadgeVariant;
  withDot?: boolean;
  className?: string;
  children: ReactNode;
}

const badgeStyles: Record<BadgeVariant, { container: string; dot: string }> = {
  success: {
    container: "bg-success-container text-on-success-container",
    dot: "bg-success",
  },
  warning: {
    container: "bg-warning-container text-on-warning-container",
    dot: "bg-warning",
  },
  error: {
    container: "bg-error-container text-on-error-container",
    dot: "bg-error",
  },
  neutral: {
    container: "bg-surface-container-low text-on-surface-variant",
    dot: "bg-outline",
  },
  primary: {
    container: "bg-primary-container text-on-primary-container",
    dot: "bg-primary",
  },
};

export function Badge({
  variant = "neutral",
  withDot = false,
  className = "",
  children,
}: BadgeProps) {
  const styles = badgeStyles[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-md whitespace-nowrap ${styles.container} ${className}`}
    >
      {withDot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${styles.dot}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
