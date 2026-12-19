import { useState } from "react";
import WorkspaceLayout from "../../components/WorkspaceLayout";

const fieldClass = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm";
const badgeColors = {
  Pending: "bg-amber-50 text-amber-900",
  Approved: "bg-green-50 text-green-800",
  Live: "bg-green-50 text-green-800",
  Rejected: "bg-rose-50 text-rose-800",
  Blocked: "bg-rose-50 text-rose-800",
};

export default function AdminRecords({ title, description, records, statuses, children, workspace }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const selected = records.find((record) => record.id === selectedId);
  const search = query.trim().toLowerCase();
  const filtered = records.filter((record) =>
    (!status || record.status === status) &&
    `${record.name} ${record.subtitle} ${record.id}`.toLowerCase().includes(search)
  );

  return (
    <WorkspaceLayout workspace={workspace}>
      <header>
        <h1 className="font-serif text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-stone-600">{description}</p>
      </header>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-2">
        <section aria-label={`${title} list`} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            <label className="space-y-1 text-sm font-medium">
              <span className="block">Search</span>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className={fieldClass} />
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span className="block">Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)} className={fieldClass}>
                <option value="">All statuses</option>
                {statuses.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
          </div>
          <ul className="mt-3 max-h-96 divide-y divide-stone-100 overflow-y-auto">
            {filtered.map((record) => (
              <li key={record.id} className="py-1">
                <button
                  type="button"
                  aria-pressed={selectedId === record.id}
                  aria-controls="admin-record-details"
                  onClick={() => setSelectedId(record.id)}
                  className="flex w-full items-start justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-stone-50 aria-pressed:bg-green-50"
                >
                  <span className="min-w-0 break-words">
                    <span className="block font-semibold">{record.name}</span>
                    <span className="block text-xs text-stone-600">{record.subtitle}</span>
                  </span>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${badgeColors[record.status] || "bg-stone-100 text-stone-700"}`}>
                    {record.status}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {filtered.length === 0 && <p className="mt-4 text-sm text-stone-600">No records match your filters.</p>}
        </section>

        <section id="admin-record-details" aria-label={`${title} details`} className="min-w-0 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          {selected ? children(selected) : (
            <p className="text-sm text-stone-600">Select a record to view its details.</p>
          )}
        </section>
      </div>
    </WorkspaceLayout>
  );
}
