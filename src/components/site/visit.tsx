import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { Reveal, SplitWords } from "@/components/motion";
import { WhatsAppIcon } from "@/components/icons";
import type { Business } from "@/content/site";
import { BookButton } from "@/components/booking/book-button";

export function Visit({ business }: { business: Business }) {
  const pin = `${business.geo.lat},${business.geo.lng}`;
  const mapSrc = `https://www.google.com/maps?q=${pin}&z=17&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${pin}`;
  return (
    <section id="visit" className="py-24 lg:py-36">
      <div className="container-luxe">
        <div className="mb-14 flex flex-col items-center gap-5 text-center">
          <Reveal>
            <span className="eyebrow">Visit the studio</span>
          </Reveal>
          <h2 className="max-w-[900px] font-display text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.95]">
            <SplitWords text="Your seat is waiting." />
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-px border border-line bg-line lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <Reveal className="relative min-h-[380px] bg-surface lg:min-h-[560px]">
            <iframe
              title={`Map showing ${business.name}`}
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full grayscale-[0.85] contrast-[1.05] dark:invert-[0.9] dark:hue-rotate-180"
            />
          </Reveal>

          <div className="flex flex-col bg-bg">
            <Reveal className="flex flex-col gap-3 border-b border-line p-8 lg:p-10">
              <span className="flex items-center gap-3 text-[11px] tracking-[0.25em] text-accent-ink">
                <MapPin className="size-4" /> ADDRESS
              </span>
              <address className="text-[18px] not-italic leading-relaxed text-ink lg:text-[19px]">
                {business.addressLines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              <a
                href={directions}
                target="_blank"
                rel="noopener"
                className="mt-2 inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.2em] text-accent-ink hover:text-ink"
              >
                GET DIRECTIONS <ArrowUpRight className="size-4" />
              </a>
            </Reveal>
            <Reveal delay={0.1} className="flex flex-col gap-4 border-b border-line p-8 lg:p-10">
              <span className="flex items-center gap-3 text-[11px] tracking-[0.25em] text-accent-ink">
                <Clock className="size-4" /> OPENING HOURS
              </span>
              <dl className="flex flex-col gap-3">
                {business.hours.map((h) => (
                  <div key={h.days} className="flex justify-between gap-4 text-[15px]">
                    <dt className="text-muted">{h.days}</dt>
                    <dd className="font-medium">{h.hours}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-[13px] text-muted">All visits by appointment.</p>
            </Reveal>
            <Reveal delay={0.2} className="flex flex-1 flex-col justify-end gap-3 p-8 lg:p-10">
              <BookButton className="inline-flex h-14 items-center justify-center gap-3 bg-accent text-[12px] font-semibold tracking-[0.22em] text-on-accent transition-colors duration-300 hover:bg-ink hover:text-bg">
                <WhatsAppIcon className="size-5" /> BOOK AN APPOINTMENT
              </BookButton>
              <a
                href={`tel:${business.phoneE164}`}
                className="inline-flex h-14 items-center justify-center gap-3 border border-ink/20 text-[12px] font-medium tracking-[0.22em] transition-colors duration-300 hover:border-accent hover:text-accent-ink"
              >
                <Phone className="size-4" /> CALL {business.phoneDisplay}
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
