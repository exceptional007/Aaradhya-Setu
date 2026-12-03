const STATUS_STYLES = {
  'Booking Confirmed':
    'bg-[#FFF3E6] text-[#A63F1A] border-[#F6C8A0]',
  'Puja Started':
    'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
  'Puja Completed':
    'bg-[#F3E8FF] text-[#6B21A8] border-[#D8B4FE]',
  'Video Available':
    'bg-[var(--color-sage-soft)] text-[var(--color-sage)] border-[#B6DDBB]',
};

export default function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] ||
    'bg-[var(--color-sandalwood-deep)] text-[var(--color-maroon)] border-[var(--color-border-sand)]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  );
}
