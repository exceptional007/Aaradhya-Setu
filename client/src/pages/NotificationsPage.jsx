import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getNotifications } from '../api';
import { formatDateTime } from '../constants/workflow';
import StatusBadge from '../components/StatusBadge';
import WhatsAppBubble from '../components/WhatsAppBubble';

export default function NotificationsPage() {
  const [searchParams] = useSearchParams();
  const [notifications, setNotifications] = useState([]);
  const [bookingIdFilter, setBookingIdFilter] = useState(
    () => searchParams.get('bookingId') || ''
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getNotifications(bookingIdFilter);
      setNotifications(data.notifications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [bookingIdFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotifications();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchNotifications]);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Pill Filter */}
      <div className="flex items-center gap-2.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1.5 pr-4 sm:max-w-md">
        <span className="w-9 h-9 shrink-0 rounded-full bg-[var(--accent-gold)] text-[var(--text-primary)] flex items-center justify-center">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
          </svg>
        </span>
        <input
          type="search"
          className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          placeholder="Filter by exact Booking ID (e.g. AS-1001)..."
          value={bookingIdFilter}
          onChange={(e) => setBookingIdFilter(e.target.value)}
          aria-label="Filter notifications by booking ID"
        />
      </div>

      <div>
        <h1 className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] m-0">
          Notification History
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1 mb-0">
          All mocked WhatsApp messages sent across bookings, newest first.
        </p>
      </div>

      <div className="surface-panel p-4 sm:p-6">
        {loading ? (
          <div className="space-y-3" aria-label="Loading notifications">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />
            ))}
          </div>
        ) : error ? (
          <div className="py-8 text-center space-y-3">
            <div className="max-w-md mx-auto rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
            <button
              type="button"
              onClick={fetchNotifications}
              className="min-h-[44px] px-5 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-semibold"
            >
              Retry
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-10 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[var(--accent-lotus)] text-[var(--text-primary)] flex items-center justify-center font-bold text-lg">
              ✦
            </div>
            <h2 className="font-serif-display text-lg font-bold text-[var(--text-primary)] m-0">
              No notifications found
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1 mb-0">
              Notifications appear automatically when bookings are created or advanced.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {notifications.map((notif) => (
              <div
                key={notif._id}
                className="rounded-2xl bg-white border border-[var(--border-subtle)] p-4 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/bookings/${notif.bookingId}`}
                      className="px-3 py-1 rounded-full bg-[#E8F0FE] text-xs font-bold text-[#1D4ED8] hover:underline"
                    >
                      {notif.bookingId}
                    </Link>
                    <span className="text-[var(--border-subtle)]">|</span>
                    <span className="font-bold text-sm text-[var(--text-primary)]">
                      {notif.devoteeName}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      · {notif.phone}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge status={notif.status} />
                    <span className="hidden sm:inline text-[var(--border-subtle)]">|</span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <rect x="3" y="4" width="18" height="17" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                      {formatDateTime(notif.createdAt)}
                    </span>
                  </div>
                </div>
                <WhatsAppBubble notification={notif} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
