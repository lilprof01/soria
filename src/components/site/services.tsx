"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SplitWords } from "@/components/motion";
import { services } from "@/content/site";
import { bookingMessage, formatNaira } from "@/lib/utils";

function durationLabel(mins: number) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function Services() {
  const list = services.filter((s) => s.visible).sort((a, b) => a.sortOrder - b.sortOrder);
  const [active, setActive] = useState<string | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 22, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 180, damping: 22, mass: 0.6 });
  const current = list.find((s) => s.id === active);

  return (
    <section id="services" className="relative py-24 lg:py-36">
      <div className="container-luxe">
        <div className="mb-14 flex flex-col justify-between gap-8 lg:mb-20 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-5">
            <Reveal><span className="eyebrow">What we do</span></Reveal>
            <h2 className="max-w-[720px] font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.98]">
              <SplitWords text="Every detail, under one roof." />
            </h2>
          </div>
          <Reveal delay={0.2} className="max-w-[380px] text-[17px] leading-relaxed text-muted">
            From your lash line to your toes. Pick a service and tap Book to send your
            request straight to the studio.
          </Reveal>
        </div>

        <ul
          className="relative border-t border-line"
          onPointerMove={(e) => {
            x.set(e.clientX);
            y.set(e.clientY);
          }}
          onPointerLeave={() => setActive(null)}
        >
          {list.map((s, i) => (
            <Reveal as="li" key={s.id} delay={i * 0.05} y={24} className="border-b border-line">
              <div
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setActive(s.id);
                }}
                className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-4 py-6 sm:gap-x-8 lg:grid-cols-[60px_minmax(0,1.3fr)_minmax(0,1fr)_160px_150px] lg:py-8"
              >
                <div className="relative size-20 overflow-hidden sm:size-24 lg:hidden">
                  <Image src={s.image} alt="" fill sizes="96px" className="object-cover" />
                </div>
                <span className="hidden text-xs tracking-[0.2em] text-gold-ink lg:block">0{i + 1}</span>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <span className="hidden text-xs tracking-[0.2em] text-gold-ink sm:block lg:hidden">0{i + 1}</span>
                  <h3 className="font-display text-[clamp(1.9rem,3.6vw,3.25rem)] leading-none transition-transform duration-700 ease-luxe lg:group-hover:translate-x-4">
                    {s.name}
                  </h3>
                  <span className="text-[13px] tracking-[0.12em] text-muted lg:hidden">{s.tagline}</span>
                </div>
                <div className="col-span-2 hidden flex-col gap-1.5 lg:col-span-1 lg:flex">
                  <span className="text-[13px] tracking-[0.12em] text-gold-ink">{s.tagline}</span>
                  <p className="text-[15px] leading-relaxed text-muted">{s.description}</p>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-4 lg:col-span-1 lg:flex-col lg:items-start lg:gap-1">
                  <span className="text-[15px] font-medium">
                    {s.showPrice ? <>from {formatNaira(s.priceFromKobo)}</> : "Price on enquiry"}
                  </span>
                  <span className="text-[13px] text-muted">{durationLabel(s.durationMins)}</span>
                </div>
                <a
                  href={bookingMessage(s.name.toLowerCase())}
                  target="_blank"
                  rel="noopener"
                  className="col-span-2 inline-flex h-12 items-center justify-center gap-2 border border-ink/20 text-[12px] font-medium tracking-[0.2em] transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-on-gold lg:col-span-1"
                  aria-label={`Book ${s.name}`}
                >
                  BOOK <ArrowUpRight className="size-4" />
                </a>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>

      <motion.div
        aria-hidden
        style={{ x: sx, y: sy }}
        className="pointer-events-none fixed left-0 top-0 z-30 hidden lg:block"
      >
        <AnimatePresence>
          {current && (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute -left-[150px] -top-[190px] h-[380px] w-[300px] overflow-hidden shadow-2xl"
            >
              <Image src={current.image} alt="" fill sizes="300px" className="object-cover" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
