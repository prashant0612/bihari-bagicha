import WorkspaceLayout from "../../components/WorkspaceLayout";
import { getAdminOrders } from "../../data/adminDashboard";
import { getProducts, getSellers } from "../../data/demoMarketplace";
import { CartIcon, CashIcon, ClockIcon, PackageIcon } from "../../components/icons";
import { inr } from "../../utils/format";

const statusColors = {
  Confirmed: "bg-blue-50 text-blue-800",
  Packed: "bg-amber-50 text-amber-900",
  Shipped: "bg-violet-50 text-violet-800",
  "Out for delivery": "bg-violet-50 text-violet-800",
  Delivered: "bg-green-50 text-green-800",
};

export default function AdminDashboard() {
  const sellers = getSellers();
  const orders = getAdminOrders();
  const pendingApprovals = [
    { name: "Seller applications", count: sellers.filter(({ status }) => status === "Pending").length, href: "/admin/sellers" },
    { name: "Product submissions", count: getProducts().filter(({ status }) => status === "Pending").length, href: "/admin/products" },
  ];
  const overview = [
    { label: "Total orders", value: orders.length, Icon: CartIcon },
    { label: "Gross sales", value: inr(orders.reduce((sum, order) => sum + order.total, 0)), Icon: CashIcon },
    { label: "Active sellers", value: sellers.filter(({ status }) => status === "Approved").length, Icon: PackageIcon },
    { label: "Pending approvals", value: pendingApprovals.reduce((total, item) => total + item.count, 0), Icon: ClockIcon },
  ];

  return (
    <WorkspaceLayout>
      <header className="rounded-2xl bg-green-900 px-5 py-6 text-white sm:px-7">
        <p className="text-xs font-bold uppercase tracking-widest text-green-100">Marketplace overview</p>
        <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">Admin dashboard</h1>
        <p className="mt-2 text-sm text-green-100">Sample data for orders, sales, and approvals.</p>
      </header>

      <dl aria-label="Marketplace totals" className="mt-5 grid gap-3 min-[360px]:grid-cols-2 xl:grid-cols-4">
        {overview.map(({ label, value, Icon }) => (
          <div key={label} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <span className="mb-3 inline-flex rounded-xl bg-green-50 p-2 text-green-800">
              <Icon />
            </span>
            <dt className="text-sm font-medium text-stone-600">{label}</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="recent-orders-title" className="rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="px-5 py-4">
            <h2 id="recent-orders-title" className="font-serif text-xl font-bold">Recent orders</h2>
            <p className="mt-1 text-sm text-stone-600">The latest orders in the demo.</p>
          </div>
          <div className="overflow-x-auto">
            <table aria-labelledby="recent-orders-title" className="w-full text-left text-sm">
              <thead className="border-y border-stone-100 bg-stone-50 text-stone-600">
                <tr>
                  <th scope="col" className="px-4 py-3">Order</th>
                  <th scope="col" className="px-4 py-3">Customer</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.slice(0, 4).map(({ id, customer, status, total }) => (
                  <tr key={id}>
                    <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold">#{id}</th>
                    <td className="px-4 py-3">{customer.name}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusColors[status]}`}>
                        {status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{inr(total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="approvals-title" className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 id="approvals-title" className="font-serif text-xl font-bold">Awaiting review</h2>
          <p className="mt-1 text-sm text-stone-600">Seller and product submissions waiting for approval.</p>
          <dl className="mt-3 divide-y divide-stone-100">
            {pendingApprovals.map(({ name, count, href }) => (
              <div key={name} className="flex items-center justify-between gap-3 py-3 text-sm last:pb-0">
                <dt className="font-medium"><a href={href} className="hover:underline">{name}</a></dt>
                <dd className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">{count}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </WorkspaceLayout>
  );
}
