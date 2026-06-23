import { useState, useEffect, useCallback } from 'react';
import { appointmentsApi } from '../api/appointments.api.js';
import Loader from '../components/Loader.jsx';
import Banner from '../components/Banner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Button from '../components/Button.jsx';
import { Link } from 'react-router-dom';

function formatRange(slot) {
  if (!slot) return '';
  const d = new Date(slot.startTime);
  const date = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const start = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const end = new Date(slot.endTime).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${date}, ${start} – ${end}`;
}

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await appointmentsApi.myAppointments({ limit: 50 });
      setAppointments(res.data.appointments);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleCancel = async (appointment) => {
    setError('');
    setSuccess('');
    setCancellingId(appointment._id);
    try {
      await appointmentsApi.cancel(appointment._id);
      setSuccess('Appointment cancelled.');
      setAppointments((curr) =>
        curr.map((a) => (a._id === appointment._id ? { ...a, status: 'cancelled' } : a))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold tracking-tight text-zinc-900">My bookings</h1>
        <p className="text-sm text-zinc-500">Your booked and past appointments.</p>
      </div>

      <Banner type="error" onClose={() => setError('')}>{error}</Banner>
      <Banner type="success" onClose={() => setSuccess('')}>{success}</Banner>

      {loading ? (
        <Loader label="Loading your bookings…" />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="You have no bookings yet"
          message="Browse available slots and book your first appointment."
          action={
            <Link to="/">
              <Button>Browse slots</Button>
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {appointments.map((appt) => {
            const cancelled = appt.status === 'cancelled';
            return (
              <li
                key={appt._id}
                className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      cancelled ? 'bg-zinc-100 text-zinc-500' : 'bg-green-50 text-green-700'
                    }`}
                  >
                    {cancelled ? 'Cancelled' : 'Booked'}
                  </span>
                  <span className={`text-sm ${cancelled ? 'text-zinc-400 line-through' : 'text-zinc-900'}`}>
                    {formatRange(appt.slot)}
                  </span>
                </div>
                {!cancelled && (
                  <Button
                    variant="danger"
                    loading={cancellingId === appt._id}
                    onClick={() => handleCancel(appt)}
                  >
                    Cancel
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
