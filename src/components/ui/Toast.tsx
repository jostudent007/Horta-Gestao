interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  const visible = Boolean(message);

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none toast-position z-50 transition-all duration-200 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      <div className="bg-ink text-white text-xs font-medium px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 border border-white/10">
        <span className="w-2 h-2 rounded-full bg-sage-strong shrink-0" />
        <span className="leading-snug">{message ?? ''}</span>
      </div>
    </div>
  );
}
