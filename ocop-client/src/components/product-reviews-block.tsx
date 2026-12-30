"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Review {
  id: string;
  author: string;
  location: string;
  date: string;
  /** Sort key, newest has the highest number. */
  order: number;
  rating: number;
  title: string;
  body: string;
  variant: string;
  verified: boolean;
  topics: string[];
  helpful: number;
  photo?: string;
  reply?: string;
}

export interface ProductReviewsBlockProps {
  product?: string;
  reviews?: Review[];
  pageSize?: number;
  onHelpful?: (id: string) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "#0A0A0A", title: "#FFFFFF", muted: "rgba(255,255,255,0.45)", body: "rgba(255,255,255,0.68)", line: "rgba(255,255,255,0.12)", card: "#141414", well: "rgba(255,255,255,0.04)", photo: "#F1F1F1", chip: "rgba(255,255,255,0.06)", buttonBg: "#FFFFFF", buttonText: "#111111", star: "#F5B544", accent: "#7CDE6A", ring: "rgba(255,255,255,0.5)" },
  light: { bg: "#FFFFFF", title: "#111111", muted: "rgba(0,0,0,0.45)", body: "rgba(0,0,0,0.68)", line: "rgba(0,0,0,0.1)", card: "#F7F7F6", well: "rgba(0,0,0,0.03)", photo: "#F1F1F1", chip: "rgba(0,0,0,0.05)", buttonBg: "#111111", buttonText: "#FFFFFF", star: "#C9850B", accent: "#2F9E44", ring: "rgba(0,0,0,0.45)" },
};
const AVATAR = ["#F472B6", "#60A5FA", "#A78BFA", "#34D399", "#FB923C", "#FBBF24", "#22D3EE"];
const R = (id: string, author: string, location: string, date: string, order: number, rating: number, title: string, body: string, variant: string, topics: string[], helpful: number, extra: Partial<Review> = {}): Review => ({ id, author, location, date, order, rating, title, body, variant, verified: true, topics, helpful, ...extra });
const REVIEWS: Review[] = [
  R("r1", "Maya P.", "London", "Oct 28, 2026", 10, 5, "Forget they're in", "I wear these for six hours on long-haul flights and forget they're in. Noise cancelling knocks out the engine drone completely, and the case still had two charges left when I landed. The fit took a day to get right with the medium tips.", "Black", ["Noise cancelling", "Comfort", "Battery"], 48, { photo: "/demo/wireless-earbuds.webp", reply: "Thanks Maya! Glad they made the flight easier. Safe travels." }),
  R("r2", "Jonas B.", "Oslo", "Oct 22, 2026", 9, 4, "Great sound, case is a bit slippery", "Sound is warm without being boomy and calls are clear even outside. My only gripe is the matte case slips out of pockets easily. A silicone cover fixed it.", "Black", ["Sound", "Case"], 31),
  R("r3", "Elif D.", "Istanbul", "Oct 15, 2026", 8, 5, "Battery lasts all week", "I charge the case once a week with daily commutes and a few gym sessions. Switching between laptop and phone is instant.", "Stone", ["Battery", "Connectivity"], 22),
  R("r4", "Sam K.", "Portland", "Oct 9, 2026", 7, 3, "Good, not for big ears", "They sound good but the largest tips still feel loose during runs. Fine for desk work. Customer support sent me a free set of foam tips which helped.", "Black", ["Comfort", "Fit"], 17, { reply: "Hi Sam, thanks for the honest feedback. The foam tips are now included with every pair." }),
  R("r5", "Grace L.", "Singapore", "Sep 30, 2026", 6, 5, "Best purchase this year", "Replaced my old over-ears for the office. Noise cancelling is genuinely good and they're light enough to wear all day.", "Stone", ["Noise cancelling", "Comfort"], 12, { photo: "/demo/wireless-earbuds.webp" }),
  R("r6", "Hugo B.", "Lyon", "Sep 24, 2026", 5, 4, "Solid all-rounder", "Clear calls, decent battery, the app is simple. Touch controls take some getting used to.", "Black", ["Sound", "Controls"], 8),
  R("r7", "Priya N.", "Bangalore", "Sep 18, 2026", 4, 5, "Comfortable for hours", "I have small ears and the small tips are perfect. No discomfort after a full workday of calls.", "Stone", ["Comfort", "Fit"], 6),
  R("r8", "Tom B.", "Berlin", "Sep 3, 2026", 3, 2, "Left bud disconnects", "The left bud dropped out a few times a day. Support replaced the pair quickly and the new ones have been fine so far.", "Black", ["Connectivity"], 5),
];
const SORTS = { helpful: "Most helpful", newest: "Newest", high: "Highest rated", low: "Lowest rated" } as const;

