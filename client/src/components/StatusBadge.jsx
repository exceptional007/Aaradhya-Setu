const STATUS_STYLES = {
  'Booking Confirmed': {
    pill: 'bg-[#EDE9FE] text-[#5B21B6]',
    dot: 'bg-[#7C3AED]',
  },
  'Puja Started': {
    pill: 'bg-[#FEF3C7] text-[#92400E]',
    dot: 'bg-[#E88B28]',
  },
  'Puja Completed': {
    pill: 'bg-[#FADCE4] text-[#831843]',
    dot: 'bg-[#DB2777]',
  },
  'Video Available': {
    pill: 'bg-[#D9ECCB] text-[#356028]',
    dot: 'bg-[#4D7C0F]',
  },
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || {
    pill: 'bg-[var(--bg-surface)] text-[var(--text-primary)]',
    dot: 'bg-[var(--text-muted)]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${style.pill}`}
    >
      <span className={`w-2 h-2 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
