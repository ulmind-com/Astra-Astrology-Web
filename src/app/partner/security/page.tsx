"use client";

import { SecuritySettings } from "@/components/account/security-settings";
import { PageTitle } from "@/components/partner/page-title";
import { Alert } from "@/components/ui";
import { usePick } from "@/lib/pick-language";

export default function PartnerSecurityPage() {
  const { t } = usePick();
  return (
    <>
      <PageTitle title={t("Security", "নিরাপত্তা", "सुरक्षा")} />
      <div className="space-y-5">
        <Alert
          tone="info"
          title={t(
            "Did you use a fingerprint on admin.divinlink.com?",
            "admin.divinlink.com-এ আঙুলের ছাপ ব্যবহার করতেন?",
            "क्या admin.divinlink.com पर फ़िंगरप्रिंट इस्तेमाल करते थे?",
          )}
        >
          {t(
            "A fingerprint works only on the site where it was added. Add this device once more here.",
            "যে সাইটে যোগ করা হয়, আঙুলের ছাপ শুধু সেখানেই কাজ করে। এখানে এই ডিভাইস আর একবার যোগ করুন।",
            "फ़िंगरप्रिंट केवल उसी साइट पर काम करता है जहां जोड़ा गया। यहां यह डिवाइस एक बार फिर जोड़ें।",
          )}
        </Alert>
        <SecuritySettings />
      </div>
    </>
  );
}
