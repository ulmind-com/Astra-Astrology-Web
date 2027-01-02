"use client";

/** What a partner has earned, what has been paid, and where the money goes. */

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Banknote, IndianRupee, QrCode, Trash2, Upload } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/partner/page-title";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  ConfirmModal,
  EmptyState,
  Field,
  Input,
  LoadingBlock,
  Modal,
  Pagination,
  Select,
  Skeleton,
} from "@/components/ui";
import { earningsApi } from "@/lib/api";
import { errorText, istDate, istDateTime, usePick, type ErrorTexts } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { formatEarning, type AstrologerEarningsBalance } from "@/types";

const BALANCE_KEY = ["partner", "earnings", "balance"] as const;
const PAYOUTS_KEY = ["partner", "earnings", "payouts"] as const;
/** The server refuses less than this, whatever else the balance says. */
const MIN_PAYOUT_PAISE = 50_000;

const PAYOUT_ERRORS: ErrorTexts = {
  min_payout_limit: [
    "The smallest amount you can withdraw is ₹500.",
    "কমপক্ষে ₹500 তুলতে হবে।",
    "कम से कम ₹500 निकालने होंगे।",
  ],
  insufficient_withdrawable_balance: [
    "You do not have that much to withdraw.",
    "তোলার মতো এত টাকা নেই।",
    "निकालने के लिए इतनी राशि नहीं है।",
  ],
  invalid_upi: [
    "Add your UPI ID or UPI QR code first.",
    "আগে আপনার UPI ID বা UPI QR কোড যোগ করুন।",
    "पहले अपना UPI ID या UPI QR कोड जोड़ें।",
  ],
  missing_bank_details: [
    "Add your bank account number and IFSC first.",
    "আগে ব্যাংক অ্যাকাউন্ট নম্বর ও IFSC যোগ করুন।",
    "पहले बैंक खाता नंबर और IFSC जोड़ें।",
  ],
  payout_in_progress: [
    "A request is already being processed. Try again in a moment.",
    "একটি আবেদন এখন জমা হচ্ছে। একটু পরে আবার চেষ্টা করুন।",
    "एक अनुरोध अभी जमा हो रहा है। थोड़ी देर में फिर कोशिश करें।",
  ],
};

function usePayoutError() {
  const { t, language } = usePick();
  return (error: unknown) =>
    toast.error(
      errorText(
        error,
        language,
        PAYOUT_ERRORS,
        t("That did not work. Please try again.", "কাজটি হয়নি। আবার চেষ্টা করুন।", "यह नहीं हो सका। कृपया फिर कोशिश करें।"),
      ),
    );
}

type Tab = "history" | "payouts" | "bank";

