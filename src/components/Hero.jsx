import { useEffect, useState } from "react";
import { useStore } from "../context/StoreContext";
import { PRODUCTS } from "../data/products";
import { HERO_IMAGE } from "../data/productImages";
import { inr } from "../utils/format";
import ProductImage from "./ProductImage";
import { ArrowRightIcon, CheckIcon, LeafIcon, ShieldIcon } from "./icons";

const POPULAR = ["Shahi Litchi", "Parwal", "Makhana", "Mustard Greens", "Jardalu Mango"];

const TICKS = [
  "Picked in the morning, delivered the next day",
  "No cold storage, no middlemen",
  "Free delivery on orders over ₹499",
];

function CountUp({ to, suffix = "" }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf;
    const duration = 1500;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(to * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);

  return (
    <>
      {value}
      {suffix}
    </>
  );
}

const STATS = [
  { to: 500, suffix: "+", label: "Happy families in Bangalore" },
  { to: 40, suffix: "+", label: "Farm partners in Bihar" },
  { to: 24, suffix: " hrs", label: "Farm to doorstep" },
];

export default function Hero() {
  const { goToShop } = useStore();
  const featured = PRODUCTS.find((p) => p.id === "jardalu-aam");

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-stone-200/80 bg-[#f6f3ec] shadow-[0_24px_60px_rgba(28,40,28,0.08)]">
      {/* Soft ambient blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-green-300/25 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" aria-hidden="true" />

      <div className="relative grid lg:grid-cols-[1.05fr_0.95fr]">
        {/* Copy */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12 xl:p-14">
          <p
            style={{ animationDelay: "0ms" }}
            className="animate-fade-up flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-green-800"
          >
            <LeafIcon className="h-4 w-4" />
            Straight from Bihar
            <ArrowRightIcon className="h-3.5 w-3.5" />
            Bangalore
          </p>

          <h1
            style={{ animationDelay: "70ms" }}
            className="animate-fade-up mt-5 text-balance font-serif text-[42px] font-bold leading-[1.06] tracking-tight text-stone-900 sm:text-[54px] xl:text-[60px]"
          >
            The taste of home,
            <span className="block italic text-green-900">
              from{" "}
              <span className="relative inline-block whitespace-nowrap">
                Bihar&rsquo;s own
                <svg
                  className="absolute -bottom-1.5 left-0 w-full"
                  viewBox="0 0 220 10"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8C70 3 150 3 217 7"
                    stroke="#d97706"
                    strokeWidth="3.5"
                    fill="none"
                    strokeLinecap="round"
                    className="hero-underline"
                  />
                </svg>
              </span>{" "}
              farms.
            </span>
          </h1>

          <p
            style={{ animationDelay: "140ms" }}
            className="animate-fade-up mt-5 max-w-[480px] text-[16px] leading-relaxed text-stone-600"
          >
            Parwal, raw jackfruit, mustard greens, Muzaffarpur&rsquo;s Shahi Litchi and
            Bhagalpur&rsquo;s Jardalu mango — the produce Bangalore&rsquo;s markets don&rsquo;t
            carry, delivered fresh to your door.
          </p>

          <ul
            style={{ animationDelay: "210ms" }}
            className="animate-fade-up mt-6 space-y-2.5"
          >
            {TICKS.map((point) => (
              <li key={point} className="flex items-center gap-2.5 text-sm font-medium text-stone-700">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-800/10">
                  <CheckIcon className="h-3 w-3 text-green-900" />
                </span>
                {point}
              </li>
            ))}
          </ul>

          <div
            style={{ animationDelay: "280ms" }}
            className="animate-fade-up mt-8 flex flex-wrap items-center gap-3"
          >
            <button
              onClick={() => goToShop("All")}
              className="group flex items-center gap-2 rounded-full bg-green-900 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-green-900/25 transition hover:bg-green-950 active:scale-[0.99]"
            >
              Shop Fresh Produce
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
            <button
              onClick={() => goToShop("Saag & Leaves")}
              className="rounded-full border border-stone-900/15 bg-white/70 px-7 py-3.5 text-sm font-semibold text-stone-800 backdrop-blur transition hover:border-green-900 hover:text-green-900 active:scale-[0.99]"
            >
              Shop Leafy Greens
            </button>
          </div>

          <div
            style={{ animationDelay: "350ms" }}
            className="animate-fade-up mt-7 flex flex-wrap items-center gap-2"
          >
            <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
              Popular
            </span>
            {POPULAR.map((term) => (
              <button
                key={term}
                onClick={() => goToShop("All", term)}
                className="rounded-full border border-stone-900/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 shadow-sm transition hover:-translate-y-px hover:border-green-800 hover:text-green-900"
              >
                {term}
              </button>
            ))}
          </div>

          <dl
            style={{ animationDelay: "420ms" }}
            className="animate-fade-up mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-stone-900/10 pt-7"
          >
            {STATS.map((s) => (
              <div key={s.label}>
                <dd className="font-serif text-[26px] font-bold leading-none text-stone-900">
                  <CountUp to={s.to} suffix={s.suffix} />
                </dd>
                <dt className="mt-1.5 text-[11px] font-medium leading-snug text-stone-500">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        {/* Photo */}
        <div className="p-4 pt-0 sm:p-6 sm:pt-0 lg:p-6 lg:pl-0">
          <div className="relative h-[320px] overflow-hidden rounded-[22px] shadow-xl ring-1 ring-stone-900/10 sm:h-[380px] lg:h-full lg:min-h-[540px]">
            <img
              src={HERO_IMAGE}
              alt="Fresh vegetables and fruits at a farmers market stall"
              className="kenburns absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-stone-950/40 to-transparent"
              aria-hidden="true"
            />

            <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-green-900 shadow backdrop-blur">
              <ShieldIcon className="h-3.5 w-3.5" />
              GI-Tagged · Farm Direct
            </span>

            {featured && (
              <button
                onClick={() => goToShop("All", "Jardalu Mango")}
                className="float-slow absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl bg-white/95 p-3 pr-4 text-left shadow-xl backdrop-blur transition hover:bg-white sm:right-auto"
              >
                <ProductImage product={featured} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700">
                    In season now
                  </span>
                  <span className="block truncate text-sm font-bold leading-tight text-stone-900">
                    {featured.name} · {inr(featured.price)}/{featured.unit}
                  </span>
                  <span className="block text-xs text-stone-400">{featured.origin}</span>
                </span>
                <span className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-900 text-white sm:ml-4">
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