function Stars({ value, color, size = 13 }: { value: number; color: string; size?: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i <= value ? color : "none"} stroke={color} strokeWidth="1.6" aria-hidden="true">
          <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z" />
        </svg>
      ))}
    </span>
  );
}

export function ProductReviewsBlock({ product = "Wireless Earbuds", reviews = REVIEWS, pageSize = 4, onHelpful, theme = "dark", className }: ProductReviewsBlockProps) {
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [topic, setTopic] = React.useState<string | null>(null);
  const [stars, setStars] = React.useState<number | null>(null);
  const [withPhotos, setWithPhotos] = React.useState(false);
  const [sort, setSort] = React.useState<keyof typeof SORTS>("helpful");
  const [shown, setShown] = React.useState(pageSize);
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
  const [voted, setVoted] = React.useState<Record<string, boolean>>({});

  const avg = reviews.reduce((a, r) => a + r.rating, 0) / reviews.length;
  const topics = Array.from(new Set(reviews.flatMap((r) => r.topics)))
    .map((t) => ({ t, n: reviews.filter((r) => r.topics.includes(t)).length }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 6);
  const list = reviews
    .filter((r) => (!topic || r.topics.includes(topic)) && (!stars || r.rating === stars) && (!withPhotos || r.photo))
    .sort((a, b) => (sort === "newest" ? b.order - a.order : sort === "high" ? b.rating - a.rating || b.order - a.order : sort === "low" ? a.rating - b.rating || b.order - a.order : b.helpful + (voted[b.id] ? 1 : 0) - (a.helpful + (voted[a.id] ? 1 : 0))));
  const visible = list.slice(0, shown);
  const reset = () => setShown(pageSize);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.bg } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const chip = (on: boolean) => ({ background: on ? p.buttonBg : p.chip, color: on ? p.buttonText : p.title, ...ring });

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.title }} aria-labelledby={`${uid}-t`}>
      <div className="mx-auto max-w-4xl px-4 py-12 @[640px]:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id={`${uid}-t`} className="m-0 text-[28px] font-semibold tracking-[-0.03em] @[640px]:text-[34px]">
              Reviews
            </h2>
            <div className="mt-2 flex items-center gap-2.5 text-[13.5px]" style={{ color: p.muted }}>
              <span className="text-[22px] font-semibold tabular-nums" style={{ color: p.title }}>
                {avg.toFixed(1)}
              </span>
              <Stars value={Math.round(avg)} color={p.star} size={15} />
              <span>
                {reviews.length} reviews of {product}
              </span>
            </div>
          </div>
          <label className="sr-only" htmlFor={`${uid}-sort`}>
            Sort reviews
          </label>
          <select
            id={`${uid}-sort`}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as keyof typeof SORTS);
              reset();
            }}
            className={cn("h-10 cursor-pointer rounded-full border px-4 text-[13px]", focus)}
            style={{ borderColor: p.line, background: p.bg, color: p.title, ...ring }}
          >
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter reviews">
          <button type="button" aria-pressed={withPhotos} onClick={() => {
              setWithPhotos((w) => !w);
              reset();
            }} className={cn("flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 text-[12.5px] font-medium", focus)} style={chip(withPhotos)}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 6h16v13H4zM8 13l3 3 5-6 4 5" />
            </svg>
            With photos
          </button>
          {[5, 4, 3].map((s) => (
            <button key={s} type="button" aria-pressed={stars === s} onClick={() => {
                setStars((x) => (x === s ? null : s));
                reset();
              }} className={cn("h-8 cursor-pointer rounded-full border-0 px-3 text-[12.5px] font-medium tabular-nums", focus)} style={chip(stars === s)}>
              {s} ★
            </button>
          ))}
          <span className="mx-1 hidden w-px self-stretch @[640px]:block" style={{ background: p.line }} aria-hidden="true" />
          {topics.map(({ t, n }) => (
            <button key={t} type="button" aria-pressed={topic === t} onClick={() => {
                setTopic((x) => (x === t ? null : t));
                reset();
              }} className={cn("h-8 cursor-pointer rounded-full border-0 px-3 text-[12.5px]", focus)} style={chip(topic === t)}>
              {t} <span className="tabular-nums opacity-60">{n}</span>
            </button>
          ))}
        </div>
        <p className="m-0 mt-3 text-[12.5px]" style={{ color: p.muted }} aria-live="polite">
          {list.length === reviews.length ? `Showing ${Math.min(shown, list.length)} of ${list.length}` : `${list.length} ${list.length === 1 ? "review matches" : "reviews match"}`}
        </p>

        <ul className="m-0 mt-4 list-none p-0">
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((r, i) => {
              const long = r.body.length > 170;
              const open = !!expanded[r.id];
              const isVoted = !!voted[r.id];
              return (
                <motion.li key={r.id} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.3, delay: reduce ? 0 : Math.min(i, 4) * 0.04 }} className="border-t py-6" style={{ borderColor: p.line }}>
                  <div className="grid grid-cols-1 gap-4 @[640px]:grid-cols-[180px_minmax(0,1fr)]">
                    <div className="flex items-center gap-3 @[640px]:flex-col @[640px]:items-start">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-[#0A0A0A]" style={{ background: AVATAR[Number(r.id.replace(/\D/g, "")) % AVATAR.length] }} aria-hidden="true">
                        {r.author[0]}
                      </span>
                      <span>
                        <span className="block text-[14px] font-medium">{r.author}</span>
                        <span className="block text-[12px]" style={{ color: p.muted }}>
                          {r.location}
                        </span>
                        {r.verified && (
                          <span className="mt-1 flex items-center gap-1 text-[11.5px]" style={{ color: p.accent }}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6zM9 12l2 2 4-4" />
                            </svg>
                            Verified buyer
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Stars value={r.rating} color={p.star} />
                        <span className="text-[12px]" style={{ color: p.muted }}>
                          {r.date} · {r.variant}
                        </span>
                      </div>
                      <h3 className="m-0 mt-2 text-[15.5px] font-semibold">{r.title}</h3>
                      <p className="m-0 mt-1.5 text-[14px] leading-relaxed" style={{ color: p.body }}>
                        {long && !open ? `${r.body.slice(0, 170).trimEnd()}…` : r.body}
                        {long && (
                          <button type="button" onClick={() => setExpanded((e) => ({ ...e, [r.id]: !open }))} aria-expanded={open} className={cn("ml-1.5 cursor-pointer border-0 bg-transparent p-0 text-[13px] font-medium underline-offset-2 hover:underline", focus)} style={{ color: p.title, ...ring }}>
                            {open ? "Show less" : "Read more"}
                          </button>
                        )}
                      </p>
                      {r.photo && (
                        <span className="mt-3 block h-20 w-20 overflow-hidden rounded-xl" style={{ background: p.photo }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={r.photo} alt={`Photo from ${r.author}`} className="h-full w-full object-cover" />
                        </span>
                      )}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {r.topics.map((t) => (
                          <span key={t} className="rounded-md px-2 py-0.5 text-[11.5px]" style={{ background: p.chip, color: p.muted }}>
                            {t}
                          </span>
                        ))}
                      </div>
                      {r.reply && (
                        <div className="mt-4 rounded-xl border-l-2 px-4 py-3 text-[13px]" style={{ borderColor: p.accent, background: p.well }}>
                          <p className="m-0 text-[12px] font-semibold">Reply from Northline</p>
                          <p className="m-0 mt-1 leading-relaxed" style={{ color: p.body }}>
                            {r.reply}
                          </p>
                        </div>
                      )}
                      <div className="mt-4 flex items-center gap-3 text-[12.5px]" style={{ color: p.muted }}>
                        <span>Helpful?</span>
                        <button
                          type="button"
                          aria-pressed={isVoted}
                          onClick={() => {
                            setVoted((v) => ({ ...v, [r.id]: !isVoted }));
                            if (!isVoted) onHelpful?.(r.id);
                          }}
                          className={cn("flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12.5px]", focus)}
                          style={{ borderColor: isVoted ? p.accent : p.line, background: isVoted ? `${p.accent}1A` : "transparent", color: isVoted ? p.accent : p.title, ...ring }}
                          aria-label={`Mark review by ${r.author} as helpful, ${r.helpful + (isVoted ? 1 : 0)} people found it helpful`}
                        >
                          <motion.svg key={String(isVoted)} width="13" height="13" viewBox="0 0 24 24" fill={isVoted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={reduce || !isVoted ? false : { scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 14 }} aria-hidden="true">
                            <path d="M7 10v11H3V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 17.7 21H7" />
                          </motion.svg>
                          <span className="tabular-nums">{r.helpful + (isVoted ? 1 : 0)}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {list.length === 0 && (
          <div className="border-t py-12 text-center" style={{ borderColor: p.line }}>
            <p className="m-0 text-[14px]">No reviews match these filters.</p>
            <button
              type="button"
              onClick={() => {
                setTopic(null);
                setStars(null);
                setWithPhotos(false);
              }}
              className={cn("mt-3 cursor-pointer border-0 bg-transparent text-[13px] underline", focus)}
              style={{ color: p.body, ...ring }}
            >
              Clear filters
            </button>
          </div>
        )}
        {shown < list.length && (
          <div className="border-t pt-6 text-center" style={{ borderColor: p.line }}>
            <button type="button" onClick={() => setShown((s) => s + pageSize)} className={cn("h-11 cursor-pointer rounded-full border px-6 text-[13.5px] font-medium", focus)} style={{ borderColor: p.line, background: "transparent", color: p.title, ...ring }}>
              Show {Math.min(pageSize, list.length - shown)} more reviews
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductReviewsBlock;
