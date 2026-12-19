import { useStore } from "../context/StoreContext";
import { CATEGORIES } from "../data/products";
import { LeafIcon, MailIcon, PhoneIcon, PinIcon } from "./icons";

export default function Footer() {
  const { setView, goToShop, freeDeliveryMessage } = useStore();

  return (
    <footer className="mt-16 bg-stone-950 text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-800 text-white">
              <LeafIcon className="h-5 w-5" />
            </span>
            <span className="font-serif text-lg font-bold text-white">
              Bihari <span className="text-green-400">Bagicha</span>
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-400">
            Fresh vegetables and fruits from the farms and orchards of Bihar,
            delivered to Biharis in Bangalore — directly, with no middlemen.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-stone-500">
            Every order directly supports farming families in Bihar.
          </p>
        </div>

        <nav aria-label="Shop">
          <h3 className="text-sm font-semibold text-white">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES.filter((c) => c !== "All").map((cat) => (
              <li key={cat}>
                <button onClick={() => goToShop(cat)} className="text-stone-400 transition hover:text-white">
                  {cat}
                </button>
              </li>
            ))}
            <li>
              <button onClick={() => goToShop("All")} className="text-stone-400 transition hover:text-white">
                All Products
              </button>
            </li>
          </ul>
        </nav>

        <nav aria-label="Customer service">
          <h3 className="text-sm font-semibold text-white">Customer Service</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <button onClick={() => setView("orders")} className="text-stone-400 transition hover:text-white">
                My Orders
              </button>
            </li>
            <li className="text-stone-400">{freeDeliveryMessage}</li>
            <li><a href="/seller" className="text-stone-400 transition hover:text-white">Seller workspace (demo)</a></li>
            <li className="text-stone-400">Delivery slots: 8–11 AM &amp; 5–8 PM</li>
            <li className="text-stone-400">Cash on Delivery available</li>
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-semibold text-white">Get in Touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-stone-400">
            <li className="flex items-start gap-2.5">
              <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
              <span>
                Collection Centre: Patna, Bihar
                <br />
                Delivery: All across Bangalore
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <PhoneIcon className="h-4 w-4 shrink-0 text-green-500" />
              98765 43210 (dummy)
            </li>
            <li className="flex items-center gap-2.5">
              <MailIcon className="h-4 w-4 shrink-0 text-green-500" />
              hello@biharibagicha.in (dummy)
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-stone-500 sm:flex-row sm:px-6">
          <p>© 2026 Bihari Bagicha. All rights reserved.</p>
          <p>Frontend demo with dummy data · Secure checkout coming soon</p>
        </div>
      </div>
    </footer>
  );
}
