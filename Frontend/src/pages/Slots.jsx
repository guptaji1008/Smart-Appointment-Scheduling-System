import { useState, useEffect, useCallback } from 'react';
import { appointmentsApi } from '../api/appointments.api.js';
import SlotCard from '../components/SlotCard.jsx';
import Loader from '../components/Loader.jsx';
import Banner from '../components/Banner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Button from '../components/Button.jsx';

const LIMIT = 9;

export default function Slots() {
  const [slots, setSlots] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ date: '', status: 'available', page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [bookingId, setBookingId] = useState(null); // which slot is mid-booking

  const fetchSlots = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await appointmentsApi.listSlots({
        date: filters.date || undefined,
        status: filters.status || undefined,
        page: filters.page,
        limit: LIMIT,
      });
      setSlots(res.data.items);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  // Optimistic booking: flip the slot to "booked" immediately, then confirm.
  // If the request fails (e.g. someone else grabbed it), roll the change back.
  const handleBook = async (slot) => {
    setError('');
    setSuccess('');
    setBookingId(slot._id);

    const previous = slots;
    setSlots((curr) =>
      curr.map((s) => (s._id === slot._id ? { ...s, status: 'booked' } : s))
    );

    try {
      await appointmentsApi.book(slot._id);
      setSuccess('Appointment booked. See it under “My bookings”.');
    } catch (err) {
      setSlots(previous); // rollback
      setError(err.message);
    } finally {
      setBookingId(null);
    }
  };

  const updateFilter = (patch) => setFilters((f) => ({ ...f, ...patch, page: 1 }));
  const goToPage = (page) => setFilters((f) => ({ ...f, page }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold tracking-tight text-zinc-900">Available slots</h1>
        <p className="text-sm text-zinc-500">Book one slot per day. Times are shown in your local timezone.</p>
      </div>

      <Banner type="error" onClose={() => setError('')}>{error}</Banner>
      <Banner type="success" onClose={() => setSuccess('')}>{success}</Banner>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-zinc-200 bg-white p-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="date" className="text-sm font-medium text-zinc-700">Date</label>
          <input
            id="date"
            type="date"
            value={filters.date}
            onChange={(e) => updateFilter({ date: e.target.value })}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="status" className="text-sm font-medium text-zinc-700">Status</label>
          <select
            id="status"
            value={filters.status}
            onChange={(e) => updateFilter({ status: e.target.value })}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          >
            <option value="">All</option>
            <option value="available">Available</option>
            <option value="booked">Booked</option>
          </select>
        </div>
        {(filters.date || filters.status !== '') && (
          <Button variant="ghost" onClick={() => setFilters({ date: '', status: '', page: 1 })}>
            Clear filters
          </Button>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <Loader label="Loading slots…" />
      ) : slots.length === 0 ? (
        <EmptyState
          title="No slots match your filters"
          message="Try a different date or clear the filters to see everything."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {slots.map((slot) => (
              <SlotCard
                key={slot._id}
                slot={slot}
                onBook={handleBook}
                booking={bookingId === slot._id}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="secondary"
                disabled={pagination.page <= 1}
                onClick={() => goToPage(pagination.page - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-zinc-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => goToPage(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
