import { useMemo, useState } from "react";
import Hero from "../components/Hero";
import CategoryBar from "../components/CategoryBar";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import { useStore } from "../context/StoreContext";
import { discountPct } from "../utils/format";
import {
  ArrowRightIcon, CheckIcon, ClockIcon, LeafIcon, MailIcon, ShieldIcon, StarIcon, TruckIcon,
} from "../components/icons";

const PERKS = [
  { Icon: LeafIcon, title: "Direct from farms", text: "Collected straight from farmers in Bihar — no wholesale markets, no middlemen." },
  { Icon: ShieldIcon, title: "No cold storage", text: "Picked in the morning and delivered the next day. Freshness you can taste." },
  { Icon: TruckIcon, title: "24-hour delivery", text: "Order today, cook tomorrow.", showDeliveryOffer: true },
  { Icon: ClockIcon, title: "Convenient slots", text: "Choose morning (8–11 AM) or evening (5–8 PM) delivery, every day." },
];

const MARQUEE_ITEMS = [
  "Muzaffarpur Shahi Litchi",
  "Bhagalpur Jardalu Mango",
  "Mithila Makhana",
  "Fresh Sarson Saag",
  "Bihar-Grown Parwal",
  "Raw Kathal — Cut & Cleaned",
  "Katarni Mango",
  "Fasting-Friendly Singhara",
];

const TESTIMONIALS = [
  {
    name: "Priya Singh",
    area: "HSR Layout",
    initials: "PS",
    product: "Weekly parwal customer",
    quote:
      "I had almost forgotten the taste of real parwal after five years in Bangalore. The stuffed parwal I made from Bihari Bagicha tasted exactly like my mother's.",
  },
  {
    name: "Amit Kumar",
    area: "Whitefield",
    initials: "AK",
    product: "Ordered Shahi Litchi",
    quote:
      "The Shahi Litchi arrived still fragrant, just like the ones from Muzaffarpur's markets. My kids finished the whole box in one evening.",
  },
  {
    name: "Sunita Devi",
    area: "Koramangala",
    initials: "SD",
    product: "Weekly greens & makhana",
    quote:
      "Fresh mustard greens and Mithila makhana at my door every week now. It feels like a small piece of home has moved into our kitchen.",
  },
];

function applySearch(list, q) {
  const query = q.trim().toLowerCase();
  if (!query) return list;
  return list.filter((p) =>
    [p.name, p.hindiName, p.desc, p.origin, p.category].join(" ").toLowerCase().includes(query)
  );
}

function applySort(list, sortBy) {
  const sorted = [...list];
  switch (sortBy) {
    case "price-low":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-high":
      return sorted.sort((a, b) => b.price - a.price);
    case "rating":
      return sorted.sort((a, b) => b.rating - a.rating);
    case "discount":
      return sorted.sort((a, b) => discountPct(b.price, b.mrp) - discountPct(a.price, a.mrp));
    default:
      return sorted.sort((a, b) => b.reviews - a.reviews);
  }
}

