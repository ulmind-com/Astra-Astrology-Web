import { pick } from "@/lib/pick-language";
import type { AstrologyLanguage } from "@/types";

export function LoadNote({ language, failed }: { language: AstrologyLanguage; failed: boolean }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted-foreground" role="status">
      {failed
        ? pick(language, "Could not load this section. Please refresh the page.", "এই অংশটি খোলা যায়নি। পেজটি আবার রিফ্রেশ করুন।", "यह भाग नहीं खुल सका। कृपया पेज रिफ़्रेश करें।")
        : pick(language, "Loading…", "লোড হচ্ছে…", "लोड हो रहा है…")}
    </div>
  );
}
