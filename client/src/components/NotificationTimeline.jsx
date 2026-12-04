import { formatDateTime } from '../constants/workflow';

const URL_REGEX = /(https?:\/\/[^\s]+)/i;

const STAGE_THEME = {
  'Video Available': {
    card: 'bg-[#F1FBEF] border-[#CBEAC5]',
    dot: 'bg-[#2E7D32]',
    iconBox: 'bg-[#D7F2D2] text-[#2E7D32]',
    pill: 'bg-[#D7F2D2] text-[#1E5622]',
  },
  'Puja Completed': {
    card: 'bg-[#FDF2F6] border-[#F6D3E0]',
    dot: 'bg-[#DB2777]',
    iconBox: 'bg-[#FADCE7] text-[#BE185D]',
    pill: 'bg-[#FADCE7] text-[#9D174D]',
  },
  'Puja Started': {
    card: 'bg-[#FFF8EE] border-[#F6DEC0]',
    dot: 'bg-[#E88B28]',
    iconBox: 'bg-[#FDE6C4] text-[#C2410C]',
    pill: 'bg-[#FDE6C4] text-[#9A3412]',
  },
  'Booking Confirmed': {
    card: 'bg-[#F5F2FD] border-[#DDD6FE]',
    dot: 'bg-[#7C3AED]',
    iconBox: 'bg-[#EDE9FE] text-[#6D28D9]',
    pill: 'bg-[#EDE9FE] text-[#5B21B6]',
  },
};

function splitMessageAndUrl(message = '') {
  const match = String(message).match(URL_REGEX);
  if (!match) {
    return { text: message, url: null };
  }
  const url = match[1];
  const text = message.replace(url, '').replace(/:\s*$/, '').trim();
  return { text, url };
}

function StageNodeIcon({ status }) {
  if (status === 'Video Available' || status === 'Puja Started') {
    return (
      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <polygon points="8,5 19,12 8,19" />
      </svg>
    );
  }
  if (status === 'Puja Completed') {
    return (
      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    );
  }
  return (
    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M16 3v4M8 3v4M4 10h16" />
    </svg>
  );
}

function StageCardIcon({ status }) {
  if (status === 'Video Available') {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M4 7a2 2 0 012-2h9a2 2 0 012 2v2.4l3.3-2.2A1 1 0 0122 8v8a1 1 0 01-1.7.8L17 14.6V17a2 2 0 01-2 2H6a2 2 0 01-2-2V7z" />
      </svg>
    );
  }
  if (status === 'Puja Completed') {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12.5l2.3 2.3 4.7-4.8" />
      </svg>
    );
  }
  if (status === 'Puja Started') {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 4c-1.8 3.5-2 6.5 0 9.5 2-3 1.8-6 0-9.5zm0 9.5c-3-2-5.5-4.5-6-7.5-.5 3.5 1 6.8 4 8.5m2-1c3-2 5.5-4.5 6-7.5.5 3.5-1 6.8-4 8.5M5 17.5c2.8 0 5 1 7 2.5 2-1.5 4.2-2.5 7-2.5"
        />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path strokeLinecap="round" d="M16 3v4M8 3v4M4 10h16M9.5 14.5l1.8 1.8 3.5-3.5" />
    </svg>
  );
}

export default function NotificationTimeline({ notifications }) {
  if (!notifications || notifications.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-[var(--text-muted)]">
        No notifications sent yet.
      </div>
    );
  }

  return (
    <div className="relative pl-8 space-y-4">
      {/* Vertical timeline spine */}
      <div
        className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-[var(--border-subtle)]"
        aria-hidden="true"
      />

      {notifications.map((notif) => {
        const theme = STAGE_THEME[notif.status] || STAGE_THEME['Booking Confirmed'];
        const { text, url } = splitMessageAndUrl(notif.message);

        return (
          <div key={notif._id} className="relative animate-fade-up">
            {/* Timeline node dot */}
            <span
              className={`absolute -left-8 top-4 w-6 h-6 rounded-full ${theme.dot} text-white flex items-center justify-center ring-4 ring-white shadow-xs`}
              aria-hidden="true"
            >
              <StageNodeIcon status={notif.status} />
            </span>

            {/* Timeline Event Card */}
            <div className={`rounded-2xl border p-4 space-y-3 ${theme.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-xl ${theme.iconBox} flex items-center justify-center shrink-0`}
                    aria-hidden="true"
                  >
                    <StageCardIcon status={notif.status} />
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${theme.pill}`}
                  >
                    {notif.status}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                  <svg
                    className="w-3.5 h-3.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="17" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                  {formatDateTime(notif.createdAt)}
                </span>
              </div>

              <p
                className="m-0 text-[13.5px] leading-relaxed font-medium text-[var(--text-primary)]"
                style={{ overflowWrap: 'anywhere' }}
              >
                {text}
              </p>

              {url && (
                <div>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 max-w-full px-3.5 py-1.5 rounded-full bg-[#E3EEFF] hover:bg-[#D2E4FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-semibold transition-colors"
                  >
                    <svg
                      className="w-4 h-4 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <polygon points="10,8.5 16,12 10,15.5" fill="currentColor" stroke="none" />
                    </svg>
                    <span className="truncate">{url}</span>
                    <svg
                      className="w-3.5 h-3.5 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 4h6m0 0v6m0-6L10 14" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20 14v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h4" />
                    </svg>
                  </a>
                </div>
              )}

              <div className="pt-1 flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 32 32"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M16 3C8.82 3 3 8.82 3 16c0 2.3.6 4.54 1.74 6.52L3 29l6.65-1.7A12.94 12.94 0 0016 29c7.18 0 13-5.82 13-13S23.18 3 16 3z"
                    fill="#25D366"
                  />
                  <path
                    d="M22.2 19.35c-.33-.17-1.95-.96-2.25-1.07-.3-.11-.52-.17-.74.17-.22.33-.85 1.07-1.04 1.29-.19.22-.38.25-.71.08-.33-.17-1.39-.51-2.64-1.63-.98-.87-1.64-1.95-1.83-2.28-.19-.33-.02-.51.14-.67.15-.15.33-.38.5-.58.17-.19.22-.33.33-.55.11-.22.06-.41-.03-.58-.08-.17-.74-1.78-1.01-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.58.08-.88.41-.3.33-1.15 1.12-1.15 2.74 0 1.62 1.18 3.18 1.34 3.4.17.22 2.32 3.54 5.62 4.96.79.34 1.4.54 1.88.69.79.25 1.51.22 2.08.13.63-.09 1.95-.8 2.22-1.57.27-.77.27-1.43.19-1.57-.08-.14-.3-.22-.63-.38z"
                    fill="#FFFFFF"
                  />
                </svg>
                <span>✓✓</span>
                <span>{notif.channel || 'WhatsApp (mock)'}</span>
                <span>·</span>
                <span>{notif.deliveryStatus || 'mock-sent'}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
