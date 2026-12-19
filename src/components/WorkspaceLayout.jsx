import { useState } from "react";
import { ArrowRightIcon, LeafIcon } from "./icons";

const adminSections = [
  { name: "Dashboard", href: "/admin" },
  { name: "Sellers", href: "/admin/sellers" },
  { name: "Products", href: "/admin/products" },
  { name: "Orders", href: "/admin/orders" },
  { name: "Settings", href: "/admin/settings" },
  { name: "Settlements", href: "/admin/settlements" },
  { name: "Returns", href: "/admin/returns" },
  { name: "Notifications", href: "/admin/notifications" },
  { name: "Moderator view", href: "/moderator" },
];

const workspaces = {
  Admin: adminSections,
  Seller: [
    { name: "Dashboard", href: "/seller" },
    { name: "Earnings", href: "/seller/earnings" },
  ],
  Moderator: [
    { name: "Dashboard", href: "/moderator" },
    { name: "Sellers", href: "/moderator/sellers" },
    { name: "Products", href: "/moderator/products" },
  ],
};

export default function WorkspaceLayout({ children, workspace = "Admin" }) {
  const sections = workspaces[workspace];
  const [menuOpen, setMenuOpen] = useState(false);
  const path = window.location.pathname.replace(/\/$/, "");

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="border-b border-green-800 bg-green-950 text-green-50 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-5 py-5 lg:py-7">
          <a href={sections[0].href} className="flex min-w-0 items-center gap-3">
            <span className="rounded-xl bg-green-800 p-2.5">
              <LeafIcon />
            </span>
            <span>
              <span className="block font-serif text-lg font-bold leading-tight">Bihari Bagicha</span>
              <span className="block text-xs text-green-200">{workspace} workspace · Demo</span>
            </span>
          </a>
          <button
            type="button"
            className="rounded-lg border border-green-700 px-3 py-2 text-sm font-medium hover:bg-green-900 lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="workspace-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
          </button>
        </div>

        <nav
          id="workspace-navigation"
          aria-label={`${workspace} navigation`}
          className={`${menuOpen ? "block" : "hidden"} px-4 pb-5 lg:flex lg:flex-1 lg:flex-col`}
        >
          <ul className="space-y-1 text-sm">
            {sections.map(({ name, href }) => (
              <li key={href}>
                <a
                  href={href}
                  aria-current={path === href ? "page" : undefined}
                  className="block rounded-lg px-3 py-2.5 hover:bg-green-900 aria-[current=page]:bg-green-800 aria-[current=page]:font-semibold"
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
          <a href="/" className="mt-4 flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-green-900 lg:mt-auto">
            View storefront
            <ArrowRightIcon />
          </a>
        </nav>
      </aside>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        {children}
      </main>
    </div>
  );
}
