import { WORKFLOW_STAGES } from '../constants/workflow';
import { DiyaIcon, LotusEmblem } from './SacredMotifs';

export default function WorkflowStepper({ currentStatus }) {
  const currentIndex = WORKFLOW_STAGES.indexOf(currentStatus);
  const progressPercent =
    currentIndex <= 0 ? 0 : (currentIndex / (WORKFLOW_STAGES.length - 1)) * 100;

  return (
    <div className="my-5" aria-label="Booking workflow stages">
      {/* Desktop Progress Track */}
      <div className="hidden md:block relative mb-4 px-8">
        <div className="h-1.5 w-full rounded-full bg-[var(--color-sandalwood-deep)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${progressPercent}%`,
              background:
                'linear-gradient(90deg, var(--color-gold), var(--color-saffron))',
            }}
          />
        </div>
      </div>

      {/* 4 Diya / Lotus Stage Nodes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {WORKFLOW_STAGES.map((stage, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div
              key={stage}
              className={`relative rounded-2xl p-3.5 border transition-all duration-300 flex items-center md:flex-col md:text-center gap-3 md:gap-2 ${
                isCurrent
                  ? 'bg-[#FFF5E9] border-[var(--color-saffron)] shadow-sm'
                  : isDone
                    ? 'bg-[var(--color-sage-soft)]/70 border-[#B6DDBB]'
                    : 'bg-[var(--color-sandalwood)]/60 border-[var(--color-border-sand)] opacity-80'
              }`}
            >
              <div
                className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition-all ${
                  isCurrent
                    ? 'bg-[var(--color-maroon)] text-[var(--color-gold-light)] diya-active-glow'
                    : isDone
                      ? 'bg-[var(--color-sage)] text-white'
                      : 'bg-[var(--color-sandalwood-deep)] text-[var(--color-ink-muted)]'
                }`}
              >
                {isDone ? (
                  <LotusEmblem className="w-5 h-5" />
                ) : (
                  <DiyaIcon lit={isCurrent} className="w-5 h-5" />
                )}
              </div>

              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider font-bold text-[var(--color-ink-muted)]">
                  Stage {idx + 1}
                </div>
                <div
                  className={`text-sm font-bold leading-snug ${
                    isCurrent
                      ? 'text-[var(--color-saffron)]'
                      : isDone
                        ? 'text-[var(--color-sage)]'
                        : 'text-[var(--color-maroon)]'
                  }`}
                >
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
