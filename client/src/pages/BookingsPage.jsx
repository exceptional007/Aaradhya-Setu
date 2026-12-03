import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBookings, seedBookings } from '../api';
import { formatCurrency, formatDate, WORKFLOW_STAGES } from '../constants/workflow';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import NewBookingModal from '../components/NewBookingModal';
import { LotusEmblem, MandalaWatermark, RangoliDivider } from '../components/SacredMotifs';

function BookingsSkeleton() {
  return (
    <div className="p-4 sm:p-6 space-y-3" aria-label="Loading bookings">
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
    <div className="space-y-5 animate-fade-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-5 h-0.5 bg-[var(--color-saffron)]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-saffron)]">
              Sacred Seva Registry
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-maroon)] tracking-tight m-0">
            Puja Bookings
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)] mt-1 mb-0">
            Guide each sankalpam from confirmation to sacred video delivery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="min-h-[44px] px-5 rounded-full border-2 border-[var(--color-maroon)] bg-white text-[var(--color-maroon)] text-sm font-bold hover:bg-[var(--color-maroon)]/5 transition-colors disabled:opacity-55"
          >
            {seeding ? 'Seeding...' : 'Seed Demo Data'}
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="min-h-[44px] px-6 btn-saffron text-sm"
          >
            + New Booking
          </button>
        </div>
      </div>

      {/* Filters Card */}
      <div className="jharokha-card p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6">
            <input
              type="search"
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-sand)] bg-white px-3.5 py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/70 focus:outline-none focus:border-[var(--color-saffron)] focus:ring-2 focus:ring-[var(--color-gold)]/25"
              placeholder="Search by Booking ID, devotee, puja, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search bookings"
            />
          </div>

          <div className="md:col-span-3">
            <select
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-sand)] bg-white px-3.5 py-2 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-saffron)] focus:ring-2 focus:ring-[var(--color-gold)]/25"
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
          </div>

          <div className="md:col-span-3">
            <select
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-sand)] bg-white px-3.5 py-2 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-saffron)] focus:ring-2 focus:ring-[var(--color-gold)]/25"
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
      </div>

      {/* Main List Card */}
      <div className="jharokha-card relative overflow-hidden">
        <MandalaWatermark className="w-32 h-32 absolute -right-8 -bottom-8 opacity-[0.06]" />

        {loading ? (
          <BookingsSkeleton />
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <div className="max-w-md mx-auto rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
            <button
              type="button"
              onClick={fetchBookings}
              className="min-h-[44px] px-5 rounded-full border-2 border-[var(--color-maroon)] bg-white text-[var(--color-maroon)] text-sm font-bold"
            >
              Retry
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[var(--color-sandalwood-deep)] text-[var(--color-saffron)] flex items-center justify-center">
              <LotusEmblem className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--color-maroon)] m-0">
              No bookings found
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)] mt-1 mb-4">
              Create a new puja booking or seed demo data to begin.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="min-h-[44px] px-6 btn-saffron text-sm"
            >
              + New Booking
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards (< 768px) */}
            <div className="md:hidden divide-y divide-[var(--color-border-sand)]">
              {bookings.map((booking) => (
                <button
                  key={booking._id}
                  type="button"
                  onClick={() => navigate(`/bookings/${booking.bookingId}`)}
                  className="w-full text-left p-4 hover:bg-[var(--color-cream)] transition-colors space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-[var(--color-saffron)]">
                      {booking.bookingId}
                    </span>
                    <StatusBadge status={booking.status} />
                  </div>
                  <div>
                    <div className="font-bold text-base text-[var(--color-maroon)]">
                      {booking.pujaName}
                    </div>
                    <div className="text-sm text-[var(--color-ink-muted)]">
                      {booking.devoteeName} · {booking.phone}
                    </div>
                  </div>
                  <RangoliDivider className="my-2" />
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--color-ink-muted)]">
                    <span>{formatDate(booking.pujaDate)}</span>
                    <span className="text-sm font-bold text-[var(--color-maroon)]">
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
                  <tr className="bg-[var(--color-sandalwood-deep)]/65 border-b border-[var(--color-border-sand)] text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                    <th className="py-3.5 px-5 font-bold">Booking ID</th>
                    <th className="py-3.5 px-5 font-bold">Devotee</th>
                    <th className="py-3.5 px-5 font-bold">Puja</th>
                    <th className="py-3.5 px-5 font-bold">Puja Date</th>
                    <th className="py-3.5 px-5 font-bold">Amount</th>
                    <th className="py-3.5 px-5 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-sand)]">
                  {bookings.map((booking) => (
                    <tr
                      key={booking._id}
                      onClick={() => navigate(`/bookings/${booking.bookingId}`)}
                      className="cursor-pointer hover:bg-[#FFF5E9]/70 transition-colors"
                    >
                      <td className="py-4 px-5 font-display font-bold text-[var(--color-saffron)] whitespace-nowrap">
                        {booking.bookingId}
                      </td>
                      <td className="py-4 px-5">
                        <div className="font-bold text-[var(--color-maroon)]">
                          {booking.devoteeName}
                        </div>
                        <div className="text-xs text-[var(--color-ink-muted)]">
                          {booking.phone}
                        </div>
                      </td>
                      <td className="py-4 px-5 font-medium text-[var(--color-maroon)]">
                        {booking.pujaName}
                      </td>
                      <td className="py-4 px-5 text-[var(--color-ink-muted)] whitespace-nowrap">
                        {formatDate(booking.pujaDate)}
                      </td>
                      <td className="py-4 px-5 font-bold text-[var(--color-maroon)] whitespace-nowrap">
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
