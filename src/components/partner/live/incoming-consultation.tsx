"use client";

import { MessageCircle, Phone, Users, Video } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { LiveCard } from "@/components/partner/live/live-card";
import { useActiveCall, useCallActions } from "@/hooks/use-call";
import { useActiveChat, useChatActions } from "@/hooks/use-chat";
import { useIncomingMilan, useMilanActions } from "@/hooks/use-milan";
import { useAlertOn, useLoopingSound } from "@/hooks/use-sound";
import { APPOINTMENT_ERRORS, errorText, usePick } from "@/lib/pick-language";

/** Calls, family chambers and chats waiting for this astrologer. */
export function IncomingConsultation({ userId }: { userId: string }) {
  const router = useRouter();
  const { t, language } = usePick();

  // An astrologer can also be somebody else's client, so only sessions where they are the
  // one being consulted count here.
  const activeCall = useActiveCall().data?.call;
  const call = activeCall?.astrologer_user_id === userId ? activeCall : undefined;
  const callActions = useCallActions();

  const activeChat = useActiveChat().data?.chat;
  const chat = activeChat?.astrologer_user_id === userId ? activeChat : undefined;
  const chatActions = useChatActions();

  const milan = useIncomingMilan().data;
  const milanActions = useMilanActions();

  const callRinging = call?.status === "ringing";
  const milanRinging = milan?.status === "ringing";
  const chatWaiting = chat?.status === "requested";

  useLoopingSound("ring", callRinging || milanRinging);
  // A chat is someone waiting, not a ringing phone: one alert is enough.
  useAlertOn("notify", chatWaiting ? chat?.id : null);

  // Once answered, each has its own screen.
  const callId = call?.status === "active" ? call.id : null;
  const chatId = chat?.status === "active" ? chat.id : null;
  const milanId = milan?.status === "active" ? milan.id : null;
  React.useEffect(() => {
    if (callId) router.push(`/call/${callId}`);
  }, [callId, router]);
  React.useEffect(() => {
    if (chatId) router.push(`/chat/${chatId}`);
  }, [chatId, router]);
  React.useEffect(() => {
    if (milanId) router.push(`/milan/${milanId}`);
  }, [milanId, router]);

  const failed = (error: unknown) =>
    toast.error(
      errorText(
        error,
        language,
        APPOINTMENT_ERRORS,
        t(
          "That did not work. Please try again.",
          "কাজটি হয়নি। আবার চেষ্টা করুন।",
          "यह नहीं हो सका। कृपया फिर कोशिश करें।",
        ),
      ),
    );

  const someone = t("Client", "ক্লায়েন্ট", "क्लाइंट");
  const decline = t("Decline", "প্রত্যাখ্যান", "अस्वीकार");

  // A chamber comes first: several people are already waiting in it.
  if (milanRinging && milan) {
    return (
      <LiveCard
        icon={Users}
        kind={t("Family chamber", "পারিবারিক চেম্বার", "पारिवारिक चैंबर")}
        name={milan.host_name ?? someone}
        detail={
          milan.seats_taken > 0
            ? t(
                `and ${milan.seats_taken} more invited`,
                `ও আরও ${milan.seats_taken} জন আমন্ত্রিত`,
                `और ${milan.seats_taken} अन्य आमंत्रित`,
              )
            : t("is opening a chamber", "চেম্বার খুলছেন", "चैंबर खोल रहे हैं")
        }
        declineLabel={decline}
        acceptLabel={t("Join", "যোগ দিন", "जुड़ें")}
        declining={milanActions.decline.isPending}
        accepting={milanActions.accept.isPending}
        onDecline={() => milanActions.decline.mutate(milan.id, { onError: failed })}
        onAccept={() =>
          milanActions.accept.mutate(milan.id, {
            onSuccess: () => router.push(`/milan/${milan.id}`),
            onError: failed,
          })
        }
      />
    );
  }

  if (callRinging && call) {
    const video = call.mode === "video";
    return (
      <LiveCard
        icon={video ? Video : Phone}
        kind={
          video
            ? t("Incoming video call", "ভিডিও কল আসছে", "वीडियो कॉल आ रही है")
            : t("Incoming voice call", "ভয়েস কল আসছে", "वॉइस कॉल आ रही है")
        }
        name={call.peer?.name ?? someone}
        photo={call.peer?.avatar_url}
        detail={t("is calling you", "আপনাকে কল করছেন", "आपको कॉल कर रहे हैं")}
        declineLabel={decline}
        acceptLabel={t("Answer", "কল ধরুন", "कॉल उठाएं")}
        declining={callActions.decline.isPending}
        accepting={callActions.accept.isPending}
        onDecline={() => callActions.decline.mutate(call.id, { onError: failed })}
        onAccept={() =>
          callActions.accept.mutate(call.id, {
            onSuccess: () => router.push(`/call/${call.id}`),
            onError: failed,
          })
        }
      />
    );
  }

  if (chatWaiting && chat) {
    return (
      <LiveCard
        icon={MessageCircle}
        kind={t("Chat request", "চ্যাটের অনুরোধ", "चैट का अनुरोध")}
        name={chat.peer?.name ?? someone}
        photo={chat.peer?.avatar_url}
        detail={t("wants to chat with you", "আপনার সঙ্গে চ্যাট করতে চান", "आपसे चैट करना चाहते हैं")}
        declineLabel={decline}
        acceptLabel={t("Accept", "গ্রহণ করুন", "स्वीकार करें")}
        declining={chatActions.decline.isPending}
        accepting={chatActions.accept.isPending}
        onDecline={() => chatActions.decline.mutate(chat.id, { onError: failed })}
        onAccept={() =>
          chatActions.accept.mutate(chat.id, {
            onSuccess: () => router.push(`/chat/${chat.id}`),
            onError: failed,
          })
        }
      />
    );
  }

  return null;
}
