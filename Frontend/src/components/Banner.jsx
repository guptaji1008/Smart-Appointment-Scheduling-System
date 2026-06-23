// Reusable inline feedback banner for success and error states.
const styles = {
  error: 'bg-red-50 text-red-700 border-red-200',
  success: 'bg-green-50 text-green-700 border-green-200',
  info: 'bg-zinc-50 text-zinc-600 border-zinc-200',
};

export default function Banner({ type = 'info', children, onClose }) {
  if (!children) return null;
  return (
    <div
      className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${styles[type]}`}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <span>{children}</span>
      {onClose && (
        <button
          onClick={onClose}
          className="shrink-0 text-current opacity-60 hover:opacity-100"
          aria-label="Dismiss"
        >
          ✕
        </button>
      )}
    </div>
  );
}
