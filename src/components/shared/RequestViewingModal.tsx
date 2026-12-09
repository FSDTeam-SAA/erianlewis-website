"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { UserProfileApiResponse } from "@/app/(tenant)/account/_components/user-data-type";

// A renter asks for a viewing; the Alora team contacts them and arranges it with the
// owner (client decision, Dec 8). No time slots: a preferred day and time window.

interface RequestViewingModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyId: string;
  propertyTitle?: string;
}

const TIME_WINDOWS = [
  { value: "morning", label: "Morning", hint: "8am – 12pm" },
  { value: "afternoon", label: "Afternoon", hint: "12pm – 4pm" },
  { value: "evening", label: "Evening", hint: "4pm – 7pm" },
] as const;
type TimeWindow = (typeof TIME_WINDOWS)[number]["value"];

const MAX_MESSAGE = 1000;

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, "0")}-${`${date.getDate()}`.padStart(2, "0")}`;

export function RequestViewingModal({ isOpen, onClose, propertyId, propertyTitle }: RequestViewingModalProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const token = session?.user?.accessToken;
  const [date, setDate] = useState("");
  const [timeWindow, setTimeWindow] = useState<TimeWindow | "">("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  // Same query as the navbar, so the profile is usually already cached.
  const { data: profile } = useQuery<UserProfileApiResponse>({
    queryKey: ["navbar-profile"],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/user/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to load user profile");
      return response.json();
    },
    enabled: isOpen && Boolean(token),
  });

  useEffect(() => {
    if (isOpen && profile?.data?.phone) setPhone((prev) => prev || profile.data.phone);
  }, [isOpen, profile?.data?.phone]);

  const { minDate, maxDate } = useMemo(() => {
    const today = new Date();
    const max = new Date();
    max.setFullYear(max.getFullYear() + 1);
    return { minDate: dateKey(today), maxDate: dateKey(max) };
  }, []);

  // Close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && handleClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const reset = () => {
    setDate("");
    setTimeWindow("");
    setMessage("");
    setSent(false);
  };

  const handleClose = () => {
    if (submitting) return;
    reset();
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!date) return toast.error("Please choose a preferred date");
    if (date < minDate || date > maxDate) return toast.error("Please choose a date within the next 12 months");
    if (!timeWindow) return toast.error("Please choose a preferred time");

    setSubmitting(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/appointments/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ propertyId, date, timeWindow, phone: phone.trim(), message: message.trim() }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.status) throw new Error(payload?.message || "Could not send your request");
      setSent(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send your request");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm" onClick={handleClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-viewing-title"
        className="fixed inset-x-3 top-3 z-50 max-h-[calc(100dvh-24px)] overflow-y-auto rounded-3xl border border-[#e8edf3] bg-white p-5 shadow-[0_24px_60px_rgba(15,23,42,0.16)] sm:inset-x-4 sm:p-6 md:left-1/2 md:right-auto md:top-1/2 md:w-[520px] md:-translate-x-1/2 md:-translate-y-1/2"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 id="request-viewing-title" className="text-[18px] font-extrabold tracking-tight text-[#111827]">
              Request a viewing
            </h3>
            <p className="mt-1 text-[13px] font-medium text-[#6b7280] break-words">
              {propertyTitle || "This property"}
            </p>
          </div>
          <button type="button" onClick={handleClose} className="shrink-0 text-gray-400 transition-colors hover:text-gray-900" aria-label="Close">
            <X size={20} className="stroke-[2.5]" />
          </button>
        </div>

        {!token ? (
          <div className="py-2 text-center">
            <p className="text-[14px] leading-relaxed text-[#6b7280]">
              Please sign in to request a viewing. It only takes a minute, and our team will contact you to arrange it.
            </p>
            <Link
              href={`/sign-in?callbackUrl=${encodeURIComponent(pathname || "/")}`}
              style={{ background: "linear-gradient(90.99deg, #8BCCE6 2.49%, #F6855C 99.73%)" }}
              className="mt-5 flex w-full items-center justify-center rounded-xl py-3 text-[15px] font-bold text-white shadow-md transition-opacity hover:opacity-90"
            >
              Sign in
            </Link>
            <Link href="/sign-up" className="mt-3 inline-block text-[13px] font-semibold text-[#f6855c] hover:underline">
              Create a free account
            </Link>
          </div>
        ) : sent ? (
          <div className="py-4 text-center">
            <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-[#22c55e]" />
            <p className="text-[16px] font-bold text-[#111827]">Request sent</p>
            <p className="mx-auto mt-2 max-w-[360px] text-[14px] leading-relaxed text-[#6b7280]">
              Thank you. Our team will contact you to confirm the viewing and share the exact address. We have also sent you a confirmation email.
            </p>
            <button
              type="button"
              onClick={handleClose}
              style={{ background: "linear-gradient(90.99deg, #8BCCE6 2.49%, #F6855C 99.73%)" }}
              className="mt-6 w-full rounded-xl py-3 text-[15px] font-bold text-white shadow-md transition-opacity hover:opacity-90"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="viewing-date" className="mb-1.5 block text-[13px] font-bold text-[#6b7280]">Preferred date*</label>
            <input
              id="viewing-date"
              type="date"
              value={date}
              min={minDate}
              max={maxDate}
              onChange={(event) => setDate(event.target.value)}
              className="mb-4 h-11 w-full rounded-lg border border-gray-200 px-4 text-[14px] font-medium text-gray-800 outline-none transition-all focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
            />

            <fieldset className="mb-4">
              <legend className="mb-1.5 block text-[13px] font-bold text-[#6b7280]">Preferred time*</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {TIME_WINDOWS.map((w) => {
                  const active = timeWindow === w.value;
                  return (
                    <label
                      key={w.value}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors sm:flex-col sm:items-start sm:justify-start sm:gap-0.5 ${active ? "border-[#f6855c] bg-[#fff5f4]" : "border-gray-200 hover:bg-gray-50"}`}
                    >
                      <input type="radio" name="timeWindow" value={w.value} checked={active} onChange={() => setTimeWindow(w.value)} className="sr-only" />
                      <span className="text-[14px] font-bold text-[#111827]">{w.label}</span>
                      <span className="text-[12px] font-medium text-[#6b7280]">{w.hint}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <label htmlFor="viewing-phone" className="mb-1.5 block text-[13px] font-bold text-[#6b7280]">Phone (so we can reach you)</label>
            <input
              id="viewing-phone"
              type="tel"
              value={phone}
              maxLength={40}
              onChange={(event) => setPhone(event.target.value.replace(/[^\d+()\-\s]/g, ""))}
              placeholder="+1 242 555 0100"
              className="mb-4 h-11 w-full rounded-lg border border-gray-200 px-4 text-[14px] font-medium text-gray-800 outline-none transition-all placeholder:font-normal focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
            />

            <label htmlFor="viewing-message" className="mb-1.5 block text-[13px] font-bold text-[#6b7280]">Message (optional)</label>
            <textarea
              id="viewing-message"
              value={message}
              maxLength={MAX_MESSAGE}
              rows={3}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Anything we should know? For example, other days that suit you."
              className="mb-1 w-full resize-none rounded-xl border border-gray-200 px-4 py-2.5 text-[14px] font-medium text-gray-800 outline-none transition-all placeholder:font-normal focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
            />
            <p className="mb-4 text-right text-[11px] text-gray-400">{message.length}/{MAX_MESSAGE}</p>

            <p className="mb-4 rounded-xl bg-[#f3f9fd] px-4 py-3 text-[13px] leading-relaxed text-[#2f6f9f]">
              Our team will contact you to confirm the time and share the exact address.
            </p>

            <button
              type="submit"
              disabled={submitting}
              style={{ background: "linear-gradient(90.99deg, #8BCCE6 2.49%, #F6855C 99.73%)" }}
              className="flex w-full items-center justify-center rounded-xl py-3 text-[15px] font-bold text-white shadow-md transition-opacity hover:opacity-90 disabled:opacity-70"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send request"}
            </button>
          </form>
        )}
      </div>
    </>
  );
}
