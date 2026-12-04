import { Fragment } from 'react';
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Transition,
} from '@headlessui/react';

export default function FilterSelect({
  value,
  onChange,
  options,
  ariaLabel,
  icon = null,
}) {
  const selected = options.find((opt) => opt.value === value) || options[0];

  return (
    <Listbox value={value} onChange={onChange}>
      {({ open }) => (
        <div className="relative">
          <ListboxButton
            aria-label={ariaLabel}
            className="w-full h-11 rounded-xl border border-[var(--border-subtle)] bg-white hover:bg-[var(--bg-surface)]/50 px-3.5 flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors focus:outline-none focus:border-[var(--accent-amber)]"
          >
            <span className="flex items-center gap-2 truncate">
              {icon && <span className="text-[var(--text-muted)] shrink-0">{icon}</span>}
              <span className="truncate">{selected?.label}</span>
            </span>
            <svg
              className={`w-3.5 h-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-150 ${
                open ? 'rotate-180' : ''
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
            </svg>
          </ListboxButton>

          <Transition
            as={Fragment}
            enter="transition ease-out duration-120"
            enterFrom="opacity-0 scale-95 -translate-y-1"
            enterTo="opacity-100 scale-100 translate-y-0"
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100 scale-100 translate-y-0"
            leaveTo="opacity-0 scale-95 -translate-y-1"
          >
            <ListboxOptions className="absolute right-0 mt-2 min-w-full w-52 origin-top-right rounded-2xl bg-white border border-[var(--border-subtle)] shadow-xl p-1.5 z-40 focus:outline-none">
              {options.map((opt) => (
                <ListboxOption
                  key={opt.value}
                  value={opt.value}
                  className="group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-[var(--text-primary)] cursor-pointer select-none transition-colors data-[focus]:bg-[var(--bg-surface)] data-[selected]:bg-[#FFF5DF]"
                >
                  {({ selected: isSelected }) => (
                    <>
                      <span className="flex items-center gap-2 truncate">
                        {opt.dot && (
                          <span className={`w-2 h-2 rounded-full shrink-0 ${opt.dot}`} />
                        )}
                        <span className="truncate">{opt.label}</span>
                      </span>
                      {isSelected && (
                        <span className="text-[var(--accent-amber)] font-bold shrink-0">
                          ✓
                        </span>
                      )}
                    </>
                  )}
                </ListboxOption>
              ))}
            </ListboxOptions>
          </Transition>
        </div>
      )}
    </Listbox>
  );
}
