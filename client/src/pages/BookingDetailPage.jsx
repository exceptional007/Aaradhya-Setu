import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { advanceBooking, getBookingById } from '../api';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getNextStage,
} from '../constants/workflow';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import WorkflowStepper from '../components/WorkflowStepper';
import WhatsAppBubble from '../components/WhatsAppBubble';

export default function BookingDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [booking, setBooking] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [latestNotification, setLatestNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [videoUrl, setVideoUrl] = useState('');
  const [advancing, setAdvancing] = useState(false);
  const advancingRef = useRef(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getBookingById(id);
      setBooking(data.booking);
      setNotifications(data.notifications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  if (loading) {
    return (
      <div className="surface-panel p-6 space-y-4">
        <div className="h-8 w-56 rounded-2xl skeleton-shimmer" />
        <div className="h-28 rounded-2xl skeleton-shimmer" />
        <div className="h-40 rounded-2xl skeleton-shimmer" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
        >
          ← Back to Bookings
        </Link>
        <div className="surface-panel p-8 text-center space-y-3">
          <div className="max-w-md mx-auto rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error || 'Booking not found.'}
          </div>
          <button
            type="button"
            onClick={loadDetail}
            className="min-h-[44px] px-5 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-semibold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const nextStage = getNextStage(booking.status);
  const needsVideoUrl = nextStage === 'Video Available';

  async function handleAdvance() {
    if (!nextStage || advancingRef.current) return;
    advancingRef.current = true;
    setAdvancing(true);
    try {
      const payload = needsVideoUrl ? { videoUrl: videoUrl.trim() } : {};
      const data = await advanceBooking(booking.bookingId, payload);
      setBooking(data.booking);
      setLatestNotification(data.notification);
      setNotifications((prev) => [data.notification, ...prev]);
      setVideoUrl('');
      showToast(`Moved to "${data.booking.status}" & WhatsApp sent`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      advancingRef.current = false;
      setAdvancing(false);
    }
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors"
      >
        ← Back to Bookings
      </Link>

      {/* Soft Lotus Rose Header Card */}
      <div className="rounded-[24px] bg-[var(--accent-lotus)]/60 border border-[var(--accent-lotus)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-white text-xs font-bold text-[var(--text-primary)] mb-2">
            {booking.bookingId}
          </span>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] m-0">
            {booking.pujaName}
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1 mb-0">
            Created {formatDateTime(booking.createdAt)}
          </p>
        </div>
        <div className="self-start sm:self-center">
          <StatusBadge status={booking.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Workflow & Details */}
        <section className="lg:col-span-7 surface-panel p-5 sm:p-6">
          <h2 className="font-serif-display text-lg font-bold text-[var(--text-primary)] m-0">
            Workflow Progress
          </h2>
          <WorkflowStepper currentStatus={booking.status} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 border-t border-[var(--border-subtle)]">
            <div className="min-w-0 rounded-2xl bg-[var(--bg-surface)] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Devotee Name
              </div>
              <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5 break-words">
                {booking.devoteeName}
              </div>
            </div>

            <div className="min-w-0 rounded-2xl bg-[var(--bg-surface)] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Phone
              </div>
              <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5 break-words">
                {booking.phone}
              </div>
            </div>

            <div className="min-w-0 rounded-2xl bg-[var(--bg-surface)] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Puja Date
              </div>
              <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                {formatDate(booking.pujaDate)}
              </div>
            </div>

            <div className="min-w-0 rounded-2xl bg-[var(--bg-surface)] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Amount
              </div>
              <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                {formatCurrency(booking.amount)}
              </div>
            </div>

            {booking.videoUrl && (
              <div className="sm:col-span-2 min-w-0 rounded-2xl bg-[var(--bg-surface)] p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Video URL
                </div>
                <div className="mt-0.5 text-sm font-semibold" style={{ overflowWrap: 'anywhere' }}>
                  <a
                    href={booking.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#8A3B12] underline"
                  >
                    {booking.videoUrl}
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] space-y-3">
            {needsVideoUrl && (
              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                  htmlFor="videoUrl"
                >
                  Puja Video URL (required for final step)
                </label>
                <input
                  id="videoUrl"
                  type="url"
                  className="w-full min-h-[44px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-amber)] focus:ring-2 focus:ring-[var(--accent-gold)]/35"
                  placeholder="https://cdn.example.com/videos/puja.mp4"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                />
              </div>
            )}

            <button
              type="button"
              disabled={!nextStage || advancing}
              onClick={handleAdvance}
              className="w-full sm:w-auto min-h-[44px] px-6 btn-ink text-sm"
            >
              {advancing
                ? 'Updating...'
                : nextStage
                  ? `Move to ${nextStage}`
                  : 'Workflow Completed'}
            </button>
          </div>
        </section>

        {/* Right: Notification History */}
        <section className="lg:col-span-5 surface-panel p-5 sm:p-6">
          <h2 className="font-serif-display text-lg font-bold text-[var(--text-primary)] mt-0 mb-4">
            Notification History ({notifications.length})
          </h2>

          {latestNotification && (
            <WhatsAppBubble notification={latestNotification} highlight />
          )}

          {notifications.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--text-muted)]">
              No notifications sent yet.
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => (
                <div
                  key={notif._id}
                  className="rounded-2xl bg-[var(--bg-surface)] p-3.5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={notif.status} />
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      {formatDateTime(notif.createdAt)}
                    </span>
                  </div>
                  <WhatsAppBubble notification={notif} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
