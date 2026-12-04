import { Fragment } from 'react';
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Transition,
} from '@headlessui/react';

export const COUNTRY_CODES = [
  { code: '+91', flag: '🇮🇳', name: 'India' },
  { code: '+1', flag: '🇺🇸', name: 'United States' },
  { code: '+44', flag: '🇬🇧', name: 'United Kingdom' },
  { code: '+971', flag: '🇦🇪', name: 'UAE' },
  { code: '+61', flag: '🇦🇺', name: 'Australia' },
  { code: '+65', flag: '🇸🇬', name: 'Singapore' },
  { code: '+49', flag: '🇩🇪', name: 'Germany' },
];

export default function PhoneInput({
  id,
  countryCode,
  onCountryCodeChange,
  digits,
  onDigitsChange,
}) {
  const selected =
    COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  function handleDigitsInput(e) {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 10);
    onDigitsChange(cleaned);
  }

  return (
    <div className="flex items-stretch gap-2">
      {/* Country Code Selector */}
      <Listbox value={countryCode} onChange={onCountryCodeChange}>
        {({ open }) => (
          <div className="relative shrink-0">
            <ListboxButton
              type="button"
              aria-label="Country code"
              className="min-h-[44px] rounded-2xl border border-[var(--border-subtle)] bg-white hover:bg-[var(--bg-surface)]/50 px-3 flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-amber)] focus:ring-2 focus:ring-[var(--accent-gold)]/35"
            >
              <span className="text-base leading-none">{selected.flag}</span>
              <span>{selected.code}</span>
              <svg
                className={`w-3 h-3 text-[var(--text-muted)] transition-transform ${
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
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="transition ease-in duration-100"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <ListboxOptions
                anchor="bottom start"
                className="z-50 w-52 rounded-2xl bg-white border border-[var(--border-subtle)] shadow-xl p-1.5 [--anchor-gap:6px] focus:outline-none"
              >
                {COUNTRY_CODES.map((c) => (
                  <ListboxOption
                    key={`${c.name}-${c.code}`}
                    value={c.code}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-primary)] cursor-pointer select-none data-[focus]:bg-[var(--bg-surface)] data-[selected]:bg-[#FFF5DF]"
                  >
                    {({ selected: isSelected }) => (
                      <>
                        <span className="flex items-center gap-2 truncate">
                          <span className="text-base leading-none">{c.flag}</span>
                          <span className="truncate">{c.name}</span>
                        </span>
                        <span className="text-[var(--text-muted)] font-bold shrink-0">
                          {c.code} {isSelected ? '✓' : ''}
                        </span>
                      </>
                    )}
                  </ListboxOption>
                ))}
              </ListboxOptions>
            </Transition>
          </div>
        )}
      </Listbox>

      {/* 10-Digit Phone Number Input */}
      <input
        id={id}
        name="phone"
        type="tel"
        inputMode="numeric"
        maxLength={10}
        className="w-full min-h-[44px] rounded-2xl border border-[var(--border-subtle)] bg-white px-4 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-amber)] focus:ring-2 focus:ring-[var(--accent-gold)]/35"
        placeholder="10-digit mobile number"
        value={digits}
        onChange={handleDigitsInput}
        required
      />
    </div>
  );
}
