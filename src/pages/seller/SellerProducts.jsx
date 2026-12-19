import { useEffect, useState } from "react";
import { addProductSubmission, getProducts, setAvailableStock } from "../../data/demoMarketplace";
import { recordNotification } from "../../data/demoNotifications";
import { CATEGORIES } from "../../data/products";
import { inr } from "../../utils/format";

const fieldClass = "mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2";

export default function SellerProducts({ sellerId }) {
  const [products, setProducts] = useState(getProducts);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const listings = products.filter((product) => product.sellerId === sellerId);

  useEffect(() => {
    const refresh = () => setProducts(getProducts());
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name")).trim();
    const unit = String(fields.get("unit")).trim();
    const desc = String(fields.get("description")).trim();
    const category = fields.get("category");
    const price = Number(fields.get("price"));
    const mrp = Number(fields.get("mrp"));
    const stock = Number(fields.get("stock"));
    if (!name || !unit || !desc || !CATEGORIES.slice(1).includes(category) || !Number.isSafeInteger(price) ||
        price < 1 || !Number.isSafeInteger(mrp) || mrp < price || !Number.isSafeInteger(stock) || stock < 0) {
      setError("Enter valid listing details, with MRP at least as high as the price.");
      setMessage("");
      return;
    }
    const product = addProductSubmission(sellerId, { name, unit, desc, category, price, mrp, stock });
    if (!product) {
      setError("Couldn’t submit the listing. Check your shop’s approval status and browser storage.");
      setMessage("");
      return;
    }
    recordNotification("Admin", "Email", `New product submitted: ${product.name}`);
    setMessage(`${product.name} submitted for review.`);
    setError("");
    setProducts(getProducts());
    event.currentTarget.reset();
  }

  function changeStock(event, product) {
    event.preventDefault();
    const quantity = Number(new FormData(event.currentTarget).get("availableStock"));
    const saved = setAvailableStock(sellerId, product.id, quantity);
    setProducts(getProducts());
    setMessage(saved ? `Stock updated for ${product.name}.` : "");
    setError(saved ? "" : "Couldn’t update stock for this listing.");
  }

  return (
    <section aria-labelledby="seller-products" className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <h2 id="seller-products" className="font-serif text-xl font-bold">My products</h2>
      <div className="mt-4 grid items-start gap-5 xl:grid-cols-2">
        <div>
          {listings.length === 0 && <p className="text-sm text-stone-600">No listings yet.</p>}
          <ul className="divide-y divide-stone-100">
            {listings.map((product) => (
              <li key={product.id} className="py-3 text-sm first:pt-0">
                <h3 className="font-semibold">{product.name}</h3>
                <p className="mt-1 text-stone-600">{inr(product.price)} / {product.unit} · {product.status}</p>
                {product.reason && <p className="mt-1 text-rose-800">{product.reason}</p>}
                <form onSubmit={(event) => changeStock(event, product)} className="mt-2 flex flex-wrap items-end gap-2">
                  <label className="text-sm">
                    Available stock <span className="sr-only">for {product.name}</span>
                    <input key={product.availableStock} name="availableStock" required type="number" min="0" step="1" defaultValue={product.availableStock} className="mt-1 block w-28 rounded-lg border border-stone-300 px-2 py-1.5" />
                  </label>
                  <button type="submit" className="rounded-lg border border-green-800 px-3 py-1.5 font-semibold text-green-900">Save stock</button>
                </form>
              </li>
            ))}
          </ul>
        </div>
        <form onSubmit={submit} className="space-y-3 rounded-xl bg-stone-50 p-4 text-sm">
          <h3 className="font-semibold">Submit a listing</h3>
          <label className="block">Product name<input name="name" required maxLength={80} className={fieldClass} /></label>
          <label className="block">Category
            <select name="category" required className={fieldClass}>
              {CATEGORIES.slice(1).map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="block">Unit (e.g. 500 g)<input name="unit" required maxLength={30} className={fieldClass} /></label>
          <div className="grid grid-cols-2 gap-2">
            <label>Price (₹)<input name="price" required min="1" step="1" type="number" className={fieldClass} /></label>
            <label>MRP (₹)<input name="mrp" required min="1" step="1" type="number" className={fieldClass} /></label>
          </div>
          <label className="block">Starting stock<input name="stock" required min="0" step="1" type="number" className={fieldClass} /></label>
          <label className="block">Description<textarea name="description" required maxLength={500} rows={3} className={fieldClass} /></label>
          <button type="submit" className="rounded-lg bg-green-900 px-4 py-2 font-semibold text-white">Submit listing</button>
        </form>
      </div>
      {message && <p role="status" className="mt-3 text-sm text-green-800">{message}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-rose-800">{error}</p>}
    </section>
  );
}
