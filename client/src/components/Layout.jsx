import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import { NavLink, Outlet } from 'react-router-dom';
import { LotusEmblem } from './SacredMotifs';

const NAV_ITEMS = [
  { to: '/', label: 'Bookings', end: true },
  { to: '/notifications', label: 'Notifications', end: false },
];

export default function Layout() {
  return (
    <div className="min-h-screen w-full bg-[#fff7ed] relative flex flex-col">
      {/* Peachy Sunrise Glow Background */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(180deg, 
              rgba(255,247,237,1) 0%, 
              rgba(255,237,213,0.8) 25%, 
              rgba(254,215,170,0.6) 50%, 
              rgba(251,146,60,0.4) 75%, 
              rgba(249,115,22,0.3) 100%
            ),
            radial-gradient(circle at 20% 80%, rgba(255,255,255,0.6) 0%, transparent 40%),
            radial-gradient(circle at 80% 20%, rgba(254,215,170,0.5) 0%, transparent 50%),
            radial-gradient(circle at 60% 60%, rgba(252,165,165,0.3) 0%, transparent 45%)
          `,
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col">
        {/* Sacred temple ticker strip */}
      <div className="bg-[var(--color-maroon)] text-[var(--color-ivory)] text-xs py-1.5 px-4 text-center tracking-wide">
        <span className="font-devanagari text-[var(--color-gold-light)]">शुभ संकल्प</span>
        <span className="mx-2 text-[var(--color-gold)]">◆</span>
        <span>Vedic Puja Workflow &amp; Devotee Updates</span>
        <span className="mx-2 text-[var(--color-gold)] hidden sm:inline">◆</span>
        <span className="hidden sm:inline font-devanagari text-[var(--color-gold-light)]">
          हर पूजा में पावन जुड़ाव
        </span>
      </div>

      {/* Sticky Headless UI Navbar with mobile hamburger */}
      <Disclosure
        as="header"
        className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[var(--color-border-sand)] shadow-sm"
      >
        {({ open }) => (
          <>
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="flex items-center justify-between h-16 sm:h-20">
                <NavLink to="/" className="flex items-center gap-3 group">
                  <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[var(--color-maroon)] text-[var(--color-gold-light)] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <LotusEmblem className="w-6 h-6" />
                  </span>
                  <div className="leading-tight">
                    <div className="font-display text-base sm:text-lg font-bold text-[var(--color-maroon)] tracking-tight">
                      Aaradhya Setu
                    </div>
                    <div className="font-devanagari text-xs text-[var(--color-saffron)] font-medium">
                      आराध्य सेतु · Admin
                    </div>
                  </div>
                </NavLink>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-2" aria-label="Main navigation">
                  {NAV_ITEMS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                          isActive
                            ? 'bg-[var(--color-saffron)] text-white shadow-sm'
                            : 'text-[var(--color-maroon)] hover:bg-[var(--color-sandalwood-deep)]'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </nav>

                {/* Mobile Hamburger Button */}
                <div className="md:hidden">
                  <DisclosureButton
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[var(--color-border-sand)] bg-[var(--color-ivory)] text-[var(--color-maroon)] hover:bg-[var(--color-sandalwood-deep)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)]"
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
              </div>
            </div>

            {/* Mobile Dropdown Panel */}
            <DisclosurePanel className="md:hidden border-t border-[var(--color-border-sand)] bg-[var(--color-ivory)] px-4 py-3 space-y-1.5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[var(--color-saffron)] text-white'
                        : 'text-[var(--color-maroon)] hover:bg-[var(--color-sandalwood-deep)]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <DisclosureButton as="span" className="block w-full text-left">
                      {item.label} {isActive ? '◆' : ''}
                    </DisclosureButton>
                  )}
                </NavLink>
              ))}
            </DisclosurePanel>
          </>
        )}
      </Disclosure>

      <main className="flex-1 py-6 sm:py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Outlet />
        </div>
      </main>
      </div>
    </div>
  );
}
