const STATUS_STYLES = {
  'Booking Confirmed': {
    pill: 'bg-[#EDE9FE] text-[#5B21B6]',
  },
  'Puja Started': {
    pill: 'bg-[#FEF3C7] text-[#9A3412]',
  },
  'Puja Completed': {
    pill: 'bg-[#FADCE4] text-[#9D174D]',
  },
  'Video Available': {
    pill: 'bg-[#D9ECCB] text-[#1E5622]',
  },
};

function StatusIcon({ status }) {
  if (status === 'Video Available') {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M4 7a2 2 0 012-2h9a2 2 0 012 2v2.4l3.3-2.2A1 1 0 0122 8v8a1 1 0 01-1.7.8L17 14.6V17a2 2 0 01-2 2H6a2 2 0 01-2-2V7z" />
      </svg>
    );
  }
  if (status === 'Puja Started') {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fillOpacity="0.2" />
        <polygon points="10,8 16,12 10,16" />
      </svg>
    );
  }
  if (status === 'Puja Completed') {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12.5l2.3 2.3 4.7-4.8" />
      </svg>
    );
  }
  return (
    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path strokeLinecap="round" d="M16 3v4M8 3v4M4 10h16" />
    </svg>
  );
}

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || {
    pill: 'bg-[var(--bg-surface)] text-[var(--text-primary)]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${style.pill}`}
    >
      <StatusIcon status={status} />
      {status}
    </span>
  );
}