function SectionHeading({ eyebrow, title, actionLabel, onAction }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-green-800">
          <span className="h-px w-8 bg-green-800" />
          {eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">{title}</h2>
      </div>
      {actionLabel && (
        <button
          onClick={onAction}
          className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-green-800 underline-offset-4 hover:underline"
        >
          {actionLabel}
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function MarqueeStrip() {
  return (
    <div className="marquee mt-4 overflow-hidden rounded-xl bg-green-950 py-3.5" aria-hidden="true">
      <div className="marquee-track">
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
          <span
            key={i}
            className="flex shrink-0 items-center gap-2.5 px-6 text-[13px] font-semibold uppercase tracking-[0.14em] text-green-100"
          >
            <LeafIcon className="h-4 w-4 shrink-0 text-amber-400" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { products, freeDeliveryMessage, category, searchQuery, sortBy, wishlistOnly, wishlist, setSearchQuery, setCategory, setWishlistOnly, goToShop } = useStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const filtered = useMemo(() => {
    let list = products;
    if (wishlistOnly) {
      list = list.filter((p) => wishlist.includes(p.id));
    } else if (category !== "All") {
      list = list.filter((p) => p.category === category);
    }
    list = applySearch(list, searchQuery);
    return applySort(list, sortBy);
  }, [products, category, searchQuery, sortBy, wishlistOnly, wishlist]);

  const specials = useMemo(() => products.filter((p) => p.special), [products]);

  const clearAll = () => {
    setSearchQuery("");
    setCategory("All");
    setWishlistOnly(false);
  };

  const subscribe = (e) => {
    e.preventDefault();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) setSubscribed(true);
  };

  return (
    <main className="mx-auto max-w-7xl px-3 sm:px-6">
      <div className="pt-4 sm:pt-6">
        <Hero />
        <MarqueeStrip />
      </div>

      {/* Trust bar */}
      <Reveal className="mt-6">
        <section className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map(({ Icon, title, text, showDeliveryOffer }) => (
            <div key={title} className="flex gap-3.5 bg-white p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-800 ring-1 ring-green-100">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <h3 className="text-sm font-semibold text-stone-900">{title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-stone-500">
                  {text}{showDeliveryOffer && ` ${freeDeliveryMessage}.`}
                </p>
              </span>
            </div>
          ))}
        </section>
      </Reveal>

      {/* Bihar specials */}
      <Reveal className="mt-12">
        <section>
          <SectionHeading
            eyebrow="Seasonal & GI-tagged"
            title="Bihar Specials"
            actionLabel="View all products"
            onAction={() => goToShop("All")}
          />
          <div className="mt-5 flex gap-4 overflow-x-auto pb-2 no-scrollbar">
            {specials.map((p, i) => (
              <div key={p.id} className="w-56 shrink-0 sm:w-64">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Story band */}
      <Reveal className="mt-10">
        <section className="rounded-2xl bg-green-950 px-6 py-10 text-white sm:px-10">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-400">
              <span className="h-px w-8 bg-amber-400" />
              Why Bihari Bagicha
            </p>
            <h2 className="mt-3 font-serif text-2xl font-bold leading-snug sm:text-3xl">
              Missing home while living in Bangalore?
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-green-100/85">
              Parwal curry, jackfruit pickle, mustard greens — the produce that has
              disappeared from Bangalore's markets is exactly what we bring to
              Biharis in the city, every week, straight from the farms of Bihar.
            </p>
            <button
              onClick={() => goToShop("All")}
              className="mt-5 flex items-center gap-2 text-sm font-semibold text-amber-400 underline-offset-4 hover:underline"
            >
              Browse this week's harvest
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </section>
      </Reveal>

      {/* Shop */}
      <section id="shop" className="mt-12 scroll-mt-36">
        <SectionHeading eyebrow="Fresh today" title={wishlistOnly ? "Your Wishlist" : "Shop All Products"} />
        <div className="mt-5">
          <CategoryBar resultCount={filtered.length} />
        </div>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-stone-400">
              <LeafIcon className="h-7 w-7" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-stone-900">Nothing found</h3>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-stone-500">
              {wishlistOnly
                ? "Your wishlist is empty. Tap the heart icon on any product to save it here."
                : "No products matched your search. Try another name, like “parwal” or “mango”."}
            </p>
            <button
              onClick={clearAll}
              className="mt-5 rounded-lg bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
            >
              View all products
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="mt-14 border-t border-stone-200 pt-10">
        <Reveal>
          <SectionHeading eyebrow="Simple process" title="How it works" />
        </Reveal>
        <div className="mt-6 grid gap-8 sm:grid-cols-3">
          {[
            { n: "01", title: "Pick your items", text: "Search or browse by category — parwal, greens, litchi, whatever you are craving this week." },
            { n: "02", title: "Add to cart", text: `Choose your quantity and check out in over a minute. ${freeDeliveryMessage}.` },
            { n: "03", title: "Delivered home", text: "Fresh produce from Bihar reaches your Bangalore home by tomorrow, in your chosen slot." },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 120}>
              <div className="border-t-2 border-stone-900 pt-4">
                <p className="font-serif text-3xl font-bold text-stone-300">{s.n}</p>
                <h3 className="mt-2 text-base font-semibold text-stone-900">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-500">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mt-16">
        <Reveal>
          <SectionHeading eyebrow="Customer stories" title="Loved by Biharis in Bangalore" />
        </Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 120}>
              <figure className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                <div className="flex gap-0.5 text-amber-500" aria-label="5 star rating">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <StarIcon key={s} className="h-4 w-4" />
                  ))}
                </div>
                <blockquote className="mt-3.5 flex-1 text-[15px] leading-relaxed text-stone-700">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-stone-100 pt-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-800 font-serif text-sm font-bold text-white">
                    {t.initials}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-stone-900">{t.name}</span>
                    <span className="block text-xs text-stone-400">{t.area} · {t.product}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Harvest updates */}
      <Reveal className="mt-14">
        <section className="grid items-center gap-6 rounded-2xl bg-green-900 px-6 py-10 text-white sm:px-10 lg:grid-cols-2">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-400">
              <span className="h-px w-8 bg-amber-400" />
              Stay in the loop
            </p>
            <h2 className="mt-3 font-serif text-2xl font-bold leading-snug sm:text-3xl">
              Harvest updates, before anyone else
            </h2>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-green-100/85">
              Litchi season lasts a few weeks. Jardalu mangoes even less. Join the
              list and be first to know when seasonal arrivals land in Bangalore.
            </p>
          </div>

          {subscribed ? (
            <p className="flex items-center gap-3 rounded-xl bg-white/10 px-5 py-4 text-sm font-medium ring-1 ring-white/15">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-green-950">
                <CheckIcon className="h-5 w-5" />
              </span>
              You are on the list — harvest updates will arrive at {email.trim()}.
            </p>
          ) : (
            <form onSubmit={subscribe}>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <label className="relative flex-1">
                  <span className="sr-only">Email address</span>
                  <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-green-200/70" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-white/20 bg-white/10 py-3 pl-10 pr-3.5 text-sm text-white outline-none placeholder:text-green-100/50 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25"
                  />
                </label>
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-amber-500 px-6 py-3 text-sm font-bold text-green-950 transition hover:bg-amber-400 active:scale-[0.99]"
                >
                  Notify Me
                </button>
              </div>
              <p className="mt-2.5 text-xs text-green-100/60">
                One email a week, only fresh arrivals. No spam, ever.
              </p>
            </form>
          )}
        </section>
      </Reveal>
    </main>
  );
}
