"use client";

import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

export type ToastKind = "success" | "error" | "info";

export interface Toast {
  id: string;
  kind: ToastKind;
  title: string;
  message?: string;
}

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
};

const ACCENTS: Record<ToastKind, string> = {
  success: "var(--teal)",
  error: "var(--danger)",
  info: "var(--accent)",
};

export function Toaster({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed right-4 top-20 z-[70] flex w-[min(23rem,calc(100vw-2rem))] flex-col gap-2.5 sm:right-6 sm:top-24"
    >
      {toasts.map((toast) => {
        const Icon = ICONS[toast.kind];
        return (
          <div
            key={toast.id}
            role="status"
            className="toast-in glass pointer-events-auto flex items-start gap-3 rounded-2xl px-4 py-3.5"
          >
            <span
              className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full"
              style={{ background: `color-mix(in srgb, ${ACCENTS[toast.kind]} 16%, transparent)`, color: ACCENTS[toast.kind] }}
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.message ? <p className="mt-0.5 text-[0.8rem] leading-relaxed text-muted">{toast.message}</p> : null}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(toast.id)}
              className="focus-ring -mr-1 -mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-faint transition hover:bg-surface hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
