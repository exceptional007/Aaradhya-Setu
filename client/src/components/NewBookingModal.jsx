import { Fragment, useState } from 'react';
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from '@headlessui/react';
import { createBooking } from '../api';
import { useToast } from '../context/ToastContext';
import DatePicker from './DatePicker';
import PhoneInput from './PhoneInput';

const INITIAL_FORM = {
  devoteeName: '',
  countryCode: '+91',
  phoneDigits: '',
  pujaName: '',
  pujaDate: '',
  amount: '',
};

export default function NewBookingModal({ isOpen, onClose, onCreated }) {
  const { showToast } = useToast();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!/^\d{10}$/.test(form.phoneDigits)) {
      const msg = 'Please enter a valid 10-digit phone number.';
      setError(msg);
      showToast(msg, 'error');
      return;
    }

    if (!form.pujaDate) {
      const msg = 'Please select a Puja date.';
      setError(msg);
      showToast(msg, 'error');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        devoteeName: form.devoteeName.trim(),
        phone: `${form.countryCode}-${form.phoneDigits}`,
        pujaName: form.pujaName.trim(),
        pujaDate: form.pujaDate,
        amount: Number(form.amount),
      };
      const data = await createBooking(payload);
      showToast(
        `Booking ${data.booking.bookingId} created & WhatsApp confirmation sent`,
        'success'
      );
      setForm(INITIAL_FORM);
      onCreated(data.booking);
      onClose();
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={() => !submitting && onClose()}>
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-[#241710]/50 backdrop-blur-xs" />
        </TransitionChild>

        <div className="fixed inset-0 overflow-y-auto p-4 flex items-center justify-center">
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <DialogPanel className="w-full max-w-md bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-3xl shadow-xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-amber)]" />
                  <DialogTitle className="font-serif-display text-lg font-bold text-[var(--text-primary)]">
                    New Puja Booking
                  </DialogTitle>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] inline-flex items-center justify-center transition-colors shrink-0"
                  aria-label="Close modal"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="p-6 space-y-4">
                  {error && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
                      {error}
                    </div>
                  )}

                  <div>
                    <label
                      className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      htmlFor="devoteeName"
                    >
                      Devotee Name
                    </label>
                    <input
                      id="devoteeName"
                      name="devoteeName"
                      className="w-full min-h-[44px] rounded-2xl border border-[var(--border-subtle)] bg-white px-4 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-amber)] focus:ring-2 focus:ring-[var(--accent-gold)]/35"
                      placeholder="e.g. Aarav Sharma"
                      value={form.devoteeName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label
                      className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      htmlFor="phone"
                    >
                      Phone
                    </label>
                    <PhoneInput
                      id="phone"
                      countryCode={form.countryCode}
                      onCountryCodeChange={(code) =>
                        setForm((prev) => ({ ...prev, countryCode: code }))
                      }
                      digits={form.phoneDigits}
                      onDigitsChange={(digits) =>
                        setForm((prev) => ({ ...prev, phoneDigits: digits }))
                      }
                    />
                  </div>

                  <div>
                    <label
                      className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                      htmlFor="pujaName"
                    >
                      Puja Name
                    </label>
                    <input
                      id="pujaName"
                      name="pujaName"
                      className="w-full min-h-[44px] rounded-2xl border border-[var(--border-subtle)] bg-white px-4 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-amber)] focus:ring-2 focus:ring-[var(--accent-gold)]/35"
                      placeholder="e.g. Rudrabhishek Puja"
                      value={form.pujaName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                        htmlFor="pujaDate"
                      >
                        Puja Date
                      </label>
                      <DatePicker
                        id="pujaDate"
                        value={form.pujaDate}
                        onChange={(iso) =>
                          setForm((prev) => ({ ...prev, pujaDate: iso }))
                        }
                      />
                    </div>

                    <div>
                      <label
                        className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                        htmlFor="amount"
                      >
                        Amount (INR)
                      </label>
                      <input
                        id="amount"
                        name="amount"
                        type="number"
                        min="0"
                        step="1"
                        className="w-full min-h-[44px] rounded-2xl border border-[var(--border-subtle)] bg-white px-4 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-amber)] focus:ring-2 focus:ring-[var(--accent-gold)]/35"
                        placeholder="e.g. 2100"
                        value={form.amount}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 px-6 py-4 bg-white border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className="h-11 px-5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-semibold hover:bg-[var(--bg-surface-hover)] inline-flex items-center justify-center transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-11 px-6 btn-ink text-sm inline-flex items-center justify-center"
                  >
                    {submitting ? 'Creating...' : 'Create Booking'}
                  </button>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
