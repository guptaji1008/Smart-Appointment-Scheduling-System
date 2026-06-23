import Button from './Button.jsx';

// Formats a UTC datetime into the viewer's local time. The backend stores and
// compares everything in UTC; display is localized here.
function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}
function formatTime(value) {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function SlotCard({ slot, onBook, booking }) {
  const isBooked = slot.status === 'booked';

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-zinc-900">{formatDate(slot.startTime)}</p>
          <p className="text-sm text-zinc-500">
            {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            isBooked ? 'bg-zinc-100 text-zinc-500' : 'bg-green-50 text-green-700'
          }`}
        >
          {isBooked ? 'Booked' : 'Available'}
        </span>
      </div>
      <Button
        variant={isBooked ? 'secondary' : 'primary'}
        disabled={isBooked}
        loading={booking}
        onClick={() => onBook(slot)}
      >
        {isBooked ? 'Unavailable' : 'Book slot'}
      </Button>
    </div>
  );
}
