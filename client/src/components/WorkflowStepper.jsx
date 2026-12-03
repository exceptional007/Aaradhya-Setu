import { WORKFLOW_STAGES } from '../constants/workflow';

export default function WorkflowStepper({ currentStatus }) {
  const currentIndex = WORKFLOW_STAGES.indexOf(currentStatus);
  const progressPercent =
    currentIndex <= 0 ? 0 : (currentIndex / (WORKFLOW_STAGES.length - 1)) * 100;

  return (
    <div className="my-5" aria-label="Booking workflow stages">
      <div className="hidden md:block mb-4 px-6">
        <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${progressPercent}%`,
              background:
                'linear-gradient(90deg, var(--accent-amber), var(--accent-gold))',
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {WORKFLOW_STAGES.map((stage, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div
              key={stage}
              className={`rounded-2xl p-3.5 border transition-all duration-200 flex items-center md:flex-col md:text-center gap-3 md:gap-2 ${
                isCurrent
                  ? 'bg-[#FFF5DF] border-[var(--accent-amber)] shadow-xs'
                  : isDone
                    ? 'bg-[var(--accent-sage)]/70 border-[#B7D7A2]'
                    : 'bg-[var(--bg-surface)] border-transparent opacity-80'
              }`}
            >
              <div
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
                  isCurrent
                    ? 'bg-[var(--accent-amber)] text-white'
                    : isDone
                      ? 'bg-[var(--accent-sage-ink)] text-white'
                      : 'bg-white text-[var(--text-muted)]'
                }`}
              >
                {isDone ? '✓' : idx + 1}
              </div>

              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--text-muted)]">
                  Step {idx + 1}
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)] leading-snug">
                  {stage}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
