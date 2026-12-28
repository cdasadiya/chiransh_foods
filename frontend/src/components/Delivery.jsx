import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { schedule } from "@/lib/delivery";
import { displayDate, timeRange } from "@/lib/order";

export function useDelivery(product, quantity) {
  const [tick, setTick] = useState(0);
  const [choice, choose] = useState(null);
  const [rejected, reject] = useState(false);
  const offset = useMemo(
    () => product.serverTime - (product.receivedAt ?? Date.now()),
    [product],
  );
  useEffect(() => {
    const refresh = () => setTick((n) => n + 1);
    const timer = setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const days = useMemo(
    () =>
      Number.isFinite(offset)
        ? schedule(product, quantity, Date.now() + offset)
        : [],
    [product, quantity, offset, tick],
  );
  const first = days.find((d) => d.available.length);
  const earliest = first?.available[0];
  const day =
    days.find((d) => d.date === choice?.date && d.available.length) || first;
  const selected = choice
    ? day?.available.find((s) => s.date === choice.date && s.id === choice.id)
    : earliest;
  useEffect(() => {
    if (!choice && earliest) choose(earliest);
  }, [choice, earliest]);
  return {
    days,
    day,
    earliest,
    selected: rejected ? null : selected,
    expired: rejected || Boolean(choice && !selected),
    reject,
    select(slot) {
      choose(slot);
      reject(false);
    },
  };
}

const card =
  "relative flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-leaf/20 bg-ivory p-2 text-xs text-leaf transition hover:border-leaf focus-visible:outline-2 focus-visible:outline-saffron disabled:cursor-not-allowed disabled:border-transparent disabled:bg-stone-100 disabled:text-stone-500 aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-cream";
export default function Delivery({ delivery }) {
  const { days, day, earliest, selected, select, expired } = delivery;
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const strip = useRef(null);
  const title = (d) =>
    d.index < 2
      ? t(d.index ? "delivery.tomorrow" : "delivery.today")
      : displayDate(d.date, language, { weekday: "short" });
  const stamp = (d) =>
    displayDate(d.date, language, { day: "numeric", month: "short" });
  const move = (dir) =>
    strip.current.scrollBy({
      left: dir * strip.current.clientWidth,
      behavior: "smooth",
    });
  useEffect(() => {
    const el = strip.current;
    const active = el?.querySelector("[aria-pressed=true]");
    if (active) {
      const delta =
        active.getBoundingClientRect().left - el.getBoundingClientRect().left;
      if (delta < 0 || delta + active.offsetWidth > el.clientWidth)
        el.scrollLeft += delta;
    }
  }, [day?.date]);
  if (!earliest)
    return (
      <p role="status" className="rounded-xl bg-ivory p-4 text-sm text-leaf">
        {t("delivery.none")}
      </p>
    );
  const first = days.find((d) => d.date === earliest.date);
  return (
    <section
      data-testid="delivery"
      className="@container space-y-3 rounded-2xl border border-leaf/15 bg-white/70 p-3 text-leaf shadow-soft"
    >
      <div
        className="inline-flex items-center gap-2 rounded-2xl bg-leaf/10 px-3 py-2 text-xs font-semibold"
        data-testid="earliest"
      >
        <Clock size={16} className="shrink-0" />
        <span>
          {t("delivery.earliest")} · {title(first)}{" "}
          {first.index > 1 && stamp(first)} ·{" "}
          <span className="whitespace-nowrap">
            {timeRange(earliest, language)} IST
          </span>
        </span>
      </div>
      <h2 className="flex items-center gap-2 font-display font-semibold">
        <CalendarDays size={18} />
        {t("delivery.heading")}
      </h2>
      <div className="flex items-center">
        <button
          className="grid h-11 w-11 shrink-0 place-items-center"
          aria-label={t("delivery.previous")}
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <div
          ref={strip}
          className="flex min-w-0 snap-x gap-2 overflow-x-auto py-1"
          data-lenis-prevent
          data-testid="dates"
        >
          {days.map((d) => (
            <button
              key={d.date}
              disabled={!d.available.length}
              aria-pressed={selected?.date === d.date}
              onClick={() =>
                select(
                  d.available.find((s) => s.id === selected?.id) ||
                    d.available[0],
                )
              }
              className={
                card +
                " min-w-[74px] shrink-0 basis-[calc(25%-6px)] snap-start focus-visible:-outline-offset-2"
              }
            >
              {title(d)}
              <strong>{stamp(d)}</strong>
              {selected?.date === d.date && (
                <Check className="absolute right-1 top-1" size={12} />
              )}
            </button>
          ))}
        </div>
        <button
          className="grid h-11 w-11 shrink-0 place-items-center"
          aria-label={t("delivery.next")}
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      </div>
      {expired && <p role="alert">{t("delivery.expired")}</p>}
      <div
        className="grid grid-cols-1 gap-2 @[275px]:grid-cols-2 @[440px]:grid-cols-3"
        data-testid="slots"
      >
        {day.slots.map((s) => (
          <button
            key={s.id}
            className={card}
            aria-pressed={selected?.id === s.id}
            disabled={s.status !== "available"}
            onClick={() => select(s)}
          >
            <strong className="flex items-center gap-1">
              {selected?.id === s.id && <Check size={14} />}
              {t("delivery." + s.id)}
            </strong>
            <span className="flex items-center gap-1 text-[11px]">
              <Clock size={13} />
              {timeRange(s, language)}
            </span>
            <span className="text-[11px]">{t("delivery." + s.status)}</span>
          </button>
        ))}
      </div>
      <p className="text-xs leading-relaxed">{t("delivery.confirm")}</p>
    </section>
  );
}
