"use client";

import type { LucideIcon } from "lucide-react";
import * as React from "react";

import { Avatar, Button } from "@/components/ui";

/** The pop-up for anything that needs an answer now. */
export function LiveCard({
  icon: Icon,
  kind,
  name,
  photo,
  detail,
  children,
  declineLabel,
  acceptLabel,
  onDecline,
  onAccept,
  declining,
  accepting,
}: {
  icon: LucideIcon;
  kind: string;
  name: string;
  photo?: string | null;
  detail: string;
  children?: React.ReactNode;
  declineLabel: string;
  acceptLabel: string;
  onDecline: () => void;
  onAccept: () => void;
  declining: boolean;
  accepting: boolean;
}) {
  return (
    <div
      role="alertdialog"
      aria-label={kind}
      className="fixed inset-x-0 bottom-0 z-[70] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:inset-auto sm:right-6 sm:top-6 sm:w-96 sm:p-0"
    >
      <div className="card-surface overflow-hidden rounded-2xl border border-border shadow-2xl">
        <div className="bg-brand-300 px-5 py-4 text-brand-950">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Icon className="size-4" />
            {kind}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <Avatar src={photo} name={name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold">{name}</p>
              <p className="text-sm">{detail}</p>
            </div>
          </div>
        </div>
        {children && <div className="space-y-2 px-5 pt-4 text-sm">{children}</div>}
        <div className="flex gap-3 p-4">
          <Button
            variant="secondary"
            className="flex-1"
            loading={declining}
            disabled={declining || accepting}
            onClick={onDecline}
          >
            {declineLabel}
          </Button>
          <Button
            className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
            loading={accepting}
            disabled={declining || accepting}
            onClick={onAccept}
          >
            {acceptLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
