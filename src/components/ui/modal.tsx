"use client";

import { X } from "lucide-react";
import * as React from "react";

import { Button } from "./button";
import { usePick } from "@/lib/pick-language";
import { cn } from "@/lib/utils";

/**
 * A dialog built on <dialog>, so focus trapping, Escape and the backdrop come
 * from the platform instead of being re-implemented.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const { t } = usePick();
  const ref = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Escape and the close button both land here.
  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handle = (event: Event) => {
      event.preventDefault();
      onClose();
    };
    dialog.addEventListener("cancel", handle);
    return () => dialog.removeEventListener("cancel", handle);
  }, [onClose]);

  const widths = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl" };

  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      className={cn(
        "m-auto w-[calc(100vw-2rem)] rounded-[18px] border-0 bg-surface-raised p-0 open:animate-[dl-pop-drop_0.45s_cubic-bezier(0.16,1,0.3,1)_both]",
        "text-foreground shadow-[0_30px_80px_rgba(90,50,40,0.25)] backdrop:bg-ink-900/40 backdrop:backdrop-blur-sm",
        widths[size],
      )}
      // Clicking the backdrop (but not the panel) closes it.
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="flex items-start justify-between gap-4 px-8 pt-8">
        <div className="min-w-0">
          <h2 id="modal-title" className="text-2xl">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label={t("Close", "বন্ধ করুন", "बंद करें")}>
          <X className="size-4" />
        </Button>
      </div>

      {children && <div className="px-8 py-4">{children}</div>}
      {footer && (
        <div className="flex justify-end gap-2 px-8 pb-8 pt-4">
          {footer}
        </div>
      )}
    </dialog>
  );
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  tone = "danger",
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  tone?: "danger" | "primary";
  loading?: boolean;
}) {
  const { t } = usePick();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {t("Cancel", "বাতিল", "रद्द करें")}
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
