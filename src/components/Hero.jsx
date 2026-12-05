import { useStore } from "../context/StoreContext";
import { PRODUCTS } from "../data/products";
import { HERO_IMAGE } from "../data/productImages";
import ProductImage from "./ProductImage";
import { ArrowRightIcon, CheckIcon } from "./icons";

const POPULAR = ["Shahi Litchi", "Parwal", "Makhana", "Mustard Greens", "Jardalu Mango"];
const STATS = [
  { value: "500+", label: "Happy families in Bangalore" },
  { value: "40+", label: "Farm partners in Bihar" },
  { value: "24 hrs", label: "Farm to doorstep" },
];

export default function Hero() {
  const { goToShop } = useStore();
  const featured = PRODUCTS.find((p) => p.id === "shahi-litchi");

  return (
    <section className="overflow-hidden rounded-2xl border border-stone-200 bg-[#f7f5ef]">
      <div className="grid lg:grid-cols-2">
        {/* Copy */}
        <div className="p-6 sm:p-10 lg:py-14">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-green-800">
            <span className="h-px w-8 bg-green-800" />
            Straight from Bihar &rarr; Bangalore
          </p>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.12] text-stone-900 sm:text-5xl">
            The taste of home,
            <span className="block text-green-900">from Bihar's own farms.</span>
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-stone-600">
            Parwal, raw jackfruit, mustard greens, Muzaffarpur's Shahi Litchi and
            Bhagalpur's Jardalu mango — the produce Bangalore's markets don't
            carry, delivered fresh to your door.
          </p>

          <ul className="mt-5 space-y-2 text-sm text-stone-700">
            {["Picked in the morning, delivered the next day", "No cold storage, no middlemen", "Free delivery on orders over ₹499"].map((point) => (
              <li key={point} className="flex items-center gap-2">
                <CheckIcon className="h-4 w-4 shrink-0 text-green-800" />
                {point}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={() => goToShop("All")}
              className="flex items-center gap-2 rounded-lg bg-green-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-900"
            >
              Shop Fresh Produce
              <ArrowRightIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => goToShop("Saag & Leaves")}
              className="rounded-lg border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-800 transition hover:border-stone-400"
            >
              Shop Leafy Greens
            </button>
          </div>

          <div className="mt-6 text-[13px] text-stone-500">
            <span className="font-medium text-stone-400">Popular right now: </span>
            {POPULAR.map((term, i) => (
              <span key={term}>
                <button onClick={() => goToShop("All", term)} className="font-medium text-green-800 underline-offset-2 hover:underline">
                  {term}
                </button>
                {i < POPULAR.length - 1 && <span className="mx-1.5 text-stone-300">•</span>}
              </span>
            ))}
          </div>

          <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-stone-200 pt-6">
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-serif text-xl font-bold text-stone-900 sm:text-2xl">{s.value}</dd>
                <dd className="mt-0.5 text-[11px] leading-snug text-stone-500">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Photo */}
        <div className="relative min-h-[280px] lg:min-h-full">
          <img
            src={HERO_IMAGE}
            alt="Fresh vegetables and fruits at a market stall"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {featured && (
            <button
              onClick={() => goToShop("All", "Shahi Litchi")}
              className="absolute bottom-4 left-4 flex items-center gap-3 rounded-xl bg-white/95 py-2.5 pl-2.5 pr-4 text-left shadow-lg backdrop-blur transition hover:bg-white"
            >
              <ProductImage product={featured} className="h-11 w-11 shrink-0 rounded-lg object-cover" />
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  In season now
                </span>
                <span className="block text-sm font-semibold leading-tight text-stone-900">
                  {featured.name} <span className="font-normal text-stone-500">· {featured.unit}</span>
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
