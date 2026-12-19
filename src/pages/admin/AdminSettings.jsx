import { useState } from "react";
import { DELIVERY_SETTINGS_KEY, getDeliverySettings } from "../../data/demoMarketplace";
import { save } from "../../utils/browserStorage";
import WorkspaceLayout from "../../components/WorkspaceLayout";

export default function AdminSettings() {
  const [settings, setSettings] = useState(getDeliverySettings);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function edit(event) {
    const { name, value } = event.target;
    setSettings((previous) => ({ ...previous, [name]: value }));
    setError("");
    setMessage("");
  }

  function submit(event) {
    event.preventDefault();
    const fee = Number(settings.fee);
    const freeThreshold = Number(settings.freeThreshold);
    if (settings.fee === "" || settings.freeThreshold === "" ||
        !Number.isSafeInteger(fee) || fee < 0 ||
        !Number.isSafeInteger(freeThreshold) || freeThreshold < 0) {
      setError("Enter a non-negative whole rupee amount in both fields.");
      return;
    }
    if (!save(DELIVERY_SETTINGS_KEY, { fee, freeThreshold })) {
      setError("Couldn't save delivery settings in this browser.");
      return;
    }
    setError("");
    setMessage("Delivery settings saved.");
  }

  return (
    <WorkspaceLayout>
      <h1 className="font-serif text-3xl font-bold">Settings</h1>
      <p className="mt-2 text-sm text-stone-600">Manage the delivery rules used by the demo checkout.</p>
      <form onSubmit={submit} className="mt-5 max-w-xl space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="font-serif text-xl font-bold">Delivery charges</h2>
        <label className="block text-sm font-medium">
          Delivery fee (₹)
          <input required type="number" min="0" step="1" name="fee" value={settings.fee} onChange={edit} className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2" />
        </label>
        <label className="block text-sm font-medium">
          Free-delivery threshold (₹)
          <input required type="number" min="0" step="1" name="freeThreshold" value={settings.freeThreshold} onChange={edit} className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2" />
        </label>
        <p className="text-sm text-stone-600">Orders at or above the threshold get free delivery. Set either amount to zero to offer free delivery on all orders.</p>
        <button type="submit" className="rounded-lg bg-green-900 px-4 py-2 text-sm font-semibold text-white">Save settings</button>
        {message && <p role="status" className="text-sm text-green-800">{message}</p>}
        {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
      </form>
    </WorkspaceLayout>
  );
}
