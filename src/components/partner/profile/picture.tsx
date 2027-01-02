"use client";

import { Loader2, Trash2, Upload } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui";
import { usePick } from "@/lib/pick-language";

/** Upload, replace and remove buttons for one picture. */
export function PictureButtons({
  hasPicture,
  busy,
  onPick,
  onRemove,
}: {
  hasPicture: boolean;
  busy: boolean;
  onPick: (file: File) => void;
  onRemove?: () => void;
}) {
  const { t } = usePick();
  const ref = React.useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-wrap gap-2">
      <input
        ref={ref}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onPick(file);
        }}
      />
      <Button size="sm" variant="secondary" disabled={busy} onClick={() => ref.current?.click()}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
        {hasPicture ? t("Replace", "বদলান", "बदलें") : t("Upload", "আপলোড করুন", "अपलोड करें")}
      </Button>
      {hasPicture && onRemove && (
        <Button size="sm" variant="ghost" className="text-danger" disabled={busy} onClick={onRemove}>
          <Trash2 className="size-4" />
          {t("Remove", "মুছুন", "हटाएं")}
        </Button>
      )}
    </div>
  );
}
