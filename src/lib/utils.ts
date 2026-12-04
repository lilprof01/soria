import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { business } from "@/content/site";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export function formatNaira(kobo: number) {
  return naira.format(kobo / 100);
}

export function whatsappLink(message?: string) {
  const text = message ?? `Hi Soria, I'd like to book an appointment.`;
  return `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function bookingMessage(service: string) {
  return whatsappLink(`Hi Soria, I'd like to book ${service}. What times do you have available?`);
}
