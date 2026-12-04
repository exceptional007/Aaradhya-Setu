import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  Transition,
} from '@headlessui/react';
import { advanceBooking, getBookings, seedBookings } from '../api';
import {
  formatCurrency,
  formatDate,
  getNextStage,
} from '../constants/workflow';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import NewBookingModal from '../components/NewBookingModal';
import FilterSelect from '../components/FilterSelect';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'Booking Confirmed', label: 'Booking Confirmed', dot: 'bg-[#7C3AED]' },
  { value: 'Puja Started', label: 'Puja Started', dot: 'bg-[#E88B28]' },
  { value: 'Puja Completed', label: 'Puja Completed', dot: 'bg-[#DB2777]' },
  { value: 'Video Available', label: 'Video Available', dot: 'bg-[#4D7C0F]' },
];

const DATE_RANGE_OPTIONS = [
  { value: '', label: 'Select Date Range' },
  { value: 'today', label: 'Today' },
  { value: 'next7', label: 'Next 7 Days' },
  { value: 'thisMonth', label: 'This Month' },
  { value: 'past', label: 'Past Dates' },
];

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest First' },
  { value: 'date_asc', label: 'Puja Date (Earliest)' },
  { value: 'date_desc', label: 'Puja Date (Latest)' },
  { value: 'amount_asc', label: 'Amount (Low to High)' },
  { value: 'amount_desc', label: 'Amount (High to Low)' },
];

function formatWeekday(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date);
}

function matchesDateRange(dateValue, range) {
  if (!range) return true;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return false;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (range === 'today') {
    return targetDay.getTime() === startOfToday.getTime();
  }
  if (range === 'next7') {
    const end = new Date(startOfToday);
    end.setDate(end.getDate() + 7);
    return targetDay >= startOfToday && targetDay <= end;
  }
  if (range === 'thisMonth') {
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  }
  if (range === 'past') {
    return targetDay < startOfToday;
  }
  return true;
}

function LotusOutlineIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 4c-1.8 3.2-2 6 0 9 2-3 1.8-5.8 0-9zm0 9c-2.8-1.8-5-4-5.5-7-.5 3.2 1 6.2 3.8 7.8m1.7-.8c2.8-1.8 5-4 5.5-7 .5 3.2-1 6.2-3.8 7.8M5 17c2.6 0 4.8.9 7 2.2 2.2-1.3 4.4-2.2 7-2.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BookingsSkeleton() {
  return (
    <div className="p-5 space-y-3" aria-label="Loading bookings">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-14 rounded-2xl skeleton-shimmer" />
      ))}
    </div>
  );
}

