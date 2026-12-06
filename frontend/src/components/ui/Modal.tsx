import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidthClass?: string;
  /** When true, Escape / backdrop / close button are disabled. */
  preventClose?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidthClass = "max-w-lg",
  preventClose = false,
}: ModalProps) {
  const { t } = useLocale();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !preventClose) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, preventClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 bg-on-surface/40 flex items-center justify-center p-4 sm:p-6"
      onClick={() => {
        if (!preventClose) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="hesab-modal-title"
        aria-describedby={description ? "hesab-modal-desc" : undefined}
        onClick={(event) => event.stopPropagation()}
        className={`w-full ${maxWidthClass} rounded-xl bg-surface-container border border-outline-variant shadow-xl overflow-hidden flex flex-col max-h-[90vh]`}
      >
        <header className="px-6 py-4 border-b border-outline-variant flex items-start justify-between gap-4 shrink-0">
          <div className="flex flex-col gap-0.5">
            <h2
              id="hesab-modal-title"
              className="font-title text-title-lg text-on-surface"
            >
              {title}
            </h2>
            {description && (
              <p
                id="hesab-modal-desc"
                className="font-body text-body-sm text-on-surface-variant"
              >
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={preventClose}
            aria-label={t("common.closeModal")}
            className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <div className="overflow-y-auto">{children}</div>
      </section>
    </div>
  );
}
