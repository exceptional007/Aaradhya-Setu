import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import { NavLink, Outlet } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Bookings', end: true, icon: 'grid' },
  { to: '/notifications', label: 'Notifications', end: false, icon: 'bell' },
];

function LotusMark({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M16 5C13.8 9.5 13.5 13.5 16 17.5C18.5 13.5 18.2 9.5 16 5Z" fill="currentColor" />
      <path
        d="M16 17.5C12 14.8 8.8 11.2 8 7.5C7.2 12 9.2 16.5 13.2 19"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M16 17.5C20 14.8 23.2 11.2 24 7.5C24.8 12 22.8 16.5 18.8 19"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M7 20.5C10.5 20.5 13.8 22 16 24.2C18.2 22 21.5 20.5 25 20.5C22.8 24 19.2 26 16 26C12.8 26 9.2 24 7 20.5Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
    </svg>
  );
}

function NavIcon({ name, active }) {
  const color = active ? 'text-[var(--accent-gold)]' : 'text-[var(--text-sidebar-muted)]';
  if (name === 'bell') {
    return (
      <svg className={`w-4 h-4 ${color}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2a2 2 0 01-.6 1.4L4 17h5m6 0a3 3 0 11-6 0"
        />
      </svg>
    );
  }
  return (
    <svg className={`w-4 h-4 ${color}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export default function Layout() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col lg:flex-row">
      {/* Desktop Deep Espresso Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:p-4">
        <div className="bg-[var(--bg-sidebar)] text-[var(--text-on-dark)] rounded-[26px] p-5 flex flex-col justify-between h-[calc(100vh-2rem)] sticky top-4">
          <div>
            <NavLink to="/" className="flex flex-col items-center text-center px-2 pt-2 pb-5 mb-5 border-b border-white/10">
              <span className="w-11 h-11 rounded-full bg-[#3A2215] border border-[var(--accent-gold)]/40 text-[var(--accent-gold)] flex items-center justify-center mb-2">
                <LotusMark className="w-6 h-6" />
              </span>
              <span className="font-serif-display text-lg font-bold tracking-tight text-[var(--text-on-dark)]">
                Aaradhya Setu
              </span>
              <span className="font-devanagari text-xs text-[var(--accent-gold)] mt-0.5">
                आराध्य सेतु
              </span>
            </NavLink>

            <nav className="space-y-1.5" aria-label="Sidebar navigation">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-sidebar-active)] text-white'
                        : 'text-[var(--text-sidebar-muted)] hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <NavIcon name={item.icon} active={isActive} />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="px-3.5 py-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="text-xs font-semibold text-[var(--text-on-dark)]">
              Booking Workflow
            </div>
            <div className="text-[11px] text-[var(--text-sidebar-muted)] mt-0.5">
              4-stage tracking &amp; WhatsApp log
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header + Hamburger Drawer (< lg) */}
      <Disclosure
        as="header"
        className="lg:hidden sticky top-0 z-30 bg-[var(--bg-canvas)]/95 backdrop-blur-md border-b border-[var(--border-subtle)]"
      >
        {({ open }) => (
          <>
            <div className="px-4 h-16 flex items-center justify-between">
              <NavLink to="/" className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[var(--bg-sidebar)] text-[var(--accent-gold)] flex items-center justify-center">
                  <LotusMark className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-serif-display font-bold text-base leading-tight text-[var(--text-primary)]">
                    Aaradhya Setu
                  </div>
                  <div className="font-devanagari text-[11px] leading-none text-[var(--text-muted)]">
                    आराध्य सेतु
                  </div>
                </div>
              </NavLink>

              <DisclosureButton
                className="w-11 h-11 rounded-full bg-[var(--bg-sidebar)] text-[var(--text-on-dark)] flex items-center justify-center"
                aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              >
                {open ? (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                )}
              </DisclosureButton>
            </div>

            <DisclosurePanel className="bg-[var(--bg-sidebar)] text-white px-4 py-3 space-y-1.5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-sidebar-active)] text-[var(--accent-gold)]'
                        : 'text-[var(--text-sidebar-muted)] hover:text-white'
                    }`
                  }
                >
                  <DisclosureButton as="span" className="block w-full text-left">
                    {item.label}
                  </DisclosureButton>
                </NavLink>
              ))}
            </DisclosurePanel>
          </>
        )}
      </Disclosure>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
