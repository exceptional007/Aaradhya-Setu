import { formatDateTime } from '../constants/workflow';

export default function WhatsAppBubble({ notification, highlight = false }) {
  if (!notification) return null;

  const bubble = (
    <div
      className={`rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed border ${
        highlight
          ? 'bg-[#DCF8C6] border-[#9ED977] text-[#1B3B1A]'
          : 'bg-white border-[var(--border-subtle)] text-[var(--text-primary)]'
      }`}
      style={{ overflowWrap: 'anywhere' }}
    >
      <p className="m-0">{notification.message}</p>
      <div
        className={`mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium ${
          highlight ? 'text-[#356028]' : 'text-[var(--text-muted)]'
        }`}
      >
        <span className="inline-flex items-center gap-1">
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
      <div className="mb-4 rounded-2xl border border-[#B7D7A2] bg-[#EFFAE6] p-3.5 animate-fade-up">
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
