import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'warning' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const toneClasses =
    toast.tone === 'warning'
      ? 'bg-warning-container text-on-warning-container border-warning/35'
      : toast.tone === 'info'
        ? 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
        : 'bg-light-primary text-light-on-primary border-light-primary';

  const Icon =
    toast.tone === 'warning'
      ? AlertTriangle
      : toast.tone === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg border shadow-lg transition-all duration-200 max-w-sm ${toneClasses}`}
    >
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="text-sm font-medium leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 p-1 rounded hover:bg-black/10 transition-colors shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
