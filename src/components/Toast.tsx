import { useEffect, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

let toastCallback: ((message: string, type: ToastType) => void) | null = null;

export function toast(message: string, type: ToastType = "info") {
  if (toastCallback) toastCallback(message, type);
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    toastCallback = (message: string, type: ToastType) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => remove(id), 4000);
    };
    return () => {
      toastCallback = null;
    };
  }, [remove]);

  return (
    <div className="fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-soft-lg animate-slide-up bg-white ${
            t.type === "success" ? "border-l-4 border-green-500" :
            t.type === "error" ? "border-l-4 border-red-500" :
            "border-l-4 border-purple"
          }`}
        >
          {t.type === "success" && <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />}
          {t.type === "error" && <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />}
          {t.type === "info" && <Info className="w-5 h-5 text-purple flex-shrink-0" />}
          <p className="text-sm text-charcoal flex-1 font-body">{t.message}</p>
          <button onClick={() => remove(t.id)} className="text-charcoal-muted hover:text-charcoal">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
