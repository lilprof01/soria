import type { Metadata } from "next";
import Link from "next/link";
import { ReviewForm } from "@/components/site/review-form";
import { reviewServiceNames } from "@/server/reviews";

export const metadata: Metadata = {
  title: "Leave a review",
  description: "Tell us about your visit to Soria Beauty Studio.",
  // A form, not content: keep it out of search results, but links from it still count.
  robots: { index: false, follow: true },
};

export default async function ReviewPage() {
  // Cached (content:services), so the page stays static and follows her service edits.
  const services = await reviewServiceNames();

  return (
    <main className="container-luxe flex min-h-dvh flex-col gap-12 py-10 lg:py-16">
      <Link
        href="/"
        className="self-start text-[14px] tracking-[0.06em] text-muted underline-offset-4 transition-colors hover:text-accent-ink hover:underline"
      >
        ← Back to Soria
      </Link>

      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-10">
        <div className="flex flex-col gap-5">
          <span className="eyebrow">Kind words</span>
          <h1 className="font-display text-[clamp(2.4rem,6vw,4rem)] leading-[1]">Tell us about your visit.</h1>
          <p className="text-[16px] leading-relaxed text-muted">
            Your review helps other clients find us. We read every one and share our favourites on the
            website.
          </p>
        </div>
        <ReviewForm services={services} />
      </div>
    </main>
  );
}
