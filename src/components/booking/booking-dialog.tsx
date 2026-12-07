"use client";

import { Dialog } from "radix-ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { ArrowRight, Check, ChevronDown, Copy, Landmark, Plus, X } from "lucide-react";
import { createBooking } from "@/app/actions/booking";
import { WhatsAppIcon } from "@/components/icons";
import { useBooking } from "@/components/booking/booking-provider";
import { priceCategoryLabels, type PriceCategory, type PriceItem } from "@/content/site";
import {
  bookableDates,
  daySlots,
  bookingWhatsappLink,
  dateParts,
  hourLabel,
  isSlotOpen,
  itemPriceLabel,
  itemsFromIds,
  longDate,
  quote,
} from "@/lib/booking";
import { hoursPhrase } from "@/lib/hours";
import { normalizePhone } from "@/lib/phone";
import { cn, formatNaira } from "@/lib/utils";

/** Price-list groups that have at least one bookable item. */
const pickerCategoriesFor = (bookable: PriceItem[]) =>
  (Object.keys(priceCategoryLabels) as PriceCategory[]).filter((c) => bookable.some((p) => p.category === c));

const label = "text-[11px] font-medium tracking-[0.24em] text-accent-ink uppercase";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialCategory?: PriceCategory;
};

export function BookingDialog({ open, onOpenChange, initialCategory }: Props) {
  const lenis = useLenis();

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    return () => lenis?.start();
  }, [open, lenis]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-night/70 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[94dvh] flex-col bg-bg text-ink shadow-[0_-20px_60px_rgba(0,0,0,0.3)] duration-500 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:max-h-[90dvh] sm:w-[min(680px,calc(100vw-48px))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:border sm:border-line sm:data-[state=closed]:slide-out-to-bottom-8 sm:data-[state=open]:slide-in-from-bottom-8"
        >
          {open && (
            <BookingFlow initialCategory={initialCategory} onClose={() => onOpenChange(false)} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function BookingFlow({
  initialCategory,
  onClose,
}: {
  initialCategory?: PriceCategory;
  onClose: () => void;
}) {
  const { items: bookableItems, config, selected, toggle, remove, clear } = useBooking();
  const { booking } = config;
  const pickerCategories = useMemo(() => pickerCategoriesFor(bookableItems), [bookableItems]);
  const items = itemsFromIds(bookableItems, selected);
  const q = quote(items, booking.depositPercent);
  const dates = useMemo(() => bookableDates(booking), [booking]);

  const [pickerOpen, setPickerOpen] = useState(selected.length === 0 || Boolean(initialCategory));
  const [category, setCategory] = useState<PriceCategory>(initialCategory ?? pickerCategories[0]);
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [hour, setHour] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  /** Honeypot: hidden from people, bots fill it in. */
  const [website, setWebsite] = useState("");
  const [step, setStep] = useState<"form" | "pay" | "sent">("form");
  /** Reference of the saved booking, once the background save at CONTINUE returns. */
  const [reference, setReference] = useState<string | undefined>();
  /** What was last sent to the server, so EDIT BOOKING then CONTINUE without changes doesn't save twice. */
  const sentKey = useRef<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Each view (form / deposit) starts at the top.
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const slotOk = dateKey !== null && hour !== null && isSlotOpen(booking, dateKey, hour);
  const phoneOk = normalizePhone(phone) !== null;
  const ready = items.length > 0 && slotOk && name.trim().length > 1 && phoneOk;
  const missing = [
    items.length === 0 && "a service",
    dateKey === null && "a date",
    (hour === null || !slotOk) && "a time",
    name.trim().length < 2 && "your name",
    !phoneOk && "your phone number",
  ].filter(Boolean) as string[];

  const details = ready ? { items, dateKey: dateKey!, hour: hour!, name, note, reference } : null;
  const from = q.isMinimum ? "from " : "";

  /**
   * Moves on at once, exactly as before saving existed, and saves in the background (not on
   * the WhatsApp tap: waiting for a request before window.open gets it blocked on iOS Safari).
   * If the save fails or is slow, the WhatsApp message just has no reference.
   */
  const continueToPayment = () => {
    setStep("pay");
    const input = {
      itemIds: items.map((p) => p.id),
      dateKey: dateKey!,
      hour: hour!,
      name: name.trim(),
      phone,
      note: note.trim(),
      website,
    };
    const key = JSON.stringify(input);
    if (key === sentKey.current) return;
    sentKey.current = key;
    setReference(undefined);
    createBooking(input)
      .then((res) => {
        if (sentKey.current === key && res.reference) setReference(res.reference);
      })
      .catch(() => {
        /* network or server error: the flow carries on without a reference */
      });
  };

  const finish = () => {
    clear();
    onClose();
  };

  return (
    <>
      <header className="flex items-start justify-between gap-6 border-b border-line px-5 py-5 sm:px-8 sm:py-6">
        <div className="flex flex-col gap-1">
          <span className={label}>
            {step === "form" ? "Booking" : step === "pay" ? "Almost done" : "Booking sent"}
          </span>
          <Dialog.Title className="font-display text-[30px] leading-none sm:text-[36px]">
            {step === "form"
              ? "Book your appointment."
              : step === "pay"
                ? "Lock in your slot."
                : "See you soon."}
          </Dialog.Title>
        </div>
        <Dialog.Close
          aria-label="Close booking"
          className="grid size-10 shrink-0 place-items-center rounded-full border border-line transition-colors hover:border-accent hover:bg-accent hover:text-on-accent"
        >
          <X className="size-4" />
        </Dialog.Close>
      </header>

      <div ref={bodyRef} data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain">
        {step === "sent" && details ? (
          <SentPanel href={bookingWhatsappLink(details, config)} />
        ) : step === "pay" && details ? (
          <PaymentPanel
            details={details}
            depositKobo={q.hasPrice ? q.depositKobo : null}
            isMinimum={q.isMinimum}
          />
        ) : (
          <div className="flex flex-col gap-9 px-5 py-7 sm:px-8">
            {/* Services */}
            <section className="flex flex-col gap-4">
              <h3 className={label}>1 · Services</h3>
              {items.length > 0 && (
                <ul className="flex flex-col border-t border-line">
                  {items.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 border-b border-line py-3">
                      <span className="flex-1 text-[15px]">{p.name}</span>
                      <span className="text-[14px] text-muted">{itemPriceLabel(p)}</span>
                      <button
                        type="button"
                        onClick={() => remove(p.id)}
                        aria-label={`Remove ${p.name}`}
                        className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
                      >
                        <X className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                aria-expanded={pickerOpen}
                className="inline-flex items-center gap-2 self-start text-[13px] font-medium tracking-[0.12em] text-accent-ink"
              >
                {items.length ? "Add or change services" : "Choose your services"}
                <ChevronDown
                  className={cn("size-4 transition-transform", pickerOpen && "rotate-180")}
                />
              </button>
              {pickerOpen && (
                <div className="flex flex-col gap-3 border border-line bg-surface/60 p-3 sm:p-4">
                  <div
                    role="tablist"
                    aria-label="Service groups"
                    className="flex flex-wrap gap-1.5"
                  >
                    {pickerCategories.map((c) => (
                      <button
                        key={c}
                        type="button"
                        role="tab"
                        aria-selected={category === c}
                        onClick={() => setCategory(c)}
                        className={cn(
                          "h-9 border px-3 text-[11px] font-medium tracking-[0.16em] uppercase transition-colors",
                          category === c
                            ? "border-accent bg-accent text-on-accent"
                            : "border-line hover:border-accent",
                        )}
                      >
                        {priceCategoryLabels[c]}
                      </button>
                    ))}
                  </div>
                  <ul className="flex flex-col">
                    {bookableItems
                      .filter((p) => p.category === category)
                      .map((p) => {
                        const on = selected.includes(p.id);
                        return (
                          <li key={p.id}>
                            <button
                              type="button"
                              onClick={() => toggle(p.id)}
                              aria-pressed={on}
                              className="flex w-full items-center gap-3 border-b border-line/70 py-3 text-left last:border-b-0"
                            >
                              <span
                                className={cn(
                                  "grid size-6 shrink-0 place-items-center border transition-colors",
                                  on ? "border-accent bg-accent text-on-accent" : "border-ink/25",
                                )}
                              >
                                {on ? (
                                  <Check className="size-3.5" />
                                ) : (
                                  <Plus className="size-3.5 text-muted" />
                                )}
                              </span>
                              <span className="flex-1 text-[15px]">{p.name}</span>
                              <span className="text-[13px] text-muted">{itemPriceLabel(p)}</span>
                            </button>
                          </li>
                        );
                      })}
                  </ul>
                </div>
              )}
            </section>

            {/* Date */}
            <section className="flex flex-col gap-4">
              <h3 className={label}>2 · Date</h3>
              <div className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8">
                {dates.map((d) => {
                  const p = dateParts(d);
                  const on = d === dateKey;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDateKey(d)}
                      aria-pressed={on}
                      aria-label={longDate(d)}
                      className={cn(
                        "flex w-[68px] shrink-0 snap-start flex-col items-center gap-0.5 border py-3 transition-colors",
                        on
                          ? "border-accent bg-accent text-on-accent"
                          : "border-line hover:border-accent",
                      )}
                    >
                      <span className="text-[11px] tracking-[0.14em] uppercase">{p.weekday}</span>
                      <span className="font-display text-[26px] leading-none">{p.day}</span>
                      <span className={cn("text-[11px]", on ? "text-on-accent/80" : "text-muted")}>
                        {p.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Time */}
            <section className="flex flex-col gap-4">
              <h3 className={label}>3 · Time</h3>
              {dateKey === null ? (
                <p className="text-[14px] text-muted">Pick a date to see times.</p>
              ) : (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {daySlots(booking, dateKey).map((h) => {
                    const openSlot = isSlotOpen(booking, dateKey, h);
                    const on = h === hour && openSlot;
                    return (
                      <button
                        key={h}
                        type="button"
                        disabled={!openSlot}
                        onClick={() => setHour(h)}
                        aria-pressed={on}
                        className={cn(
                          "h-12 border text-[14px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35 disabled:line-through",
                          on
                            ? "border-accent bg-accent text-on-accent"
                            : "border-line enabled:hover:border-accent",
                        )}
                      >
                        {hourLabel(h)}
                      </button>
                    );
                  })}
                </div>
              )}
              <p className="text-[13px] text-muted">
                Open {hoursPhrase(booking.week).text}. Times are a request until the
                studio confirms.
              </p>
            </section>

            {/* Details */}
            <section className="flex flex-col gap-4">
              <h3 className={label}>4 · Your details</h3>
              <label className="flex flex-col gap-2">
                <span className="text-[14px]">Your name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  maxLength={60}
                  className="h-12 border border-line bg-bg px-4 text-[16px] outline-none transition-colors focus:border-accent"
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-[14px]">Phone number</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={30}
                  placeholder="e.g. 0803 123 4567"
                  className="h-12 border border-line bg-bg px-4 text-[16px] outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
                />
              </label>
              {/* Honeypot: off-screen and skipped by keyboard and screen readers. */}
              <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
                <label>
                  Website
                  <input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-2">
                <span className="text-[14px]">
                  Anything we should know? <span className="text-muted">(optional)</span>
                </span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  maxLength={400}
                  placeholder="e.g. a lash style you saw, or a refill"
                  className="resize-none border border-line bg-bg px-4 py-3 text-[16px] outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
                />
              </label>
            </section>
          </div>
        )}
      </div>

      <footer className="border-t border-line bg-surface/70 px-5 py-4 sm:px-8 sm:py-5">
        {step === "sent" ? (
          <button
            type="button"
            onClick={finish}
            className="inline-flex h-14 w-full items-center justify-center bg-ink text-[12px] font-semibold tracking-[0.22em] text-bg transition-colors hover:bg-accent hover:text-on-accent"
          >
            DONE
          </button>
        ) : step === "pay" && details ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.6fr]">
            <a
              href={bookingWhatsappLink(details, config)}
              target="_blank"
              rel="noopener"
              onClick={() => setStep("sent")}
              className="inline-flex h-14 items-center justify-center gap-3 bg-accent text-[12px] font-semibold tracking-[0.22em] text-on-accent transition-colors duration-300 hover:bg-ink hover:text-bg sm:order-2"
            >
              <WhatsAppIcon className="size-5" /> CONFIRM BOOKING
            </a>
            <button
              type="button"
              onClick={() => setStep("form")}
              className="inline-flex h-14 items-center justify-center border border-ink/20 text-[12px] font-medium tracking-[0.2em] transition-colors hover:border-accent"
            >
              EDIT BOOKING
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex flex-1 flex-col text-[14px] leading-snug">
              {q.hasPrice ? (
                <>
                  <span>
                    Total{" "}
                    <strong className="font-medium">
                      {from}
                      {formatNaira(q.totalKobo)}
                    </strong>
                  </span>
                  <span className="text-muted">
                    {booking.depositPercent}% deposit {from}
                    {formatNaira(q.depositKobo)}
                  </span>
                </>
              ) : (
                <span className="text-muted">
                  {booking.depositPercent}% deposit locks in your booking.
                </span>
              )}
            </div>
            {details ? (
              <button
                type="button"
                onClick={continueToPayment}
                className="inline-flex h-14 items-center justify-center gap-3 bg-accent px-8 text-[12px] font-semibold tracking-[0.22em] text-on-accent transition-colors duration-300 hover:bg-ink hover:text-bg"
              >
                CONTINUE TO PAYMENT <ArrowRight className="size-4" />
              </button>
            ) : (
              <div className="flex flex-col items-stretch gap-1.5 sm:items-end">
                <button
                  type="button"
                  disabled
                  className="inline-flex h-14 items-center justify-center gap-3 bg-ink/10 px-8 text-[12px] font-semibold tracking-[0.22em] text-muted"
                >
                  CONTINUE TO PAYMENT <ArrowRight className="size-4" />
                </button>
                <span className="text-center text-[12px] text-muted sm:text-right">
                  Add {missing.join(", ")}
                </span>
              </div>
            )}
          </div>
        )}
      </footer>
    </>
  );
}

function PaymentPanel({
  details,
  depositKobo,
  isMinimum,
}: {
  details: { dateKey: string; hour: number; items: { id: string }[] };
  depositKobo: number | null;
  isMinimum: boolean;
}) {
  const { booking, payment } = useBooking().config;
  return (
    <div className="flex flex-col gap-6 px-5 py-7 sm:px-8">
      <p className="text-[15px] leading-relaxed text-muted">
        {details.items.length} service{details.items.length > 1 ? "s" : ""} on{" "}
        <strong className="font-medium text-ink">{longDate(details.dateKey)}</strong> at{" "}
        <strong className="font-medium text-ink">{hourLabel(details.hour)}</strong>. Pay the deposit
        to lock in this slot.
      </p>

      <div className="grain relative flex flex-col gap-5 bg-night p-6 text-cream sm:p-7">
        <div className="flex items-center gap-3">
          <Landmark className="size-5 text-accent" aria-hidden />
          <span className="text-[12px] font-medium tracking-[0.25em] text-accent">
            PAY {booking.depositPercent}% DEPOSIT
          </span>
        </div>
        {depositKobo !== null ? (
          <div className="flex flex-col gap-2">
            <p className="font-display text-[40px] leading-none">{formatNaira(depositKobo)}</p>
            {isMinimum && (
              <p className="text-[13px] leading-relaxed text-cream/70">
                Based on starting prices. If your final price is higher, Soria will let you know the
                balance.
              </p>
            )}
          </div>
        ) : (
          <p className="text-[15px] leading-relaxed text-cream/80">
            Your service is priced on enquiry, so Soria will tell you the deposit amount on
            WhatsApp.
          </p>
        )}
        <dl className="flex flex-col divide-y divide-white/10 border-t border-white/15">
          <Detail term="Bank" value={payment.bankName} />
          <Detail term="Account number" value={payment.accountNumber} copy />
          <Detail term="Account name" value={payment.accountName} />
        </dl>
      </div>

      <ol className="flex flex-col gap-3 border border-accent/50 bg-surface p-5 text-[15px] leading-relaxed">
        {[
          depositKobo !== null
            ? "Transfer the deposit to the account above."
            : "Tap Confirm booking to ask Soria for your deposit amount.",
          "Tap Confirm booking. WhatsApp opens with your booking details filled in.",
          "Send the message, then attach your payment screenshot in the same chat.",
        ].map((step, i) => (
          <li key={step} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-[12px] font-semibold text-on-accent">
              {i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SentPanel({ href }: { href: string }) {
  return (
    <div className="flex flex-col items-start gap-6 px-5 py-9 sm:px-8">
      <span className="grid size-14 place-items-center rounded-full bg-accent text-on-accent">
        <Check className="size-6" />
      </span>
      <div className="flex flex-col gap-3">
        <p className="text-[17px] leading-relaxed">
          <strong className="font-medium">Don&apos;t forget your proof of payment.</strong> Attach
          your transfer screenshot in the WhatsApp chat with Soria.
        </p>
        <p className="text-[15px] leading-relaxed text-muted">
          Your booking is confirmed once she receives it and replies.
        </p>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener"
        className="inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.12em] text-accent-ink underline-offset-4 hover:underline"
      >
        <WhatsAppIcon className="size-4" /> WhatsApp didn&apos;t open? Try again
      </a>
    </div>
  );
}

function Detail({ term, value, copy }: { term: string; value: string; copy?: boolean }) {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the number is still visible to copy by hand */
    }
  };
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 py-3">
      <dt className="shrink-0 text-[11px] tracking-[0.2em] text-cream/60 uppercase">{term}</dt>
      <dd className="flex min-w-0 items-center justify-end gap-2.5 text-right text-[14px] leading-snug font-medium tracking-[0.03em]">
        <span className={copy ? "text-[16px] tracking-[0.1em] tabular-nums" : undefined}>
          {value}
        </span>
        {copy && (
          <button
            type="button"
            onClick={onCopy}
            aria-label={copied ? "Copied" : `Copy ${term.toLowerCase()}`}
            className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 transition-colors hover:border-accent hover:text-accent"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          </button>
        )}
      </dd>
    </div>
  );
}
