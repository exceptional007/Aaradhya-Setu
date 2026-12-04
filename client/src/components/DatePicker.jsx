import { Fragment, useMemo, useState } from 'react';
import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from '@headlessui/react';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function toIsoDate(year, month, day) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function formatDisplayDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return '';
  return `${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}-${y}`;
}

export default function DatePicker({ id, value, onChange }) {
  const initialDate = useMemo(() => {
    if (value) {
      const parsed = new Date(`${value}T00:00:00`);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }, [value]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const todayIso = useMemo(() => {
    const now = new Date();
    return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const calendarDays = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];
    for (let i = firstDayOfWeek - 1; i >= 0; i -= 1) {
      cells.push({
        day: prevMonthDays - i,
        inMonth: false,
        iso: null,
      });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({
        day: d,
        inMonth: true,
        iso: toIsoDate(viewYear, viewMonth, d),
      });
    }
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d += 1) {
      cells.push({
        day: d,
        inMonth: false,
        iso: null,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  return (
    <Popover className="relative">
      {({ close }) => (
        <>
          <PopoverButton
            id={id}
            type="button"
            className="w-full min-h-[44px] rounded-2xl border border-[var(--border-subtle)] bg-white px-4 py-2 text-sm flex items-center justify-between gap-2 text-left focus:outline-none focus:border-[var(--accent-amber)] focus:ring-2 focus:ring-[var(--accent-gold)]/35"
          >
            <span className={value ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-muted)]'}>
              {value ? formatDisplayDate(value) : 'dd-mm-yyyy'}
            </span>
            <svg
              className="w-4 h-4 text-[var(--text-muted)] shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </PopoverButton>

          <Transition
            as={Fragment}
            enter="transition ease-out duration-150"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <PopoverPanel
              anchor="top start"
              className="z-50 w-72 rounded-2xl bg-white border border-[var(--border-subtle)] shadow-2xl p-3.5 [--anchor-gap:8px] focus:outline-none"
            >
              {/* Month & Year Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="font-bold text-sm text-[var(--text-primary)]">
                  {MONTHS[viewMonth]} {viewYear}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={prevMonth}
                    className="w-7 h-7 rounded-full hover:bg-[var(--bg-surface)] text-[var(--text-primary)] flex items-center justify-center text-xs font-bold"
                    aria-label="Previous month"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={nextMonth}
                    className="w-7 h-7 rounded-full hover:bg-[var(--bg-surface)] text-[var(--text-primary)] flex items-center justify-center text-xs font-bold"
                    aria-label="Next month"
                  >
                    ›
                  </button>
                </div>
              </div>

              {/* Weekday Labels */}
              <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-[var(--text-muted)] mb-1.5">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="py-1">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 text-center text-xs">
                {calendarDays.map((cell, idx) => {
                  if (!cell.inMonth) {
                    return (
                      <span
                        key={`out-${idx}`}
                        className="h-8 flex items-center justify-center text-[var(--text-muted)]/35 select-none"
                      >
                        {cell.day}
                      </span>
                    );
                  }

                  const isSelected = cell.iso === value;
                  const isToday = cell.iso === todayIso;

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => {
                        onChange(cell.iso);
                        close();
                      }}
                      className={`h-8 w-8 mx-auto rounded-full flex items-center justify-center font-semibold transition-colors ${
                        isSelected
                          ? 'bg-[var(--text-primary)] text-white shadow-xs'
                          : isToday
                            ? 'bg-[#FFF5DF] text-[#C5532F] border border-[var(--accent-amber)]'
                            : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>

              {/* Footer Actions */}
              <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    close();
                  }}
                  className="px-2.5 py-1 rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface)]"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setViewYear(now.getFullYear());
                    setViewMonth(now.getMonth());
                    onChange(todayIso);
                    close();
                  }}
                  className="px-3 py-1 rounded-full bg-[#FCEFE2] text-[#C5532F] hover:bg-[#FDE2C8]"
                >
                  Today
                </button>
              </div>
            </PopoverPanel>
          </Transition>
        </>
      )}
    </Popover>
  );
}
