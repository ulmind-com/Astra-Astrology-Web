"use client";

import { ArrowDown, Loader2, SendHorizonal } from "lucide-react";
import * as React from "react";

import { DeliveryTicks } from "@/components/chat/delivery-ticks";
import { Alert } from "@/components/ui";
import {
  deliveryStateOf,
  loadTranscript,
  markProgress,
  sendMessage,
  toMarker,
  toMessage,
  type ChatMessage,
  type ReadMarker,
} from "@/lib/chat";
import { dateLocale, usePick, type PickText } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import { useChatEvents } from "@/providers/realtime-provider";

/** "Today" and "Yesterday" read better than a date nobody needs to parse. */
function dayLabel(date: Date, t: PickText, locale: string): string {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(date, today)) return t("Today", "আজ", "आज");
  if (same(date, yesterday)) return t("Yesterday", "গতকাল", "कल");
  return date.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
}

function clockTime(date: Date, locale: string): string {
  return date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
}

export function ChatRoom({
  sessionId,
  myUserId,
  canSend,
  peerName,
  closedNotice,
}: {
  sessionId: string;
  /** This person's own id, which is how their messages are told apart. */
  myUserId: string;
  canSend: boolean;
  peerName?: string | null;
  closedNotice?: string;
}) {
  const { t, language } = usePick();
  const locale = dateLocale(language);
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [markers, setMarkers] = React.useState<Record<string, ReadMarker>>({});
  const [ready, setReady] = React.useState(false);
  const [error, setError] = React.useState<"load" | "older" | "send" | null>(null);
  const [draft, setDraft] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [atBottom, setAtBottom] = React.useState(true);
  const [olderCursor, setOlderCursor] = React.useState<string | null>(null);
  const [loadingOlder, setLoadingOlder] = React.useState(false);
  // scrollHeight before older messages were put on top, so the view can stay
  // on the message the person was reading instead of jumping.
  const restoreFrom = React.useRef<number | null>(null);

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const bottomRef = React.useRef<HTMLDivElement>(null);
  const boxRef = React.useRef<HTMLTextAreaElement>(null);

  // ----------------------------------------------------------- connect
  //
  // One request for the transcript, then the socket keeps it current. The
  // socket is already open for the rest of the app, so joining a chat costs
  // nothing more than a listener.
  React.useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const { messages: loaded, reads, olderCursor: older } = await loadTranscript(sessionId);
        if (cancelled) return;
        setMessages(loaded);
        setOlderCursor(older);
        setMarkers(Object.fromEntries(reads.map((r) => [r.userId, r])));
        setReady(true);
      } catch {
        if (!cancelled) setError("load");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  useChatEvents(
    React.useCallback(
      (event) => {
        const data = event.data as Record<string, string>;
        if (data.session_id !== sessionId) return;

        if (event.type === "chat_message") {
          setMessages((current) => {
            // The sender already added this optimistically, and the server
            // echo arrives for both sides — so never add it twice.
            if (current.some((m) => m.id === data.id)) return current;
            const incoming = toMessage(data as never);
            // Replace this browser's own pending copy rather than appending a
            // duplicate beside it.
            const pendingIndex = current.findIndex(
              (m) => m.pending && m.senderId === incoming.senderId && m.text === incoming.text,
            );
            if (pendingIndex >= 0) {
              const next = [...current];
              next[pendingIndex] = incoming;
              return next;
            }
            return [...current, incoming];
          });
        }

        if (event.type === "chat_read") {
          const marker = toMarker(data as never);
          setMarkers((current) => ({ ...current, [marker.userId]: marker }));
        }

        if (event.type === "chat_ended") {
          setMessages((current) => current);
        }
      },
      [sessionId],
    ),
  );

  // ------------------------------------------------------------ receipts
  const lastIncoming = React.useMemo(
    () => messages.filter((m) => m.senderId !== myUserId).at(-1)?.id ?? null,
    [messages, myUserId],
  );

  React.useEffect(() => {
    if (!ready || !lastIncoming) return;

    // Delivered as soon as this app has them; read only when the tab is
    // actually in front of someone. Marking read while the window is hidden
    // would be a lie the other person can see.
    const level = () => (document.visibilityState === "visible" ? "read" : "delivered");
    const mark = () => void markProgress(sessionId, level()).catch(() => {});

    mark();
    document.addEventListener("visibilitychange", mark);
    return () => document.removeEventListener("visibilitychange", mark);
  }, [ready, lastIncoming, sessionId]);

  // ------------------------------------------------------------ scrolling
  const scrollToBottom = React.useCallback((smooth = true) => {
    bottomRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  }, []);

  React.useEffect(() => {
    // Only follow along if they were already at the bottom — yanking someone
    // away from older messages they are reading is maddening.
    if (atBottom) scrollToBottom(messages.length > 1);
  }, [messages.length, atBottom, scrollToBottom]);

  async function loadOlder() {
    if (!olderCursor || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const page = await loadTranscript(sessionId, { cursor: olderCursor });
      restoreFrom.current = scrollRef.current?.scrollHeight ?? null;
      setMessages((current) => {
        const have = new Set(current.map((m) => m.id));
        return [...page.messages.filter((m) => !have.has(m.id)), ...current];
      });
      setOlderCursor(page.olderCursor);
    } catch {
      setError("older");
    } finally {
      setLoadingOlder(false);
    }
  }

  React.useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && restoreFrom.current !== null) {
      el.scrollTop += el.scrollHeight - restoreFrom.current;
      restoreFrom.current = null;
    }
  }, [messages]);

  function onScroll() {
    const el = scrollRef.current;
    if (!el) return;
    setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 80);
  }

  // -------------------------------------------------------------- sending
  async function submit() {
    const text = draft.trim();
    if (!text || sending) return;

    setSending(true);
    setDraft("");

    // Shown straight away as pending, so typing feels immediate; the server's
    // echo replaces it with the stored message a moment later.
    const optimistic: ChatMessage = {
      id: `pending-${Date.now()}`,
      senderId: myUserId,
      text,
      sentAt: null,
      pending: true,
    };
    setMessages((current) => [...current, optimistic]);
    setAtBottom(true);

    try {
      const saved = await sendMessage(sessionId, text);
      setMessages((current) =>
        current.some((m) => m.id === saved.id)
          ? current.filter((m) => m.id !== optimistic.id)
          : current.map((m) => (m.id === optimistic.id ? saved : m)),
      );
    } catch {
      setMessages((current) => current.filter((m) => m.id !== optimistic.id));
      setDraft(text); // never lose what they typed
      setError("send");
    } finally {
      setSending(false);
      boxRef.current?.focus();
    }
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift+Enter makes a new line — what everyone expects.
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  }

  const peerId = Object.keys(markers).find((id) => id !== myUserId) ?? null;
  const peerMarker = peerId ? markers[peerId] : null;

  return (
    <div className="relative flex h-full flex-col bg-gradient-to-b from-amber-50/50 via-surface-muted/30 to-surface-muted/40">
      {/* ------------------------------------------------------ messages */}
      <div className="relative flex-1 overflow-hidden">
        <div
          ref={scrollRef}
          onScroll={onScroll}
          className="h-full overflow-y-auto px-3 py-4 sm:px-4"
        >
          {error && (
            <Alert tone="warning" className="mb-3">
              {error === "load"
                ? t("Could not load this conversation.", "কথোপকথন আনা যায়নি।", "बातचीत नहीं खुल सकी।")
                : error === "older"
                  ? t("Could not load earlier messages.", "আগের মেসেজ আনা যায়নি।", "पुराने संदेश नहीं मिल सके।")
                  : t(
                      "That message did not send. The chat may have ended.",
                      "মেসেজটি যায়নি। চ্যাট হয়তো শেষ হয়ে গেছে।",
                      "संदेश नहीं गया। चैट शायद समाप्त हो गई है।",
                    )}
            </Alert>
          )}

          {!ready && !error ? (
            <p className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              {t("Connecting…", "সংযোগ হচ্ছে…", "जोड़ा जा रहा है…")}
            </p>
          ) : messages.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium">
                {peerName
                  ? t(`You are connected with ${peerName}`, `${peerName}-এর সঙ্গে যুক্ত হয়েছেন`, `आप ${peerName} से जुड़ गए हैं`)
                  : t("You are connected", "আপনি যুক্ত হয়েছেন", "आप जुड़ गए हैं")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("Say hello to begin.", "নমস্কার জানিয়ে শুরু করুন।", "नमस्ते कहकर शुरू करें।")}
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {olderCursor && (
                <li className="flex justify-center pb-2">
                  <button
                    type="button"
                    onClick={() => void loadOlder()}
                    disabled={loadingOlder}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground disabled:opacity-60"
                  >
                    {loadingOlder && <Loader2 className="size-3 animate-spin" />}
                    {t("Earlier messages", "আগের মেসেজ", "पुराने संदेश")}
                  </button>
                </li>
              )}
              {messages.map((message, index) => {
                const mine = message.senderId === myUserId;
                const previous = messages[index - 1];
                // Group runs from the same person so the thread reads as turns
                // rather than a wall of identical bubbles.
                const grouped = previous?.senderId === message.senderId;

                const day = message.sentAt ? dayLabel(message.sentAt, t, locale) : "";
                const newDay =
                  Boolean(day) &&
                  (!previous?.sentAt || dayLabel(previous.sentAt, t, locale) !== day);

                return (
                  <React.Fragment key={message.id}>
                    {newDay && (
                      <li className="flex justify-center py-3">
                        <span className="rounded-full bg-surface/80 px-3 py-1 text-2xs font-semibold text-muted-foreground shadow-sm ring-1 ring-border/60 backdrop-blur">
                          {day}
                        </span>
                      </li>
                    )}
                    <li
                      className={cn(
                        "flex",
                        mine ? "justify-end" : "justify-start",
                        grouped && !newDay ? "mt-0.5" : "mt-2",
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[82%] px-3.5 py-2.5 text-sm sm:max-w-[70%]",
                          mine
                            ? "rounded-2xl rounded-br-md bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-[0_4px_14px_rgba(217,119,6,0.30)] ring-1 ring-orange-500/20"
                            : "rounded-2xl rounded-bl-md bg-surface text-foreground shadow-sm ring-1 ring-border/70",
                        )}
                      >
                        <p className="whitespace-pre-wrap break-words leading-relaxed">
                          {message.text}
                        </p>
                        <span
                          className={cn(
                            "mt-1 flex items-center justify-end gap-1 text-3xs",
                            mine ? "text-white/80" : "text-muted-foreground",
                          )}
                        >
                          {message.sentAt ? clockTime(message.sentAt, locale) : "…"}
                          {mine && <DeliveryTicks state={deliveryStateOf(message, peerMarker)} />}
                        </span>
                      </div>
                    </li>
                  </React.Fragment>
                );
              })}
            </ul>
          )}
          <div ref={bottomRef} />
        </div>

        {!atBottom && messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setAtBottom(true);
              scrollToBottom();
            }}
            aria-label={t("Jump to the latest message", "শেষ মেসেজে যান", "आख़िरी संदेश पर जाएं")}
            className="absolute bottom-3 right-4 flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-[0_6px_18px_rgba(217,119,6,0.35)] ring-1 ring-white/30 transition-transform hover:scale-110 active:scale-95"
          >
            <ArrowDown className="size-4" />
          </button>
        )}
      </div>

      {/* ----------------------------------------------------- composer */}
      {canSend ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          className="flex items-end gap-2 border-t border-border bg-surface/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(180,83,9,0.06)] px-2.5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:p-3"
        >
          <textarea
            ref={boxRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t("Write a message…", "মেসেজ লিখুন…", "संदेश लिखें…")}
            rows={1}
            maxLength={4000}
            className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-border bg-surface-muted/60 px-4 py-2.5 text-base sm:text-sm leading-relaxed shadow-inner outline-none transition-all placeholder:text-muted-foreground/70 focus:border-amber-500/60 focus:bg-surface focus:ring-4 focus:ring-amber-500/10"
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            aria-label={t("Send", "পাঠান", "भेजें")}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-[0_6px_18px_rgba(217,119,6,0.35)] transition-all hover:brightness-105 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:grayscale"
          >
            {sending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <SendHorizonal className="size-4" />
            )}
          </button>
        </form>
      ) : (
        <p className="border-t border-border bg-surface px-4 py-3.5 text-center text-sm text-muted-foreground">
          {closedNotice ?? t("This chat has ended.", "এই চ্যাট শেষ হয়েছে।", "यह चैट समाप्त हो गई है।")}
        </p>
      )}
    </div>
  );
}
