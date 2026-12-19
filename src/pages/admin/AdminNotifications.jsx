import WorkspaceLayout from "../../components/WorkspaceLayout";
import { getNotifications } from "../../data/demoNotifications";

export default function AdminNotifications() {
  const notifications = getNotifications();

  return (
    <WorkspaceLayout>
      <h1 className="font-serif text-3xl font-bold">Notifications</h1>
      <p className="mt-2 text-sm text-stone-600">Activity shown as simulated WhatsApp and email notifications. No messages are sent.</p>
      {notifications.length === 0 ? (
        <p className="mt-5 rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-600">No activity yet.</p>
      ) : (
        <ol className="mt-5 divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white px-5 shadow-sm">
          {notifications.map(({ audience, channel, message, date }, index) => (
            <li key={`${date}-${index}`} className="py-4 text-sm">
              <p className="font-semibold">{message}</p>
              <p className="mt-1 text-stone-600">{audience} · {channel} · {new Date(date).toLocaleString("en-IN")}</p>
            </li>
          ))}
        </ol>
      )}
    </WorkspaceLayout>
  );
}
