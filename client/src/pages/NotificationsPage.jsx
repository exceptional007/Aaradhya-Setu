import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getNotifications } from '../api';
import { formatDateTime } from '../constants/workflow';
import StatusBadge from '../components/StatusBadge';
import WhatsAppBubble from '../components/WhatsAppBubble';
import { LotusEmblem } from '../components/SacredMotifs';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [bookingIdFilter, setBookingIdFilter] = useState('');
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
    <div className="space-y-5 animate-fade-up">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="w-5 h-0.5 bg-[var(--color-saffron)]" />
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-saffron)]">
            Devotee Sandesh Log
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-maroon)] tracking-tight m-0">
          Notification History
        </h1>
        <p className="text-sm text-[var(--color-ink-muted)] mt-1 mb-0">
          All mocked WhatsApp messages sent across bookings, newest first.
        </p>
      </div>

      <div className="jharokha-card p-4">
        <input
          type="search"
          className="w-full sm:max-w-sm min-h-[44px] rounded-xl border border-[var(--color-border-sand)] bg-white px-3.5 py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/70 focus:outline-none focus:border-[var(--color-saffron)] focus:ring-2 focus:ring-[var(--color-gold)]/25"
          placeholder="Filter by exact Booking ID (e.g. AS-1001)..."
          value={bookingIdFilter}
          onChange={(e) => setBookingIdFilter(e.target.value)}
          aria-label="Filter notifications by booking ID"
        />
      </div>

      <div className="jharokha-card p-4 sm:p-6">
        {loading ? (
          <div className="space-y-3" aria-label="Loading notifications">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />
            ))}
          </div>
        ) : error ? (
          <div className="py-8 text-center space-y-3">
            <div className="max-w-md mx-auto rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
            <button
              type="button"
              onClick={fetchNotifications}
              className="min-h-[44px] px-5 rounded-full border-2 border-[var(--color-maroon)] bg-white text-[var(--color-maroon)] text-sm font-bold"
            >
              Retry
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-10 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[var(--color-sandalwood-deep)] text-[var(--color-saffron)] flex items-center justify-center">
              <LotusEmblem className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--color-maroon)] m-0">
              No notifications found
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)] mt-1 mb-0">
              Notifications appear automatically when bookings are created or advanced.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {notifications.map((notif) => (
              <div
                key={notif._id}
                className="rounded-2xl border border-[var(--color-border-sand)] bg-[var(--color-cream)] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/bookings/${notif.bookingId}`}
                      className="font-display font-bold text-sm text-[var(--color-saffron)] hover:underline"
                    >
                      {notif.bookingId}
                    </Link>
                    <span className="font-bold text-sm text-[var(--color-maroon)]">
                      {notif.devoteeName}
                    </span>
                    <span className="text-xs text-[var(--color-ink-muted)]">
                      {notif.phone}
                    </span>
                    <StatusBadge status={notif.status} />
                  </div>
                  <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                    {formatDateTime(notif.createdAt)}
                  </span>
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
