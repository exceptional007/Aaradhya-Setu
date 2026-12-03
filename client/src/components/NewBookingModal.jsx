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
import { LotusEmblem } from './SacredMotifs';

const INITIAL_FORM = {
  devoteeName: '',
  phone: '',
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
    setSubmitting(true);

    try {
      const payload = {
        devoteeName: form.devoteeName.trim(),
        phone: form.phone.trim(),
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
          <div className="fixed inset-0 bg-[#2A1008]/55 backdrop-blur-xs" />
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
            <DialogPanel className="w-full max-w-md jharokha-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border-sand)] bg-[var(--color-cream)]">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-[var(--color-maroon)] text-[var(--color-gold-light)] flex items-center justify-center">
                    <LotusEmblem className="w-4 h-4" />
                  </span>
                  <DialogTitle className="font-display text-lg font-bold text-[var(--color-maroon)]">
                    New Puja Booking
                  </DialogTitle>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="w-9 h-9 rounded-full border border-[var(--color-border-sand)] bg-white text-[var(--color-maroon)] hover:bg-[var(--color-sandalwood-deep)] flex items-center justify-center font-bold"
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="p-5 space-y-4">
                  {error && (
                    <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
                      {error}
                    </div>
                  )}

                  <div>
                    <label
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--color-ink-muted)] mb-1.5"
                      htmlFor="devoteeName"
                    >
                      Devotee Name
                    </label>
                    <input
                      id="devoteeName"
                      name="devoteeName"
                      className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-sand)] bg-white px-3.5 py-2 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-saffron)] focus:ring-2 focus:ring-[var(--color-gold)]/25"
                      placeholder="e.g. Aarav Sharma"
                      value={form.devoteeName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--color-ink-muted)] mb-1.5"
                      htmlFor="phone"
                    >
                      Phone
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-sand)] bg-white px-3.5 py-2 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-saffron)] focus:ring-2 focus:ring-[var(--color-gold)]/25"
                      placeholder="e.g. +91-9876543210"
                      value={form.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label
                      className="block text-xs font-bold uppercase tracking-wider text-[var(--color-ink-muted)] mb-1.5"
                      htmlFor="pujaName"
                    >
                      Puja Name
                    </label>
                    <input
                      id="pujaName"
                      name="pujaName"
                      className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-sand)] bg-white px-3.5 py-2 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-saffron)] focus:ring-2 focus:ring-[var(--color-gold)]/25"
                      placeholder="e.g. Rudrabhishek Puja"
                      value={form.pujaName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--color-ink-muted)] mb-1.5"
                        htmlFor="pujaDate"
                      >
                        Puja Date
                      </label>
                      <input
                        id="pujaDate"
                        name="pujaDate"
                        type="date"
                        className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-sand)] bg-white px-3.5 py-2 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-saffron)] focus:ring-2 focus:ring-[var(--color-gold)]/25"
                        value={form.pujaDate}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div>
                      <label
                        className="block text-xs font-bold uppercase tracking-wider text-[var(--color-ink-muted)] mb-1.5"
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
                        className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-sand)] bg-white px-3.5 py-2 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-saffron)] focus:ring-2 focus:ring-[var(--color-gold)]/25"
                        placeholder="e.g. 2100"
                        value={form.amount}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-[var(--color-border-sand)] bg-[var(--color-sandalwood)]/60">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className="min-h-[44px] px-5 rounded-full border-2 border-[var(--color-maroon)] bg-white text-[var(--color-maroon)] text-sm font-bold hover:bg-[var(--color-maroon)]/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[44px] px-6 btn-saffron text-sm"
                  >
                    {submitting ? 'Creating...' : 'Create Booking →'}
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