export default function BookingsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [pujaFilter, setPujaFilter] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [sort, setSort] = useState('-createdAt');

  const [modalOpen, setModalOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getBookings({ search, status, sort });
      const rows = data.bookings || [];
      setBookings(rows);

      if (!search.trim() && !status) {
        setAllBookings(rows);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, sort]);

  const refreshSummary = useCallback(async () => {
    try {
      const data = await getBookings({ sort: '-createdAt' });
      setAllBookings(data.bookings || []);
    } catch {
      // Summary refresh is non-blocking
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBookings();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchBookings]);

  const summary = useMemo(() => {
    const source = allBookings.length > 0 || (!search && !status) ? allBookings : bookings;
    let videoAvailable = 0;
    let pujaStarted = 0;
    let pujaCompleted = 0;

    for (const b of source) {
      if (b.status === 'Video Available') videoAvailable += 1;
      else if (b.status === 'Puja Started') pujaStarted += 1;
      else if (b.status === 'Puja Completed') pujaCompleted += 1;
    }

    return {
      total: source.length,
      videoAvailable,
      pujaStarted,
      pujaCompleted,
    };
  }, [allBookings, bookings, search, status]);

  const pujaOptions = useMemo(() => {
    const uniquePujas = Array.from(
      new Set(allBookings.map((b) => b.pujaName).filter(Boolean))
    ).sort();
    return [
      { value: '', label: 'All Pujas' },
      ...uniquePujas.map((name) => ({ value: name, label: name })),
    ];
  }, [allBookings]);

  const displayedBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (pujaFilter && b.pujaName !== pujaFilter) return false;
      if (!matchesDateRange(b.pujaDate, dateRange)) return false;
      return true;
    });
  }, [bookings, pujaFilter, dateRange]);

  const hasActiveFilters = Boolean(
    search.trim() || status || pujaFilter || dateRange || sort !== '-createdAt'
  );

  function clearFilters() {
    setSearch('');
    setStatus('');
    setPujaFilter('');
    setDateRange('');
    setSort('-createdAt');
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await seedBookings();
      showToast(res.message || 'Demo bookings seeded', 'success');
      await fetchBookings();
      await refreshSummary();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSeeding(false);
    }
  }

  async function handleQuickAdvance(booking) {
    const nextStage = getNextStage(booking.status);
    if (!nextStage) return;

    if (nextStage === 'Video Available') {
      navigate(`/bookings/${booking.bookingId}`);
      return;
    }

    try {
      const res = await advanceBooking(booking.bookingId, {});
      showToast(`Moved ${booking.bookingId} to "${res.booking.status}" & WhatsApp sent`, 'success');
      await fetchBookings();
      await refreshSummary();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header Section */}
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div className="flex items-start gap-3">
          <span
            className="w-10 h-10 rounded-2xl bg-[#FCEFE2] border border-[#F3D8BA] text-[#C5532F] flex items-center justify-center shrink-0 mt-0.5"
            aria-hidden="true"
          >
            <LotusOutlineIcon className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] m-0">
              Puja Bookings
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-0.5 mb-0">
              Track bookings through the 4-stage workflow and send WhatsApp updates.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="h-11 px-5 rounded-full bg-white border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-semibold hover:bg-[var(--bg-surface)] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-55"
          >
            <svg className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <polygon points="6,4 20,12 6,20" />
            </svg>
            <span>{seeding ? 'Seeding...' : 'Seed Demo Data'}</span>
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="h-11 px-5 btn-ink text-sm inline-flex items-center justify-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path strokeLinecap="round" d="M12 5v14M5 12h14" />
            </svg>
            <span>New Booking</span>
          </button>
        </div>
      </div>

      {/* Four Dynamic Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[#FDF9F3] px-4 py-3.5 flex items-center gap-3.5 shadow-2xs">
          <span className="w-11 h-11 rounded-2xl bg-[#F2E8DC] text-[var(--text-primary)] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </span>
          <div>
            <div className="text-2xl font-extrabold text-[var(--text-primary)] leading-none">
              {summary.total}
            </div>
            <div className="text-xs font-medium text-[var(--text-muted)] mt-1">
              Total Bookings
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#D4EAD0] bg-[#F4FBF3] px-4 py-3.5 flex items-center gap-3.5 shadow-2xs">
          <span className="w-11 h-11 rounded-2xl bg-[#D7F2D2] text-[#2E7D32] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M4 7a2 2 0 012-2h9a2 2 0 012 2v2.4l3.3-2.2A1 1 0 0122 8v8a1 1 0 01-1.7.8L17 14.6V17a2 2 0 01-2 2H6a2 2 0 01-2-2V7z" />
            </svg>
          </span>
          <div>
            <div className="text-2xl font-extrabold text-[var(--text-primary)] leading-none">
              {summary.videoAvailable}
            </div>
            <div className="text-xs font-medium text-[var(--text-muted)] mt-1">
              Video Available
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#F5DFC4] bg-[#FFF9F1] px-4 py-3.5 flex items-center gap-3.5 shadow-2xs">
          <span className="w-11 h-11 rounded-2xl bg-[#FDE6C4] text-[#C2410C] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="12" r="9" fillOpacity="0.2" />
              <polygon points="10,8 16,12 10,16" />
            </svg>
          </span>
          <div>
            <div className="text-2xl font-extrabold text-[var(--text-primary)] leading-none">
              {summary.pujaStarted}
            </div>
            <div className="text-xs font-medium text-[var(--text-muted)] mt-1">
              Puja Started
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#F3D5E1] bg-[#FDF4F7] px-4 py-3.5 flex items-center gap-3.5 shadow-2xs">
          <span className="w-11 h-11 rounded-2xl bg-[#FADCE7] text-[#BE185D] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12.5l2.3 2.3 4.7-4.8" />
            </svg>
          </span>
          <div>
            <div className="text-2xl font-extrabold text-[var(--text-primary)] leading-none">
              {summary.pujaCompleted}
            </div>
            <div className="text-xs font-medium text-[var(--text-muted)] mt-1">
              Puja Completed
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center gap-2.5">
        <div className="flex-1 h-11 flex items-center gap-2.5 rounded-xl bg-white border border-[var(--border-subtle)] px-3.5">
          <svg
            className="w-4 h-4 text-[var(--text-muted)] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="search"
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            placeholder="Search by name, phone or booking ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search bookings"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap xl:flex-nowrap items-center gap-2.5 shrink-0">
          <FilterSelect
            value={pujaFilter}
            onChange={setPujaFilter}
            options={pujaOptions}
            ariaLabel="Filter by Puja type"
            icon={<LotusOutlineIcon className="w-4 h-4 text-[#C5532F]" />}
          />

          <FilterSelect
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS}
            ariaLabel="Filter by status"
            icon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l9 4.5-9 4.5-9-4.5L12 3z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5" />
              </svg>
            }
          />

          <FilterSelect
            value={dateRange}
            onChange={setDateRange}
            options={DATE_RANGE_OPTIONS}
            ariaLabel="Filter by Puja date range"
            icon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="4" width="18" height="17" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            }
          />

          <FilterSelect
            value={sort}
            onChange={setSort}
            options={SORT_OPTIONS}
            ariaLabel="Sort bookings"
            icon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M7 12h10M10 18h4" />
              </svg>
            }
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="col-span-2 sm:col-span-1 h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Bookings Table & Mobile Cards */}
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
        ) : displayedBookings.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[var(--accent-lotus)] text-[var(--text-primary)] flex items-center justify-center">
              <LotusOutlineIcon className="w-6 h-6 text-[#C5532F]" />
            </div>
            <h2 className="font-serif-display text-lg font-bold text-[var(--text-primary)] m-0">
              No bookings found
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1 mb-4">
              {hasActiveFilters
                ? 'Try adjusting or clearing your search and filters.'
                : 'Create a new booking or seed demo data to get started.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-[44px] px-5 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-semibold"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="min-h-[44px] px-6 btn-ink text-sm"
              >
                + New Booking
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards (< 768px) */}
            <div className="md:hidden p-3 space-y-2.5">
              {displayedBookings.map((booking) => (
                <div
                  key={booking._id}
                  onClick={() => navigate(`/bookings/${booking.bookingId}`)}
                  className="p-4 rounded-2xl bg-[var(--bg-surface)]/75 border border-[var(--border-subtle)] space-y-3 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-white text-xs font-bold text-[var(--text-primary)] border border-[var(--border-subtle)]">
                      {booking.bookingId}
                    </span>
                    <StatusBadge status={booking.status} />
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-base text-[var(--text-primary)]">
                      <LotusOutlineIcon className="w-4 h-4 text-[#C5532F] shrink-0" />
                      <span>{booking.pujaName}</span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {booking.devoteeName}
                      </span>{' '}
                      · {booking.phone}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border-subtle)]">
                    <div className="text-xs font-semibold text-[var(--text-muted)]">
                      {formatDate(booking.pujaDate)} ·{' '}
                      <span className="text-sm font-bold text-[var(--text-primary)]">
                        {formatCurrency(booking.amount)}
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/notifications?bookingId=${encodeURIComponent(booking.bookingId)}`)
                        }
                        title="WhatsApp updates"
                        aria-label={`WhatsApp updates for ${booking.bookingId}`}
                        className="w-9 h-9 rounded-full bg-white border border-[var(--border-subtle)] flex items-center justify-center text-[#25D366] hover:bg-[#EEF9EE]"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                          <path
                            d="M16 3C8.82 3 3 8.82 3 16c0 2.3.6 4.54 1.74 6.52L3 29l6.65-1.7A12.94 12.94 0 0016 29c7.18 0 13-5.82 13-13S23.18 3 16 3z"
                            fill="#25D366"
                          />
                          <path
                            d="M22.2 19.35c-.33-.17-1.95-.96-2.25-1.07-.3-.11-.52-.17-.74.17-.22.33-.85 1.07-1.04 1.29-.19.22-.38.25-.71.08-.33-.17-1.39-.51-2.64-1.63-.98-.87-1.64-1.95-1.83-2.28-.19-.33-.02-.51.14-.67.15-.15.33-.38.5-.58.17-.19.22-.33.33-.55.11-.22.06-.41-.03-.58-.08-.17-.74-1.78-1.01-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.58.08-.88.41-.3.33-1.15 1.12-1.15 2.74 0 1.62 1.18 3.18 1.34 3.4.17.22 2.32 3.54 5.62 4.96.79.34 1.4.54 1.88.69.79.25 1.51.22 2.08.13.63-.09 1.95-.8 2.22-1.57.27-.77.27-1.43.19-1.57-.08-.14-.3-.22-.63-.38z"
                            fill="#FFFFFF"
                          />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/bookings/${booking.bookingId}`)}
                        title="View booking details"
                        aria-label={`View ${booking.bookingId}`}
                        className="w-9 h-9 rounded-full bg-white border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop / Tablet 7-Column Table (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[var(--bg-surface)]/55 border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-muted)]">
                    <th className="py-3.5 px-3.5 xl:px-4">Booking ID</th>
                    <th className="py-3.5 px-3 xl:px-4">Devotee</th>
                    <th className="py-3.5 px-3 xl:px-4">Puja</th>
                    <th className="py-3.5 px-3 xl:px-4">Puja Date</th>
                    <th className="py-3.5 px-3 xl:px-4">Amount</th>
                    <th className="py-3.5 px-3 xl:px-4">Status</th>
                    <th className="py-3.5 px-3.5 xl:px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]/70">
                  {displayedBookings.map((booking) => {
                    const nextStage = getNextStage(booking.status);

                    return (
                      <tr
                        key={booking._id}
                        onClick={() => navigate(`/bookings/${booking.bookingId}`)}
                        className="cursor-pointer hover:bg-[#FFF8EC] transition-colors"
                      >
                        <td className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
                          <span className="inline-block px-2.5 py-1 rounded-full bg-[#F5ECE2] text-xs font-bold text-[var(--text-primary)]">
                            {booking.bookingId}
                          </span>
                        </td>

                        <td className="py-3.5 px-3 xl:px-4">
                          <div className="flex items-start gap-2">
                            <svg
                              className="w-3.5 h-3.5 text-[var(--text-muted)] mt-1 shrink-0"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 2 .7 2.9a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.2-1.2a2 2 0 012.1-.5c.9.3 1.9.6 2.9.7A2 2 0 0122 16.9z"
                              />
                            </svg>
                            <div>
                              <div className="font-bold text-[var(--text-primary)] leading-snug">
                                {booking.devoteeName}
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                {booking.phone}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 xl:px-4">
                          <div className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                            <LotusOutlineIcon className="w-4 h-4 text-[#C5532F] shrink-0" />
                            <span>{booking.pujaName}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 xl:px-4 whitespace-nowrap">
                          <div className="font-medium text-[var(--text-primary)]">
                            {formatDate(booking.pujaDate)}
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {formatWeekday(booking.pujaDate)}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 xl:px-4 font-bold text-[var(--text-primary)] whitespace-nowrap">
                          {formatCurrency(booking.amount)}
                        </td>

                        <td className="py-3.5 px-3 xl:px-4 whitespace-nowrap">
                          <StatusBadge status={booking.status} />
                        </td>

                        <td
                          className="py-3.5 px-3.5 xl:px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/notifications?bookingId=${encodeURIComponent(booking.bookingId)}`
                                )
                              }
                              title="View WhatsApp updates"
                              aria-label={`WhatsApp updates for ${booking.bookingId}`}
                              className="w-8 h-8 rounded-full hover:bg-[#EEF9EE] inline-flex items-center justify-center transition-colors"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                                <path
                                  d="M16 3C8.82 3 3 8.82 3 16c0 2.3.6 4.54 1.74 6.52L3 29l6.65-1.7A12.94 12.94 0 0016 29c7.18 0 13-5.82 13-13S23.18 3 16 3z"
                                  fill="#25D366"
                                />
                                <path
                                  d="M22.2 19.35c-.33-.17-1.95-.96-2.25-1.07-.3-.11-.52-.17-.74.17-.22.33-.85 1.07-1.04 1.29-.19.22-.38.25-.71.08-.33-.17-1.39-.51-2.64-1.63-.98-.87-1.64-1.95-1.83-2.28-.19-.33-.02-.51.14-.67.15-.15.33-.38.5-.58.17-.19.22-.33.33-.55.11-.22.06-.41-.03-.58-.08-.17-.74-1.78-1.01-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.58.08-.88.41-.3.33-1.15 1.12-1.15 2.74 0 1.62 1.18 3.18 1.34 3.4.17.22 2.32 3.54 5.62 4.96.79.34 1.4.54 1.88.69.79.25 1.51.22 2.08.13.63-.09 1.95-.8 2.22-1.57.27-.77.27-1.43.19-1.57-.08-.14-.3-.22-.63-.38z"
                                  fill="#FFFFFF"
                                />
                              </svg>
                            </button>

                            <button
                              type="button"
                              onClick={() => navigate(`/bookings/${booking.bookingId}`)}
                              title="View booking details"
                              aria-label={`View ${booking.bookingId}`}
                              className="w-8 h-8 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] inline-flex items-center justify-center transition-colors"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                            </button>

                            <Menu as="div" className="relative inline-block text-left">
                              <MenuButton
                                title="More actions"
                                aria-label={`More actions for ${booking.bookingId}`}
                                className="w-8 h-8 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] inline-flex items-center justify-center transition-colors focus:outline-none"
                              >
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                  <circle cx="5" cy="12" r="1.8" />
                                  <circle cx="12" cy="12" r="1.8" />
                                  <circle cx="19" cy="12" r="1.8" />
                                </svg>
                              </MenuButton>

                              <Transition
                                as={Fragment}
                                enter="transition ease-out duration-100"
                                enterFrom="opacity-0 scale-95"
                                enterTo="opacity-100 scale-100"
                                leave="transition ease-in duration-75"
                                leaveFrom="opacity-100 scale-100"
                                leaveTo="opacity-0 scale-95"
                              >
                                <MenuItems
                                  anchor="bottom end"
                                  className="w-48 rounded-2xl bg-white border border-[var(--border-subtle)] shadow-xl p-1.5 z-50 focus:outline-none [--anchor-gap:6px]"
                                >
                                  <MenuItem>
                                    <button
                                      type="button"
                                      onClick={() => navigate(`/bookings/${booking.bookingId}`)}
                                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-primary)] data-[focus]:bg-[var(--bg-surface)]"
                                    >
                                      View Booking Details
                                    </button>
                                  </MenuItem>

                                  {nextStage && (
                                    <MenuItem>
                                      <button
                                        type="button"
                                        onClick={() => handleQuickAdvance(booking)}
                                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#C5532F] data-[focus]:bg-[#FFF5DF]"
                                      >
                                        {nextStage === 'Video Available'
                                          ? 'Add Video & Complete'
                                          : `Move to ${nextStage}`}
                                      </button>
                                    </MenuItem>
                                  )}

                                  <MenuItem>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        navigate(
                                          `/notifications?bookingId=${encodeURIComponent(booking.bookingId)}`
                                        )
                                      }
                                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] data-[focus]:bg-[var(--bg-surface)]"
                                    >
                                      WhatsApp History
                                    </button>
                                  </MenuItem>
                                </MenuItems>
                              </Transition>
                            </Menu>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <NewBookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => {
          fetchBookings();
          refreshSummary();
        }}
      />
    </div>
  );
}
