import { SlotImage } from "@/components/slot-image";
import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import { Parallax, Reveal, SplitWords } from "@/components/motion";
import type { ImageDefault } from "@/content/images";
import type { TrainingCourse } from "@/content/site";
import { formatNaira, whatsappLink } from "@/lib/utils";

/** Inside of one course card (dark band). `labelled` shows an ENQUIRE button instead of the round arrow. */
export function CourseCard({
  course: c,
  index: i,
  whatsapp,
  labelled = false,
}: {
  course: TrainingCourse;
  index: number;
  whatsapp: string;
  labelled?: boolean;
}) {
  const href = whatsappLink(whatsapp, `Hi Soria, I'm interested in the ${c.name}. Could you send me the details?`);
  return (
    <>
      <div className="flex items-start justify-between">
        <span className="text-xs tracking-[0.25em] text-accent">0{i + 1}</span>
        <span className="border border-white/15 px-3 py-1 text-[11px] tracking-[0.18em] text-cream/70">{c.duration.toUpperCase()}</span>
      </div>
      <h3 className="font-display text-[clamp(1.8rem,2.6vw,2.4rem)] leading-[1.05]">{c.name}</h3>
      <ul className="flex flex-col gap-3 text-[15px] text-cream/75">
        {c.includes.map((inc) => (
          <li key={inc} className="flex items-center gap-3">
            <Check className="size-4 shrink-0 text-accent" /> {inc}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-end justify-between gap-4 border-t border-white/10 pt-6">
        <div className="flex flex-col gap-1">
          <span className="font-display text-3xl">{formatNaira(c.feeKobo)}</span>
          <span className="text-[12px] tracking-[0.12em] text-cream/60">Next intake · {c.nextIntake}</span>
        </div>
        {labelled ? (
          <a
            href={href}
            target="_blank"
            rel="noopener"
            aria-label={`Enquire about ${c.name}`}
            className="inline-flex h-12 shrink-0 items-center gap-2 border border-accent px-5 text-[12px] font-semibold tracking-[0.22em] text-accent transition-colors duration-300 hover:bg-accent hover:text-night"
          >
            ENQUIRE <ArrowUpRight className="size-4" />
          </a>
        ) : (
          <a
            href={href}
            target="_blank"
            rel="noopener"
            aria-label={`Enquire about ${c.name}`}
            className="grid size-12 shrink-0 place-items-center rounded-full border border-accent text-accent transition-all duration-500 group-hover:rotate-45 group-hover:bg-accent group-hover:text-night"
          >
            <ArrowUpRight className="size-5" />
          </a>
        )}
      </div>
    </>
  );
}

export function Training({
  trainingCourses,
  image,
  whatsapp,
  openDaily,
  pageHref,
}: {
  /** The /training page, when it is visible. */
  pageHref?: string;
  /** "…we use in the studio every day." only while she opens every day. */
  openDaily: boolean;
  trainingCourses: TrainingCourse[];
  image: ImageDefault;
  whatsapp: string;
}) {
  const courses = trainingCourses.filter((c) => c.visible).sort((a, b) => a.sortOrder - b.sortOrder);
  return (
    <section id="training" className="grain relative overflow-hidden bg-night py-24 text-cream lg:py-36">
      <Parallax className="!absolute inset-0 opacity-25" distance={120}>
        <SlotImage src={image.src} fallback={image.fallback} alt={image.alt} fill sizes="100vw" className="object-cover" />
      </Parallax>
      <div className="absolute inset-0 bg-gradient-to-b from-night via-night/85 to-night" />

      <div className="container-luxe relative">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="flex max-w-[720px] flex-col gap-5">
            <Reveal><span className="eyebrow !text-accent">The Soria Academy</span></Reveal>
            <h2 className="font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.98]">
              <SplitWords text="Turn your curiosity into a craft." />
            </h2>
          </div>
          <Reveal delay={0.15} as="p" className="max-w-[400px] text-[17px] leading-relaxed text-cream/70">
            Small classes, real models and hands-on practice from day one. Learn the techniques we use in the
            studio{openDaily ? " every day" : ""}.
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-px bg-white/10 md:grid-cols-3">
          {courses.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.1} className="group flex flex-col gap-8 bg-night p-8 transition-colors duration-500 hover:bg-night-2 lg:p-10">
              <CourseCard course={c} index={i} whatsapp={whatsapp} />
            </Reveal>
          ))}
        </div>

        {pageHref && (
          <div className="mt-12 flex justify-center">
            <Link
              href={pageHref}
              className="text-[15px] tracking-[0.06em] text-cream/70 underline-offset-4 transition-colors hover:text-accent hover:underline"
            >
              More about training →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
