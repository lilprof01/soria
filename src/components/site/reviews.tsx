import { Star } from "lucide-react";
import { Reveal, SplitWords } from "@/components/motion";
import type { Review } from "@/content/site";

export function Reviews({
  reviews,
  tiktokLikes,
  tiktokHandle,
}: {
  reviews: Review[];
  tiktokLikes: string;
  tiktokHandle: string;
}) {
  const list = reviews.filter((r) => r.visible);
  const row = [...list, ...list];
  return (
    <section id="reviews" className="overflow-hidden py-24 lg:py-36">
      <div className="container-luxe mb-14 flex flex-col items-center gap-5 text-center">
        <Reveal><span className="eyebrow">Kind words</span></Reveal>
        <h2 className="max-w-[760px] font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.98]">
          <SplitWords text="Loved in Sango Ota and beyond." />
        </h2>
        <Reveal delay={0.15} as="p" className="text-[15px] tracking-[0.08em] text-muted">
          {tiktokLikes} likes on TikTok · {tiktokHandle}
        </Reveal>
      </div>

      <div className="group relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-bg to-transparent sm:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-bg to-transparent sm:w-40" />
        <ul className="animate-marquee flex w-max gap-6 [--marquee-duration:60s] group-hover:[animation-play-state:paused]">
          {row.map((r, i) => (
            <li
              key={`${r.id}-${i}`}
              aria-hidden={i >= list.length}
              className="flex w-[320px] shrink-0 flex-col gap-6 border border-line bg-surface p-8 sm:w-[400px]"
            >
              <div className="flex gap-1 text-accent" aria-label={`${r.rating} out of 5 stars`}>
                {Array.from({ length: r.rating }).map((_, s) => (
                  <Star key={s} className="size-4 fill-current" aria-hidden />
                ))}
              </div>
              <p className="font-display text-[22px] leading-snug">&ldquo;{r.body}&rdquo;</p>
              <div className="mt-auto flex items-center justify-between border-t border-line pt-5 text-[13px]">
                <span className="font-medium">{r.author}</span>
                <span className="tracking-[0.1em] text-muted">{r.service}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
