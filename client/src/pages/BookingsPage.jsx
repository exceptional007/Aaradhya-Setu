import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBookings, seedBookings } from '../api';
import { formatCurrency, formatDate, WORKFLOW_STAGES } from '../constants/workflow';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import NewBookingModal from '../components/NewBookingModal';

function BookingsSkeleton() {
  return (
    <div className="p-5 space-y-3" aria-label="Loading bookings">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-16 rounded-2xl skeleton-shimmer" />
      ))}
    </div>
  );
}

export default function BookingsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('-createdAt');

  const [modalOpen, setModalOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getBookings({ search, status, sort });
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, sort]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBookings();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchBookings]);

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await seedBookings();
      showToast(res.message || 'Demo bookings seeded', 'success');
      await fetchBookings();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Pill Search & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex-1 flex items-center gap-2.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1.5 pr-4">
          <span className="w-9 h-9 shrink-0 rounded-full bg-[var(--accent-gold)] text-[var(--text-primary)] flex items-center justify-center">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
            </svg>
          </span>
          <input
            type="search"
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            placeholder="Search by Booking ID, devotee, puja, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search bookings"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
          <select
            className="min-h-[44px] rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-amber)]"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            {WORKFLOW_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>

          <select
            className="min-h-[44px] rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-amber)]"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort bookings"
          >
            <option value="-createdAt">Newest First</option>
            <option value="date_asc">Puja Date (Earliest)</option>
            <option value="date_desc">Puja Date (Latest)</option>
            <option value="amount_asc">Amount (Low to High)</option>
            <option value="amount_desc">Amount (High to Low)</option>
          </select>
        </div>
      </div>

      {/* Title + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] m-0">
            Puja Bookings
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 mb-0">
            Track bookings through the 4-stage workflow and send WhatsApp updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="min-h-[44px] px-5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-semibold hover:bg-[var(--bg-surface-hover)] transition-colors disabled:opacity-55"
          >
            {seeding ? 'Seeding...' : 'Seed Demo Data'}
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="min-h-[44px] px-6 btn-ink text-sm"
          >
            + New Booking
          </button>
        </div>
      </div>

      {/* Bookings List / Table */}
      <div className="surface-panel overflow-hidden">
        {loading ? (
          <BookingsSkeleton />
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <div className="max-w-md mx-auto rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
            <button
              type="button"
              onClick={fetchBookings}
              className="min-h-[44px] px-5 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-semibold"
            >
              Retry
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[var(--accent-lotus)] text-[var(--text-primary)] flex items-center justify-center font-bold text-lg">
              ✦
            </div>
            <h2 className="font-serif-display text-lg font-bold text-[var(--text-primary)] m-0">
              No bookings found
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1 mb-4">
              Create a new booking or seed demo data to get started.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="min-h-[44px] px-6 btn-ink text-sm"
            >
              + New Booking
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards (< 768px) */}
            <div className="md:hidden p-3 space-y-2.5">
              {bookings.map((booking) => (
                <button
                  key={booking._id}
                  type="button"
                  onClick={() => navigate(`/bookings/${booking.bookingId}`)}
                  className="w-full text-left p-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--accent-lotus)]/45 transition-colors space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-xs font-bold text-[var(--text-primary)]">
                      {booking.bookingId}
                    </span>
                    <StatusBadge status={booking.status} />
                  </div>
                  <div>
                    <div className="font-bold text-base text-[var(--text-primary)]">
                      {booking.pujaName}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">
                      {booking.devoteeName} · {booking.phone}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-muted)]">
                    <span>{formatDate(booking.pujaDate)}</span>
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {formatCurrency(booking.amount)}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Desktop / Tablet Table (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[var(--bg-surface)]/80 border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-3.5 px-5 font-bold">Booking ID</th>
                    <th className="py-3.5 px-5 font-bold">Devotee</th>
                    <th className="py-3.5 px-5 font-bold">Puja</th>
                    <th className="py-3.5 px-5 font-bold">Puja Date</th>
                    <th className="py-3.5 px-5 font-bold">Amount</th>
                    <th className="py-3.5 px-5 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {bookings.map((booking) => (
                    <tr
                      key={booking._id}
                      onClick={() => navigate(`/bookings/${booking.bookingId}`)}
                      className="cursor-pointer hover:bg-[var(--accent-lotus)]/30 transition-colors"
                    >
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span className="px-3 py-1 rounded-full bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)]">
                          {booking.bookingId}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <div className="font-bold text-[var(--text-primary)]">
                          {booking.devoteeName}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {booking.phone}
                        </div>
                      </td>
                      <td className="py-4 px-5 font-medium text-[var(--text-primary)]">
                        {booking.pujaName}
                      </td>
                      <td className="py-4 px-5 text-[var(--text-muted)] whitespace-nowrap">
                        {formatDate(booking.pujaDate)}
                      </td>
                      <td className="py-4 px-5 font-bold text-[var(--text-primary)] whitespace-nowrap">
                        {formatCurrency(booking.amount)}
                      </td>
                      <td className="py-4 px-5">
                        <StatusBadge status={booking.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <NewBookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => fetchBookings()}
      />
    </div>
  );
}
