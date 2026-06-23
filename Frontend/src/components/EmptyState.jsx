// Reusable empty state — an invitation to act, not just "no data".
export default function EmptyState({ title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-white py-14 text-center">
      <p className="font-medium text-zinc-800">{title}</p>
      {message && <p className="max-w-sm text-sm text-zinc-500">{message}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
