"use client";

import { motion } from "motion/react";
import { Tabs } from "radix-ui";
import { useState } from "react";
import { BadgeCheck, CalendarClock, Gift, ShieldCheck, Wallet } from "lucide-react";
import Link from "next/link";
import { Reveal, SplitWords } from "@/components/motion";
import { policyItems } from "@/content/copy";
import { pagesForPriceCategory, type ServicePageLink } from "@/content/service-pages";
import {
  loyalty,
  priceCategoryLabels,
  type PriceCategory,
  type PriceItem,
} from "@/content/site";
import { whatsappLink } from "@/lib/utils";
import { PriceRowContent, priceRowClass } from "./price-row";

const policyIcons = [Wallet, BadgeCheck, CalendarClock, ShieldCheck];

export function Prices({
  priceList,
  depositPercent,
  whatsapp,
  pages,
}: {
  priceList: PriceItem[];
  depositPercent: number;
  whatsapp: string;
  /** Visible service landing pages, linked under their price tab. */
  pages: ServicePageLink[];
}) {
  const items = priceList.filter((p) => p.visible);
  const categories = (Object.keys(priceCategoryLabels) as PriceCategory[]).filter((c) =>
    items.some((p) => p.category === c),
  );
  const [tab, setTab] = useState<PriceCategory>(categories[0]);
  const [hovered, setHovered] = useState<PriceCategory | null>(null);

  return (
    <section id="prices" className="bg-surface py-24 lg:py-36">
      <div className="container-luxe">
        <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5 text-center">
          <Reveal>
            <span className="eyebrow">Price list</span>
          </Reveal>
          <h2 className="font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.98]">
            <SplitWords text="Honest prices, beautiful results." />
          </h2>
          <Reveal
            delay={0.15}
            as="p"
            className="max-w-[520px] text-[17px] leading-relaxed text-muted"
          >
            Soria&apos;s current prices for lashes, brows, nails and hair in Sango Ota. Prices are
            fixed. Tap + to add services, then book a date and time. A {depositPercent}%
            deposit locks in your appointment.
          </Reveal>
        </div>

        <Tabs.Root
          value={tab}
          onValueChange={(v) => setTab(v as PriceCategory)}
          className="mx-auto mt-14 max-w-[900px]"
        >
          <Reveal>
            <Tabs.List
              aria-label="Price categories"
              onMouseLeave={() => setHovered(null)}
              className="flex flex-wrap justify-center gap-1 border-b border-line pb-px sm:gap-2"
            >
              {categories.map((c) => (
                <Tabs.Trigger
                  key={c}
                  value={c}
                  onMouseEnter={() => setHovered(c)}
                  className="relative cursor-pointer px-3 py-4 text-[11px] font-medium tracking-[0.2em] text-muted transition-colors hover:text-ink data-[state=active]:text-ink sm:px-5 sm:text-[12px]"
                >
                  {priceCategoryLabels[c].toUpperCase()}
                  {(hovered ?? tab) === c && (
                    <motion.span
                      layoutId="price-tab"
                      className="absolute inset-x-3 -bottom-px h-0.5 bg-accent"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </Reveal>

          {categories.map((c) => (
            <Tabs.Content key={c} value={c} forceMount className="data-[state=inactive]:hidden">
              {/* Every category stays in the HTML (hidden via CSS) so search engines and AI see all prices. */}
              <motion.ul
                initial="hidden"
                animate={tab === c ? "show" : "hidden"}
                variants={{ show: { transition: { staggerChildren: 0.04 } } }}
                className="mt-6"
              >
                {items
                  .filter((p) => p.category === c)
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((p) => (
                    <motion.li
                      key={p.id}
                      variants={{
                        hidden: { opacity: 0, y: 14 },
                        show: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                        },
                      }}
                      className={priceRowClass}
                    >
                      <PriceRowContent item={p} />
                    </motion.li>
                  ))}
              </motion.ul>
              {pagesForPriceCategory(pages, c).length > 0 && (
                <p className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
                  {pagesForPriceCategory(pages, c).map((page) => (
                    <Link
                      key={page.slug}
                      href={page.href}
                      className="text-[15px] tracking-[0.06em] text-muted underline-offset-4 transition-colors hover:text-accent-ink hover:underline"
                    >
                      More about {page.label.toLowerCase()} →
                    </Link>
                  ))}
                </p>
              )}
              {c === "retail" && (
                <p className="mt-4 text-[13px] text-muted">Available to buy in the studio.</p>
              )}
            </Tabs.Content>
          ))}
        </Tabs.Root>

        <div className="mx-auto mt-16 grid max-w-[1100px] grid-cols-1 gap-px border border-line bg-line lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2">
            {policyItems(depositPercent).map((p, i) => {
              const Icon = policyIcons[i % policyIcons.length];
              return (
                <Reveal key={p.title} delay={i * 0.06} className="flex gap-4 bg-bg p-6 lg:p-7">
                  <Icon className="mt-0.5 size-5 shrink-0 text-accent-ink" aria-hidden />
                  <div className="flex flex-col gap-1">
                    <span className="text-[15px] font-medium">{p.title}</span>
                    <span className="text-[14px] leading-relaxed text-muted">{p.body}</span>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <Reveal
            delay={0.15}
            className="grain relative flex flex-col gap-6 bg-night p-7 text-cream lg:p-9"
          >
            <div className="flex items-center gap-3">
              <Gift className="size-5 text-accent" aria-hidden />
              <span className="text-[12px] font-medium tracking-[0.25em] text-accent">
                LOYALTY CARD
              </span>
            </div>
            <p className="font-display text-[28px] leading-tight">
              The more you glow, the more you save.
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-4">
              {loyalty.map((l) => (
                <li key={l.visit} className="flex flex-col border-t border-white/15 pt-3">
                  <span className="font-display text-[26px] leading-none text-accent">
                    {l.discount}
                  </span>
                  <span className="mt-1 text-[13px] text-cream/70">{l.visit}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal className="mt-12 flex justify-center">
          <a
            href={whatsappLink(whatsapp, "Hi Soria, I'd like to ask about a custom look.")}
            target="_blank"
            rel="noopener"
            className="inline-flex h-14 items-center bg-ink px-8 text-[12px] font-semibold tracking-[0.22em] text-bg transition-colors duration-300 hover:bg-accent hover:text-on-accent"
          >
            ASK ABOUT A CUSTOM LOOK
          </a>
        </Reveal>
      </div>
    </section>
  );
}
