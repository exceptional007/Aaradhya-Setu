import { formatDateTime } from '../constants/workflow';

const URL_REGEX = /(https?:\/\/[^\s]+)/i;

function splitMessageAndUrl(message = '') {
  const match = String(message).match(URL_REGEX);
  if (!match) {
    return { text: message, url: null };
  }
  const url = match[1];
  const text = message.replace(url, '').replace(/:\s*$/, '').trim();
  return { text, url };
}

export default function WhatsAppBubble({ notification, highlight = false }) {
  if (!notification) return null;

  const { text, url } = splitMessageAndUrl(notification.message);

  const bubble = (
    <div
      className={`rounded-2xl px-4 py-3.5 text-sm leading-relaxed border ${
        highlight
          ? 'bg-[#DCF8C6] border-[#9ED977] text-[#1B3B1A]'
          : 'bg-[#EEF9EE] border-[#CDE8CE] text-[#1B3B1A]'
      }`}
      style={{ overflowWrap: 'anywhere' }}
    >
      <p className="m-0 text-[13.5px] font-medium text-[var(--text-primary)]">{text}</p>

      {url && (
        <div className="mt-3">
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 max-w-full px-4 py-2 rounded-full bg-[#1666D8] hover:bg-[#1254B3] text-white text-xs font-semibold shadow-xs transition-colors"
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
              className="w-3.5 h-3.5 shrink-0 opacity-90"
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

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#4A6B4A]">
        <span className="inline-flex items-center gap-1.5">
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
          <span className="font-bold">✓✓</span>
          <span>{notification.channel || 'WhatsApp (mock)'}</span>
          <span>·</span>
          <span>{notification.deliveryStatus || 'mock-sent'}</span>
        </span>
        <span>{formatDateTime(notification.createdAt)}</span>
      </div>
    </div>
  );

  if (highlight) {
    return (
      <div className="mb-4 rounded-2xl border border-[#B7D7A2] bg-[#F4FBF0] p-3 animate-fade-up">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#356028] mb-2 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#4D7C0F]" />
          <span>WhatsApp Message Sent (Mock Preview)</span>
        </div>
        {bubble}
      </div>
    );
  }

  return bubble;
}
