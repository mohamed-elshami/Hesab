import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "danger-outline";
type ButtonSize = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary hover:opacity-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
  secondary:
    "bg-surface-container text-on-surface border border-outline-variant hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-primary/30",
  ghost:
    "bg-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low",
  danger:
    "bg-error text-white border border-error hover:opacity-95 focus-visible:ring-2 focus-visible:ring-error focus-visible:ring-offset-2",
  "danger-outline":
    "bg-surface-container text-on-error-container border border-outline-variant hover:bg-error-container focus-visible:ring-2 focus-visible:ring-error/30",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-2.5 py-1.5 text-label-md",
  md: "px-4 py-2.5 text-label-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded font-label transition-colors duration-state-change ease-state-change focus-visible:outline-none disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
