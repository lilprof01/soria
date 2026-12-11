import { SlotImage } from "@/components/slot-image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Reveal, SplitWords } from "@/components/motion";
import { BookButton } from "@/components/booking/book-button";
import { pageForService, type ServicePageLink } from "@/content/service-pages";
import type { PriceCategory, Service, ServiceCategory } from "@/content/site";
import { formatNaira } from "@/lib/utils";

const pickerCategory: Record<ServiceCategory, PriceCategory> = {
  lashes: "lashes",
  brows: "brows",
  nails: "nails",
  hair: "hair",
  pedicure: "nails",
};

function durationLabel(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function Services({ services, pages }: { services: Service[]; pages: ServicePageLink[] }) {
  const list = services.filter((s) => s.visible).sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section id="services" className="relative py-24 lg:py-36">
      <div className="container-luxe">
        <div className="mb-14 flex flex-col justify-between gap-8 lg:mb-20 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-5">
            <Reveal>
              <span className="eyebrow">What we do</span>
            </Reveal>
            <h2 className="max-w-[720px] font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.98]">
              <SplitWords text="Every detail, under one roof." />
            </h2>
          </div>
          <Reveal delay={0.2} className="max-w-[380px] text-[17px] leading-relaxed text-muted">
            Lash extensions, brows, nails, hair and pedicure in Sango Ota. Pick your services,
            choose a date and time, and your booking goes straight to the studio on WhatsApp.
          </Reveal>
        </div>

        <ul className="border-t border-line">
          {list.map((s, i) => (
            <Reveal as="li" key={s.id} delay={i * 0.05} y={24} className="border-b border-line">
              <div className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-4 py-6 sm:gap-x-8 lg:grid-cols-[60px_minmax(0,1.3fr)_minmax(0,1fr)_160px_150px] lg:py-8">
                <div className="relative size-20 overflow-hidden sm:size-24 lg:hidden">
                  <SlotImage src={s.image} fallback={s.imageFallback} alt="" fill sizes="96px" className="object-cover" />
                </div>
                <span className="hidden text-xs tracking-[0.2em] text-accent-ink lg:block">
                  0{i + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <span className="hidden text-xs tracking-[0.2em] text-accent-ink sm:block lg:hidden">
                    0{i + 1}
                  </span>
                  <h3 className="font-display text-[clamp(1.9rem,3.6vw,3.25rem)] leading-none transition-transform duration-700 ease-luxe lg:group-hover:translate-x-4">
                    {pageForService(pages, s.slug) ? (
                      <Link
                        href={pageForService(pages, s.slug)!.href}
                        className="underline-offset-[6px] decoration-1 hover:underline"
                      >
                        {s.name}
                      </Link>
                    ) : (
                      s.name
                    )}
                  </h3>
                  <span className="text-[13px] tracking-[0.12em] text-muted lg:hidden">
                    {s.tagline}
                  </span>
                </div>
                <div className="col-span-2 hidden flex-col gap-1.5 lg:col-span-1 lg:flex">
                  <span className="text-[13px] tracking-[0.12em] text-accent-ink">{s.tagline}</span>
                  <p className="text-[15px] leading-relaxed text-muted">{s.description}</p>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-4 lg:col-span-1 lg:flex-col lg:items-start lg:gap-1">
                  <span className="text-[15px] font-medium">
                    {s.showPrice ? <>from {formatNaira(s.priceFromKobo)}</> : "Price on enquiry"}
                  </span>
                  <span className="text-[13px] text-muted">{durationLabel(s.durationMins)}</span>
                </div>
                <BookButton
                  category={pickerCategory[s.category]}
                  className="col-span-2 inline-flex h-12 items-center justify-center gap-2 border border-ink/20 text-[12px] font-medium tracking-[0.2em] transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-on-accent lg:col-span-1"
                  aria-label={`Book ${s.name}`}
                >
                  BOOK <ArrowUpRight className="size-4" />
                </BookButton>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
