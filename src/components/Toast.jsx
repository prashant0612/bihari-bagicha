import { useStore } from "../context/StoreContext";
import { CheckIcon } from "./icons";

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 px-3">
      <div className="animate-toast-in flex items-center gap-2.5 rounded-full bg-stone-900 py-2.5 pl-3 pr-5 text-sm font-medium text-white shadow-xl">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-700">
          <CheckIcon className="h-3.5 w-3.5" />
        </span>
        {toast}
      </div>
    </div>
  );
}
