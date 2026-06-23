// Centered loading spinner for full-section loading states.
export default function Loader({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-zinc-500">
      <span className="h-7 w-7 animate-spin rounded-full border-2 border-zinc-300 border-t-accent" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
