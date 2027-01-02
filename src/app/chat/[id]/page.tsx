"use client";

import { ChevronLeft, MessageCircle } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import * as React from "react";

import { ChatRoom } from "@/components/chat/chat-room";
import { OutOfCoins, SessionMeter } from "@/components/consult/session-meter";
import { BookedTime } from "@/components/partner/session/booked-time";
import { Alert, Avatar, Button, LoadingBlock } from "@/components/ui";
import { useChat, useChatActions, useChatHeartbeat, useChatTimer } from "@/hooks/use-chat";
import { errorText, pick, usePick, type ErrorTexts, type PickText } from "@/lib/pick-language";
import { useRequireAuth } from "@/providers/auth-provider";
import { CHAT_STATUS_LABELS, formatDuration, isChatLive, type ChatStatus } from "@/types";

const CHAT_ERRORS: ErrorTexts = {
  chat_not_found: ["This chat was not found.", "এই চ্যাটটি পাওয়া যায়নি।", "यह चैट नहीं मिली।"],
  not_your_chat: ["This is not your chat.", "এটি আপনার চ্যাট নয়।", "यह आपकी चैट नहीं है।"],
};

/** The server keeps these sentences in English. */
const END_REASONS: Record<string, readonly [bn: string, hi: string]> = {
  "Declined by the astrologer": ["জ্যোতিষী চ্যাটটি গ্রহণ করেননি", "ज्योतिषी ने चैट स्वीकार नहीं की"],
  "Ran out of coins": ["কয়েন শেষ হয়ে গেছে", "कॉइन ख़त्म हो गए"],
  "The booked time is over": ["বুক করা সময় শেষ হয়েছে", "बुक किया समय पूरा हो गया"],
  "Nobody picked it up": ["কেউ চ্যাটটি ধরেননি", "किसी ने चैट नहीं उठाई"],
  "Reached the maximum chat length": ["চ্যাটের সর্বোচ্চ সময় পূর্ণ হয়েছে", "चैट की अधिकतम अवधि पूरी हो गई"],
  "Both sides went quiet": ["অনেকক্ষণ কেউ কিছু লেখেননি", "काफ़ी देर तक किसी ने कुछ नहीं लिखा"],
};

