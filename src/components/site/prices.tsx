"use client";

import { AnimatePresence, motion } from "motion/react";
import { Tabs } from "radix-ui";
import { useState } from "react";
import { Reveal, SplitWords } from "@/components/motion";
import { categoryLabels, priceList, type ServiceCategory } from "@/content/site";
import { cn, formatNaira, whatsappLink } from "@/lib/utils";

export function Prices() {
  const items = priceList.filter((p) => p.visible);
  const categories = (Object.keys(categoryLabels) as ServiceCategory[]).filter((c) =>
    items.some((p) => p.category === c),
  );
  const [tab, setTab] = useState<ServiceCategory>(categories[0]);

  return (
    <section id="prices" className="bg-surface py-24 lg:py-36">
      <div className="container-luxe">
        <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5 text-center">
          <Reveal><span className="eyebrow">Price list</span></Reveal>
          <h2 className="font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.98]">
            <SplitWords text="Honest prices, beautiful results." />
          </h2>
          <Reveal delay={0.15} as="p" className="max-w-[520px] text-[17px] leading-relaxed text-muted">
            Starting prices for our most-booked treatments. Final price depends on the style you choose.
          </Reveal>
        </div>

        <Tabs.Root value={tab} onValueChange={(v) => setTab(v as ServiceCategory)} className="mx-auto mt-14 max-w-[900px]">
          <Reveal>
            <Tabs.List aria-label="Service categories" className="flex flex-wrap justify-center gap-2 border-b border-line pb-px">
              {categories.map((c) => (
                <Tabs.Trigger
                  key={c}
                  value={c}
                  className={cn(
                    "relative px-5 py-4 text-[12px] font-medium tracking-[0.22em] text-muted transition-colors hover:text-ink data-[state=active]:text-ink",
                  )}
                >
                  {categoryLabels[c].toUpperCase()}
                  {tab === c && (
                    <motion.span layoutId="price-tab" className="absolute inset-x-3 -bottom-px h-0.5 bg-gold" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
                  )}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </Reveal>

          {categories.map((c) => (
            <Tabs.Content key={c} value={c} forceMount className="data-[state=inactive]:hidden">
              <AnimatePresence mode="wait">
                {tab === c && (
                  <motion.ul
                    key={c}
                    initial="hidden"
                    animate="show"
                    variants={{ show: { transition: { staggerChildren: 0.05 } } }}
                    className="mt-6"
                  >
                    {items
                      .filter((p) => p.category === c)
                      .sort((a, b) => a.sortOrder - b.sortOrder)
                      .map((p) => (
                        <motion.li
                          key={p.id}
                          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }}
                          className="flex items-end gap-4 border-b border-line/70 py-5"
                        >
                          <div className="flex min-w-0 flex-col gap-1">
                            <span className="font-display text-[clamp(1.4rem,2.6vw,2rem)] leading-tight">{p.name}</span>
                            {p.note && <span className="text-[13px] text-muted">{p.note}</span>}
                          </div>
                          <span aria-hidden className="mb-2 hidden flex-1 border-b border-dotted border-muted/40 sm:block" />
                          <span className="ml-auto shrink-0 text-right text-[15px] font-medium sm:ml-0">
                            {p.showPrice ? (
                              <>
                                <span className="mr-1 text-[11px] tracking-[0.18em] text-muted">FROM</span>
                                {formatNaira(p.priceFromKobo)}
                              </>
                            ) : (
                              "Enquire"
                            )}
                          </span>
                        </motion.li>
                      ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </Tabs.Content>
          ))}
        </Tabs.Root>

        <Reveal className="mt-12 flex justify-center">
          <a
            href={whatsappLink("Hi Soria, could you send me your full price list?")}
            target="_blank"
            rel="noopener"
            className="inline-flex h-14 items-center bg-ink px-8 text-[12px] font-semibold tracking-[0.22em] text-bg transition-colors duration-300 hover:bg-gold hover:text-on-gold"
          >
            ASK ABOUT A CUSTOM LOOK
          </a>
        </Reveal>
      </div>
    </section>
  );
}
