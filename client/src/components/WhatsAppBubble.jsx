import { formatDateTime } from '../constants/workflow';

export default function WhatsAppBubble({ notification, highlight = false }) {
  if (!notification) return null;

  const bubble = (
    <div
      className="relative rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed border shadow-xs"
      style={{
        background: 'linear-gradient(135deg, #FFF7EB 0%, #FFEED6 100%)',
        borderColor: 'var(--color-gold)',
        color: 'var(--color-maroon)',
        overflowWrap: 'anywhere',
      }}
    >
      <p className="m-0">{notification.message}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[var(--color-ink-muted)]">
        <span className="inline-flex items-center gap-1">
          <span className="text-[var(--color-saffron)] font-bold">✓✓</span>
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
      <div className="mb-4 rounded-2xl border border-[var(--color-gold)] bg-[#FFF9F0] p-3.5 animate-fade-up">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-saffron)] mb-2 flex items-center gap-1.5">
          <span>◆</span>
          <span>WhatsApp Message Sent (Mock Preview)</span>
        </div>
        {bubble}
      </div>
    );
  }

  return bubble;
}