export default function PartnerEarningsPage() {
  const { t } = usePick();
  const { user } = useAuth();
  const isPurohit = (user?.role as string | undefined) === "purohit";
  const [tab, setTab] = React.useState<Tab>("history");
  const [withdrawing, setWithdrawing] = React.useState(false);

  const { data: summary, isFetched: summaryAsked } = useQuery({
    queryKey: ["partner", "earnings", "summary"],
    queryFn: earningsApi.summary,
  });
  // The summary enters finished appointments in the ledger, so the balance is asked after it.
  const { data: balance, error } = useQuery({
    queryKey: BALANCE_KEY,
    queryFn: earningsApi.balance,
    enabled: summaryAsked,
  });

  const tabs: { id: Tab; label: string }[] = [
    { id: "history", label: t("Earnings", "আয়", "कमाई") },
    { id: "payouts", label: t("Withdrawals", "টাকা তোলা", "निकासी") },
    { id: "bank", label: t("Bank and UPI", "ব্যাংক ও UPI", "बैंक और UPI") },
  ];
  const periods = summary && [
    { label: t("Today", "আজ", "आज"), bucket: summary.today },
    { label: t("This week", "এই সপ্তাহ", "इस सप्ताह"), bucket: summary.this_week },
    { label: t("This month", "এই মাস", "इस महीने"), bucket: summary.this_month },
    { label: t("All time", "সব মিলিয়ে", "अब तक"), bucket: summary.all_time },
  ];
  const canWithdraw = (balance?.withdrawable_balance_paise ?? 0) >= MIN_PAYOUT_PAISE;

  return (
    <div className="space-y-5">
      <PageTitle title={t("Earnings", "আয়", "कमाई")} />

      {error && !balance ? (
        <Alert tone="error">
          {t("Could not load your earnings.", "আপনার আয়ের হিসাব আনা যায়নি।", "आपकी कमाई नहीं मिल सकी।")}
        </Alert>
      ) : !balance ? (
        <Skeleton className="h-44 w-full" />
      ) : (
        <Card>
          <CardBody className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">
                  {t("You can withdraw", "তুলতে পারবেন", "आप निकाल सकते हैं")}
                </p>
                <p className="text-4xl font-bold tabular-nums">
                  {formatEarning(balance.withdrawable_balance_paise)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("Smallest withdrawal: ₹500", "কমপক্ষে তোলা যায়: ₹500", "न्यूनतम निकासी: ₹500")}
                </p>
              </div>
              <Button
                className="w-full sm:w-auto"
                disabled={!canWithdraw}
                onClick={() => setWithdrawing(true)}
              >
                <Banknote className="size-4" />
                {t("Withdraw", "টাকা তুলুন", "पैसे निकालें")}
              </Button>
            </div>
            <dl className="grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
              {[
                [t("Total earned", "মোট আয়", "कुल कमाई"), balance.total_earned_paise],
                [t("Being paid", "পাঠানো হচ্ছে", "भेजा जा रहा है"), balance.total_pending_paise],
                [t("Already paid", "পেয়ে গেছেন", "मिल चुका"), balance.total_settled_paise],
              ].map(([label, paise]) => (
                <div key={label} className="flex justify-between gap-3 sm:block">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="font-semibold tabular-nums">{formatEarning(Number(paise))}</dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>
      )}

      {periods && (
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {periods.map(({ label, bucket }) => (
            <Card key={label} className="p-4">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 text-lg font-bold tabular-nums">{formatEarning(bucket.earning_paise)}</dd>
              <dd className="text-sm text-muted-foreground">
                {bucket.sessions}{" "}
                {isPurohit ? t("pujas", "পূজা", "पूजा") : t("sessions", "সেশন", "सत्र")} · {bucket.minutes}{" "}
                {t("min", "মিনিট", "मिनट")}
              </dd>
            </Card>
          ))}
        </dl>
      )}

      <div role="tablist" className="scrollbar-none flex gap-1 overflow-x-auto border-b border-border">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              "min-h-11 shrink-0 border-b-2 px-3.5 text-sm font-semibold",
              tab === id
                ? "border-brand-500 text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "history" && <History isPurohit={isPurohit} />}
      {tab === "payouts" && <Payouts />}
      {tab === "bank" && (balance ? <BankDetails balance={balance} /> : <LoadingBlock />)}

      {withdrawing && balance && (
        <Withdraw
          balance={balance}
          onClose={() => setWithdrawing(false)}
          onAddDetails={() => {
            setWithdrawing(false);
            setTab("bank");
          }}
        />
      )}
    </div>
  );
}

function History({ isPurohit }: { isPurohit: boolean }) {
  const { t, language } = usePick();
  const [page, setPage] = React.useState(1);
  const [mode, setMode] = React.useState("");
  const [typed, setTyped] = React.useState("");
  const search = React.useDeferredValue(typed.trim());

  const { data, error } = useQuery({
    queryKey: ["partner", "earnings", "history", page, mode, search],
    queryFn: () => earningsApi.paginated({ page, limit: 10, mode, search }),
    placeholderData: keepPreviousData,
  });
  const modes: Record<string, string> = {
    chat: t("Chat", "চ্যাট", "चैट"),
    call: t("Voice call", "ভয়েস কল", "वॉइस कॉल"),
    video: t("Video call", "ভিডিও কল", "वीडियो कॉल"),
    appointment: isPurohit ? t("Puja", "পূজা", "पूजा") : t("Appointment", "অ্যাপয়েন্টমেন্ট", "अपॉइंटमेंट"),
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          type="search"
          aria-label={t("Search by name", "নাম দিয়ে খুঁজুন", "नाम से खोजें")}
          placeholder={t("Search by name", "নাম দিয়ে খুঁজুন", "नाम से खोजें")}
          value={typed}
          onChange={(e) => {
            setTyped(e.target.value);
            setPage(1);
          }}
        />
        {!isPurohit && (
          <Select
            className="sm:w-56"
            aria-label={t("Kind of session", "সেশনের ধরন", "सत्र का प्रकार")}
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setPage(1);
            }}
          >
            <option value="">{t("All sessions", "সব সেশন", "सभी सत्र")}</option>
            {Object.entries(modes).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        )}
      </div>

      {error ? (
        <Alert tone="error">{t("Could not load this list.", "তালিকা আনা যায়নি।", "सूची नहीं मिल सकी।")}</Alert>
      ) : !data ? (
        <LoadingBlock />
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={IndianRupee}
          title={t("Nothing here yet", "এখনো কিছু নেই", "अभी कुछ नहीं है")}
          description={t(
            "Finished sessions appear here with what you earned.",
            "শেষ হওয়া সেশন ও তার আয় এখানে দেখা যাবে।",
            "पूरे हुए सत्र और उनकी कमाई यहां दिखेगी।",
          )}
        />
      ) : (
        <>
          <Card>
            <ul className="divide-y divide-border">
              {data.items.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">
                      {row.user_name || t("Client", "ক্লায়েন্ট", "क्लाइंट")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {modes[row.mode] ?? row.mode} · {row.minutes} {t("min", "মিনিট", "मिनट")} ·{" "}
                      {istDateTime(row.created_at, language)}
                    </p>
                  </div>
                  <p className="shrink-0 font-bold tabular-nums text-success">
                    +{formatEarning(row.earning_paise)}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
          <Pagination meta={data.meta} onPage={setPage} />
        </>
      )}
    </div>
  );
}

function Payouts() {
  const { t, language } = usePick();
  const { data, error } = useQuery({ queryKey: PAYOUTS_KEY, queryFn: () => earningsApi.myPayouts(50) });
  const status = {
    pending: { tone: "gold", label: t("Waiting", "অপেক্ষায়", "प्रतीक्षा में") },
    approved: { tone: "blue", label: t("Approved", "অনুমোদিত", "स्वीकृत") },
    settled: { tone: "green", label: t("Paid", "পাঠানো হয়েছে", "भेज दिया") },
    rejected: { tone: "red", label: t("Not approved", "অনুমোদন হয়নি", "स्वीकृत नहीं") },
  } as const;

  if (error) {
    return <Alert tone="error">{t("Could not load this list.", "তালিকা আনা যায়নি।", "सूची नहीं मिल सकी।")}</Alert>;
  }
  if (!data) return <LoadingBlock />;
  if (data.length === 0) {
    return (
      <EmptyState
        icon={Banknote}
        title={t("No withdrawals yet", "এখনো টাকা তোলা হয়নি", "अभी कोई निकासी नहीं")}
      />
    );
  }
  return (
    <Card>
      <ul className="divide-y divide-border">
        {data.map((payout) => (
          <li key={payout.id} className="space-y-1.5 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-bold tabular-nums">{formatEarning(payout.net_payable_paise)}</p>
              <Badge tone={status[payout.status].tone}>{status[payout.status].label}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {istDate(payout.requested_at, language)} ·{" "}
              {payout.payout_method === "upi"
                ? payout.upi_id || "UPI QR"
                : `${payout.bank_name || t("Bank", "ব্যাংক", "बैंक")} ${payout.account_number_masked ?? ""}`}
            </p>
            {payout.utr_number && (
              <p className="break-all text-sm">
                UTR: <b className="select-all font-mono">{payout.utr_number}</b>
              </p>
            )}
            {payout.rejection_reason && <p className="text-sm text-danger">{payout.rejection_reason}</p>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function BankDetails({ balance }: { balance: AstrologerEarningsBalance }) {
  const { t } = usePick();
  const queryClient = useQueryClient();
  const showError = usePayoutError();
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [removing, setRemoving] = React.useState(false);
  const [form, setForm] = React.useState({
    account_holder_name: balance.account_holder_name ?? "",
    bank_name: balance.bank_name ?? "",
    account_number: "",
    again: "",
    ifsc: balance.ifsc ?? "",
    upi_id: balance.upi_id ?? "",
    pan_card: balance.pan_card ?? "",
  });
  const refresh = () => void queryClient.invalidateQueries({ queryKey: BALANCE_KEY });

  const save = useMutation({
    mutationFn: () =>
      earningsApi.updateBankDetails({
        account_holder_name: form.account_holder_name.trim(),
        bank_name: form.bank_name.trim(),
        // Left empty, the number already saved stays.
        account_number: form.account_number.trim() || undefined,
        ifsc: form.ifsc.trim(),
        upi_id: form.upi_id.trim(),
        pan_card: form.pan_card.trim(),
      }),
    onSuccess: () => {
      setForm((current) => ({ ...current, account_number: "", again: "" }));
      refresh();
      toast.success(t("Saved", "সেভ হয়েছে", "सहेजा गया"));
    },
    onError: showError,
  });
  const upload = useMutation({
    mutationFn: (file: File) => earningsApi.uploadUpiQr(file),
    onSuccess: () => {
      refresh();
      toast.success(t("QR code saved", "QR কোড সেভ হয়েছে", "QR कोड सहेजा गया"));
    },
    onError: showError,
  });
  const remove = useMutation({
    mutationFn: () => earningsApi.deleteUpiQr(),
    onSuccess: () => {
      setRemoving(false);
      refresh();
      toast.success(t("QR code removed", "QR কোড মুছে ফেলা হয়েছে", "QR कोड हटाया गया"));
    },
    onError: showError,
  });

  const field = (key: keyof typeof form) => ({
    id: `bank-${key}`,
    value: form[key],
    autoComplete: "off",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [key]: e.target.value })),
  });
  const mismatch = form.account_number.trim() !== form.again.trim();
  const badIfsc = form.ifsc.trim() !== "" && !/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(form.ifsc.trim());

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
      <Card>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!mismatch && !badIfsc) save.mutate();
          }}
        >
          <CardBody className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Account holder's name", "অ্যাকাউন্টের মালিকের নাম", "खाताधारक का नाम")} htmlFor="bank-account_holder_name">
                <Input {...field("account_holder_name")} />
              </Field>
              <Field label={t("Bank", "ব্যাংক", "बैंक")} htmlFor="bank-bank_name">
                <Input {...field("bank_name")} />
              </Field>
              <Field
                label={t("Account number", "অ্যাকাউন্ট নম্বর", "खाता नंबर")}
                htmlFor="bank-account_number"
                hint={
                  balance.account_number_last4
                    ? t(
                        `Saved: ends with ${balance.account_number_last4}. Leave empty to keep it.`,
                        `সেভ করা আছে: শেষ ${balance.account_number_last4}। না বদলালে খালি রাখুন।`,
                        `सहेजा हुआ: अंत ${balance.account_number_last4}। न बदलना हो तो खाली रखें।`,
                      )
                    : undefined
                }
              >
                <Input inputMode="numeric" {...field("account_number")} />
              </Field>
              <Field
                label={t("Account number again", "অ্যাকাউন্ট নম্বর আবার", "खाता नंबर फिर से")}
                htmlFor="bank-again"
                error={
                  mismatch && form.again
                    ? t("The two numbers are different.", "দুটি নম্বর মিলছে না।", "दोनों नंबर अलग हैं।")
                    : undefined
                }
              >
                <Input inputMode="numeric" {...field("again")} />
              </Field>
              <Field
                label="IFSC"
                htmlFor="bank-ifsc"
                error={
                  badIfsc
                    ? t("An IFSC looks like HDFC0001234.", "IFSC এমন হয়: HDFC0001234।", "IFSC ऐसा होता है: HDFC0001234।")
                    : undefined
                }
              >
                <Input {...field("ifsc")} className="uppercase" maxLength={11} />
              </Field>
              <Field label="UPI ID" htmlFor="bank-upi_id">
                <Input {...field("upi_id")} placeholder="name@upi" />
              </Field>
              <Field label="PAN" htmlFor="bank-pan_card">
                <Input {...field("pan_card")} className="uppercase" maxLength={10} />
              </Field>
            </div>
            <Button
              type="submit"
              className="w-full sm:w-auto"
              loading={save.isPending}
              disabled={mismatch || badIfsc}
            >
              {t("Save details", "তথ্য সেভ করুন", "विवरण सहेजें")}
            </Button>
          </CardBody>
        </form>
      </Card>

      <Card>
        <CardBody className="space-y-4 text-center">
          <h2 className="font-semibold">{t("UPI QR code", "UPI QR কোড", "UPI QR कोड")}</h2>
          {balance.upi_qr_url ? (
            // eslint-disable-next-line @next/next/no-img-element -- must stay sharp enough to scan
            <img
              src={balance.upi_qr_url}
              alt={t("Your UPI QR code", "আপনার UPI QR কোড", "आपका UPI QR कोड")}
              className="mx-auto size-48 rounded-xl border border-border object-contain"
            />
          ) : (
            <span className="mx-auto flex size-32 items-center justify-center rounded-xl bg-surface-muted">
              <QrCode className="size-12 text-muted-foreground" />
            </span>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) upload.mutate(file);
            }}
          />
          <div className="flex justify-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              loading={upload.isPending}
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="size-4" />
              {balance.upi_qr_url ? t("Replace", "বদলান", "बदलें") : t("Upload", "আপলোড করুন", "अपलोड करें")}
            </Button>
            {balance.upi_qr_url && (
              <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRemoving(true)}>
                <Trash2 className="size-4" />
                {t("Remove", "মুছুন", "हटाएं")}
              </Button>
            )}
          </div>
        </CardBody>
      </Card>

      <ConfirmModal
        open={removing}
        onClose={() => setRemoving(false)}
        onConfirm={() => remove.mutate()}
        loading={remove.isPending}
        title={t("Remove this QR code?", "এই QR কোড মুছবেন?", "यह QR कोड हटाएं?")}
        confirmLabel={t("Remove", "মুছুন", "हटाएं")}
      />
    </div>
  );
}

function Withdraw({
  balance,
  onClose,
  onAddDetails,
}: {
  balance: AstrologerEarningsBalance;
  onClose: () => void;
  onAddDetails: () => void;
}) {
  const { t } = usePick();
  const queryClient = useQueryClient();
  const showError = usePayoutError();
  const hasBank = Boolean(balance.account_number_last4 && balance.ifsc);
  const hasUpi = Boolean(balance.upi_id || balance.upi_qr_url);
  const [method, setMethod] = React.useState<"bank_transfer" | "upi">(
    hasUpi && !hasBank ? "upi" : "bank_transfer",
  );
  const [amount, setAmount] = React.useState("");
  const paise = Math.round(Number(amount) * 100);
  const most = balance.withdrawable_balance_paise;
  const ready = method === "upi" ? hasUpi : hasBank;
  const problem =
    amount === ""
      ? undefined
      : !(paise >= MIN_PAYOUT_PAISE)
        ? t("At least ₹500", "কমপক্ষে ₹500", "कम से कम ₹500")
        : paise > most
          ? t("More than you can withdraw", "তোলার সীমার বেশি", "निकासी सीमा से अधिक")
          : undefined;

  const request = useMutation({
    mutationFn: () => earningsApi.requestPayout({ amount_paise: paise, payout_method: method }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: BALANCE_KEY });
      void queryClient.invalidateQueries({ queryKey: PAYOUTS_KEY });
      toast.success(t("Request sent", "আবেদন পাঠানো হয়েছে", "अनुरोध भेजा गया"));
      onClose();
    },
    onError: showError,
  });

  const methods = [
    {
      id: "bank_transfer" as const,
      label: t("Bank account", "ব্যাংক অ্যাকাউন্ট", "बैंक खाता"),
      detail: hasBank ? `•••• ${balance.account_number_last4}` : t("Not added", "যোগ করা নেই", "जोड़ा नहीं गया"),
    },
    {
      id: "upi" as const,
      label: "UPI",
      detail: hasUpi ? balance.upi_id || "QR" : t("Not added", "যোগ করা নেই", "जोड़ा नहीं गया"),
    },
  ];

  return (
    <Modal
      open
      onClose={onClose}
      title={t("Withdraw money", "টাকা তুলুন", "पैसे निकालें")}
      description={`${t("Available", "আছে", "उपलब्ध")}: ${formatEarning(most)}`}
      footer={
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={request.isPending}>
            {t("Go back", "ফিরে যান", "वापस जाएं")}
          </Button>
          {ready ? (
            <Button
              loading={request.isPending}
              disabled={amount === "" || Boolean(problem)}
              onClick={() => request.mutate()}
            >
              {t("Send request", "আবেদন পাঠান", "अनुरोध भेजें")}
            </Button>
          ) : (
            <Button onClick={onAddDetails}>
              {t("Add details first", "আগে তথ্য যোগ করুন", "पहले विवरण जोड़ें")}
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-5">
        <Field label={t("Amount (₹)", "পরিমাণ (₹)", "राशि (₹)")} htmlFor="withdraw" error={problem} required>
          <Input
            id="withdraw"
            type="number"
            inputMode="decimal"
            min={500}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>
        <Button size="sm" variant="secondary" onClick={() => setAmount(String(most / 100))}>
          {t("All of it", "সবটা", "पूरी राशि")} ({formatEarning(most)})
        </Button>
        <div
          role="radiogroup"
          aria-label={t("Send it to", "কোথায় পাঠানো হবে", "कहां भेजें")}
          className="grid gap-3 sm:grid-cols-2"
        >
          {methods.map(({ id, label, detail }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={method === id}
              onClick={() => setMethod(id)}
              className={cn(
                "min-w-0 rounded-xl border p-3.5 text-left",
                method === id ? "border-brand-500 bg-brand-100" : "border-border bg-surface",
              )}
            >
              <span className="block font-semibold">{label}</span>
              <span className="block truncate text-sm text-muted-foreground">{detail}</span>
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