function chatStatusLabel(status: ChatStatus, t: PickText, asAstrologer: boolean): string {
  switch (status) {
    case "requested":
      return asAstrologer
        ? t("Waiting for you", "আপনার অপেক্ষায়", "आपका इंतज़ार है")
        : t("Waiting for the astrologer", "জ্যোতিষীর অপেক্ষায়", "ज्योतिषी का इंतज़ार");
    case "active":
      return t("In progress", "চ্যাট চলছে", "चैट चल रही है");
    case "ended":
      return t("Chat ended", "চ্যাট শেষ হয়েছে", "चैट समाप्त");
    case "declined":
      return t("Declined", "গ্রহণ করা হয়নি", "अस्वीकार की गई");
    case "missed":
      return t("Not picked up", "ধরা হয়নি", "नहीं उठाई गई");
    case "cancelled":
      return t("Cancelled", "বাতিল হয়েছে", "रद्द हुई");
    default:
      return CHAT_STATUS_LABELS[status];
  }
}

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { ready, user } = useRequireAuth();
  const { t, language } = usePick();
  const { data, isLoading, error, refetch } = useChat(ready ? id : null);
  const { end } = useChatActions();
  const [confirming, setConfirming] = React.useState(false);

  const chat = data?.chat;
  const live = chat ? isChatLive(chat.status) : false;
  const active = chat?.status === "active";
  // An astrologer who chats with a colleague is the client there, so the role alone is not enough.
  const asAstrologer = Boolean(user) && user?.id === chat?.astrologer_user_id;
  const exit = asAstrologer ? "/partner/appointments" : "/astrologers";

  useChatHeartbeat(id, live);
  const seconds = useChatTimer(chat?.started_at);

  if (!ready || isLoading) return <LoadingBlock label={t("Opening the chat…", "চ্যাট খোলা হচ্ছে…", "चैट खुल रही है…")} />;
  if (error) {
    return (
      <div className="mx-auto max-w-md p-6">
        <Alert tone="error">
          {errorText(
            error,
            language,
            CHAT_ERRORS,
            t("Could not open this chat.", "এই চ্যাটটি খোলা যায়নি।", "यह चैट नहीं खुल सकी।"),
          )}
        </Alert>
      </div>
    );
  }
  if (!chat) return null;

  return (
    <div className="flex h-dvh flex-col bg-surface">
      {/* --------------------------------------------------------- header */}
      <header className="flex items-center gap-2 border-b border-border bg-surface px-2 py-2.5 sm:px-4">
        <button
          type="button"
          onClick={() => router.push(exit)}
          aria-label={t("Back", "ফিরে যান", "वापस")}
          className="flex size-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-surface-muted"
        >
          <ChevronLeft className="size-5" />
        </button>

        <Avatar src={chat.peer?.avatar_url} name={chat.peer?.name} size="sm" />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight">
            {chat.peer?.name ??
              (asAstrologer ? t("Client", "ক্লায়েন্ট", "क्लाइंट") : t("Astrologer", "জ্যোতিষী", "ज्योतिषी"))}
          </p>
          <p className="flex items-center gap-1.5 text-xs leading-tight text-muted-foreground">
            {active ? (
              <>
                <span className="size-1.5 rounded-full bg-success" />
                {formatDuration(seconds)}
              </>
            ) : (
              chatStatusLabel(chat.status, t, asAstrologer)
            )}
          </p>
        </div>

        {live && (
          <Button
            size="sm"
            variant={confirming ? "primary" : "secondary"}
            onClick={() => {
              // One tap arms it, the second ends it — a mis-tap should not end
              // a consultation someone is paying for.
              if (!confirming) {
                setConfirming(true);
                setTimeout(() => setConfirming(false), 4000);
                return;
              }
              end.mutate({ id });
            }}
            disabled={end.isPending}
            className={confirming ? "bg-rose-600 text-white hover:bg-rose-500" : undefined}
          >
            {confirming
              ? t("Tap again to end", "শেষ করতে আবার চাপুন", "समाप्त करने के लिए फिर दबाएं")
              : t("End", "শেষ করুন", "समाप्त करें")}
          </Button>
        )}
      </header>

      {/* ----------------------------------------------------------- body */}
      <div className="flex-1 overflow-hidden">
        {chat.status === "requested" ? (
          <div className="flex h-full flex-col items-center justify-center gap-5 p-8 text-center">
            <span className="relative flex size-20 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-brand-200/70" />
              <span className="relative flex size-16 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-100 dark:text-ink-800">
                <MessageCircle className="size-7" />
              </span>
            </span>
            <div>
              <p className="font-semibold">{chat.peer?.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("Waiting for them to accept…", "গ্রহণ করার অপেক্ষায়…", "स्वीकार करने का इंतज़ार…")}
              </p>
            </div>
            <p className="max-w-xs text-xs text-muted-foreground">
              {t(
                "You can send your first message the moment they join. We will keep this open for a couple of minutes.",
                "তিনি যোগ দিলেই প্রথম মেসেজ পাঠাতে পারবেন। কয়েক মিনিট এটি খোলা থাকবে।",
                "उनके जुड़ते ही आप पहला संदेश भेज सकते हैं। यह कुछ मिनट खुला रहेगा।",
              )}
            </p>
          </div>
        ) : live ? (
          <div className="flex h-full flex-col">
            {chat.billing && active && (
              <div className="border-b border-border bg-surface px-3 py-2">
                {asAstrologer ? (
                  <BookedTime
                    bookedMinutes={chat.billing.requested_minutes}
                    elapsedSeconds={seconds}
                  />
                ) : (
                  <SessionMeter
                    sessionId={id}
                    kind="chat"
                    billing={chat.billing}
                    elapsedSeconds={seconds}
                    onExtended={() => refetch()}
                  />
                )}
              </div>
            )}
            <div className="flex-1 overflow-hidden">
              <ChatRoom
                sessionId={chat.id}
                myUserId={user?.id ?? ""}
                canSend={active}
                peerName={chat.peer?.name}
              />
            </div>
          </div>
        ) : (
          <ChatEnded chat={chat} asAstrologer={asAstrologer} onBack={() => router.push(exit)} />
        )}
      </div>
    </div>
  );
}

function ChatEnded({
  chat,
  asAstrologer,
  onBack,
}: {
  chat: NonNullable<ReturnType<typeof useChat>["data"]>["chat"];
  asAstrologer: boolean;
  onBack: () => void;
}) {
  const { t, language } = usePick();
  const reason = chat.end_reason ? END_REASONS[chat.end_reason] : undefined;
  if (chat.end_reason === "Ran out of coins" && !asAstrologer) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <OutOfCoins onBack={onBack} />
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-surface-muted">
        <MessageCircle className="size-6 text-muted-foreground" />
      </span>
      <div>
        <p className="text-lg font-semibold">{chatStatusLabel(chat.status, t, asAstrologer)}</p>
        {chat.duration_seconds > 0 && (
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDuration(chat.duration_seconds)} · {chat.message_count}{" "}
            {t(chat.message_count === 1 ? "message" : "messages", "টি মেসেজ", "संदेश")}
          </p>
        )}
        {chat.end_reason && (
          <p className="mt-1 text-sm text-muted-foreground">
            {reason ? pick(language, chat.end_reason, reason[0], reason[1]) : chat.end_reason}
          </p>
        )}
      </div>
      <Button variant="secondary" onClick={onBack}>
        {asAstrologer
          ? t("Back to appointments", "অ্যাপয়েন্টমেন্টে ফিরুন", "अपॉइंटमेंट पर लौटें")
          : t("Back to astrologers", "জ্যোতিষীদের তালিকায় ফিরুন", "ज्योतिषियों की सूची पर जाएं")}
      </Button>
    </div>
  );
}
