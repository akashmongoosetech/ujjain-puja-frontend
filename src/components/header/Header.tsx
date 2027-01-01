import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Car,
  ChevronDown,
  Compass,
  Menu,
  MessageCircle,
  Route,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LOCAL_TAXI_LIST } from '../../data/travelContent';
import { SITE_CONFIG } from '../../data/images';
import { buildWhatsAppLink } from '../../utils/format';
import { useUserAuth } from '../../auth/UserAuthContext';
import { useDataStore } from '../../context/DataStoreContext';

type DesktopMenuKey = 'pujas' | 'services' | 'explore' | null;
type MobileSectionKey = 'pujas' | 'services' | 'explore' | null;

const EXPLORE_LINKS = [
  { label: 'About Us', to: '/about', description: 'Our heritage and Vedic pandit lineage' },
  { label: 'Gallery', to: '/gallery', description: 'Ceremonies, ghats, and temple moments' },
  { label: 'Knowledge Blog', to: '/blog', description: 'Guides on rituals, doshas, and muhurat' },
  { label: 'Testimonials', to: '/testimonials', description: 'Experiences shared by devotee families' },
  { label: 'FAQs', to: '/faqs', description: 'Answers to common booking questions' },
] as const;

export function Header() {
  const { isAuthenticated: isUserSignedIn } = useUserAuth();
  const prefersReducedMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<DesktopMenuKey>(null);
  const [mobileSection, setMobileSection] = useState<MobileSectionKey>('services');
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const navRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const { pujas } = useDataStore();
  const popularPujas = useMemo(
    () => [...pujas].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0)).slice(0, 6),
    [pujas]
  );

  const pujasActive =
    location.pathname.startsWith('/pujas') ||
    location.pathname.startsWith('/puja/') ||
    location.pathname.startsWith('/puja-categories');
  const servicesActive =
    location.pathname.startsWith('/kundli-making') ||
    location.pathname.startsWith('/taxi-booking') ||
    location.pathname.startsWith('/cab-booking');
  const exploreActive =
    location.pathname === '/about' ||
    location.pathname.startsWith('/gallery') ||
    location.pathname.startsWith('/blog') ||
    location.pathname === '/testimonials' ||
    location.pathname === '/faqs';

  // Close menus automatically on navigation
  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [location.pathname, location.search]);

  // Smooth rAF-throttled scroll elevation & progress transition
  useEffect(() => {
    let rafId: number | null = null;

    const updateScrollState = () => {
      rafId = null;
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 12 : y > 24));
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const nextProgress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      setScrollProgress(nextProgress);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [location.pathname]);

  // Lock background scrolling when mobile menu is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const topLinkClass = (isActive: boolean) =>
    `relative inline-flex items-center gap-1 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
      isActive ? 'text-[#701F27]' : 'text-[#35251D] hover:text-[#E87516]'
    } after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[2px] after:rounded-full after:transition-transform after:duration-200 ${
      isActive
        ? 'after:bg-[#E87516] after:scale-x-100'
        : 'after:bg-[#E87516] after:scale-x-0 hover:after:scale-x-100'
    }`;

  const whatsappUrl = buildWhatsAppLink(
    'Namaste, I would like information about booking a traditional puja or travel service in Ujjain.'
  );

  const toggleMenu = (key: Exclude<DesktopMenuKey, null>) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  return (
    <>
    <header
      data-scrolled={scrolled ? 'true' : 'false'}
      className={`sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color,backdrop-filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        scrolled
          ? 'bg-[#FFF9F0]/90 backdrop-blur-lg border-[#D8C5A8]/85 shadow-[0_12px_32px_-16px_rgba(53,37,29,0.28)]'
          : 'bg-[#FFF9F0] backdrop-blur-none border-[#E8D9C3]/60 shadow-none'
      }`}
    >
      <div
        aria-hidden="true"
        className={`absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#701F27] via-[#E87516] to-[#D4A64A] pointer-events-none transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transform: `scaleX(${scrollProgress})` }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Single clean display wordmark */}
        <Link
          to="/"
          className={`font-display text-[22px] sm:text-2xl font-bold tracking-tight text-[#701F27] whitespace-nowrap shrink-0 hover:text-[#54151B] origin-left transition-[transform,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            scrolled ? 'scale-[0.94]' : 'scale-100'
          }`}
        >
          {SITE_CONFIG.brandName}
        </Link>

        {/* Zone 2: Spacious, calm 5-item primary navigation with structured dropdowns */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-8"
        >
          <NavLink to="/" end className={({ isActive }) => topLinkClass(isActive)}>
            Home
          </NavLink>

          {/* Pujas Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('pujas')}
              aria-expanded={openMenu === 'pujas'}
              aria-haspopup="menu"
              className={topLinkClass(pujasActive || openMenu === 'pujas')}
            >
              Pujas
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  openMenu === 'pujas' ? 'rotate-180 text-[#E87516]' : 'text-[#665045]'
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openMenu === 'pujas' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  role="menu"
                  aria-label="Pujas menu"
                  className="absolute left-0 top-full mt-3 w-[310px] bg-white border border-[#E8D9C3] rounded-2xl shadow-[0_18px_40px_-16px_rgba(53,37,29,0.28)] overflow-hidden z-50"
                >
                  <div className="px-4 py-3 bg-[#FAF4E9] border-b border-[#E8D9C3]/80 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#701F27]">Popular Pujas</span>
                    <Link
                      to="/pujas"
                      role="menuitem"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#E87516] hover:underline whitespace-nowrap"
                    >
                      All {pujas.length} pujas
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="py-1.5 max-h-[320px] overflow-y-auto">
                    {popularPujas.map((puja) => (
                      <Link
                        key={puja.slug}
                        to={`/pujas/${puja.slug}`}
                        role="menuitem"
                        className="block px-4 py-2 text-sm text-[#35251D] hover:bg-[#FFF9F0] hover:text-[#701F27] transition-colors"
                      >
                        {puja.name}
                      </Link>
                    ))}
                  </div>
                  <div className="px-4 py-2.5 border-t border-[#E8D9C3]/80 bg-[#FFFDF9] flex items-center justify-between text-xs">
                    <Link
                      to="/puja-categories"
                      role="menuitem"
                      className="font-semibold text-[#701F27] hover:text-[#E87516] transition-colors"
                    >
                      Browse by Category →
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Services Dropdown (Kundli + Local Taxi + Long-Distance Cab) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('services')}
              aria-expanded={openMenu === 'services'}
              aria-haspopup="menu"
              className={topLinkClass(servicesActive || openMenu === 'services')}
            >
              Services
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  openMenu === 'services' ? 'rotate-180 text-[#E87516]' : 'text-[#665045]'
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openMenu === 'services' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  role="menu"
                  aria-label="Services menu"
                  className="absolute left-0 top-full mt-3 w-[340px] bg-white border border-[#E8D9C3] rounded-2xl shadow-[0_18px_40px_-16px_rgba(53,37,29,0.28)] overflow-hidden z-50"
                >
                  <div className="p-2 space-y-1">
                    <Link
                      to="/kundli-making"
                      role="menuitem"
                      className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-[#FFF9F0] transition-colors group"
                    >
                      <span className="w-8 h-8 rounded-lg bg-[#FBF2E4] border border-[#E8D9C3] flex items-center justify-center shrink-0 mt-0.5">
                        <Compass className="w-4 h-4 text-[#701F27]" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-[#35251D] group-hover:text-[#701F27]">
                          Kundli Making
                        </span>
                        <span className="block text-xs text-[#665045] mt-0.5">
                          Personalized Vedic Janam Kundli report
                        </span>
                      </span>
                    </Link>

                    <Link
                      to="/taxi-booking"
                      role="menuitem"
                      className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-[#FFF9F0] transition-colors group"
                    >
                      <span className="w-8 h-8 rounded-lg bg-[#FBF2E4] border border-[#E8D9C3] flex items-center justify-center shrink-0 mt-0.5">
                        <Car className="w-4 h-4 text-[#701F27]" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-[#35251D] group-hover:text-[#701F27]">
                          Taxi &amp; Cab Booking
                        </span>
                        <span className="block text-xs text-[#665045] mt-0.5">
                          Local temple darshan &amp; sightseeing tours
                        </span>
                      </span>
                    </Link>

                    <Link
                      to="/cab-booking"
                      role="menuitem"
                      className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-[#FFF9F0] transition-colors group"
                    >
                      <span className="w-8 h-8 rounded-lg bg-[#FBF2E4] border border-[#E8D9C3] flex items-center justify-center shrink-0 mt-0.5">
                        <Route className="w-4 h-4 text-[#E87516]" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-[#35251D] group-hover:text-[#701F27]">
                          Long-Distance Cab
                        </span>
                        <span className="block text-xs text-[#665045] mt-0.5">
                          Intercity transfers across Ujjain, Indore &amp; more
                        </span>
                      </span>
                    </Link>
                  </div>

                  <div className="px-4 py-3 bg-[#FAF4E9] border-t border-[#E8D9C3]/80">
                    <p className="text-[11px] font-semibold text-[#701F27] mb-2">
                      Local Darshan Circuits
                    </p>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                      {LOCAL_TAXI_LIST.map((dest) => (
                        <Link
                          key={dest.serviceType}
                          to={dest.route}
                          role="menuitem"
                          className="text-xs text-[#4F3B31] hover:text-[#E87516] transition-colors whitespace-nowrap truncate"
                        >
                          {dest.shortTitle}
                        </Link>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Explore Dropdown (About, Gallery, Blog, Testimonials, FAQs) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('explore')}
              aria-expanded={openMenu === 'explore'}
              aria-haspopup="menu"
              className={topLinkClass(exploreActive || openMenu === 'explore')}
            >
              Explore
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  openMenu === 'explore' ? 'rotate-180 text-[#E87516]' : 'text-[#665045]'
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openMenu === 'explore' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  role="menu"
                  aria-label="Explore menu"
                  className="absolute right-0 top-full mt-3 w-72 bg-white border border-[#E8D9C3] rounded-2xl shadow-[0_18px_40px_-16px_rgba(53,37,29,0.28)] p-2 z-50"
                >
                  {EXPLORE_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      className="block px-3.5 py-2.5 rounded-xl hover:bg-[#FFF9F0] transition-colors group"
                    >
                      <span className="block text-sm font-semibold text-[#35251D] group-hover:text-[#701F27]">
                        {item.label}
                      </span>
                      <span className="block text-xs text-[#665045] mt-0.5">
                        {item.description}
                      </span>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink
            to="/donation"
            className={({ isActive }) => topLinkClass(isActive || location.pathname.startsWith('/donation'))}
          >
            Donation
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => topLinkClass(isActive)}>
            Contact
          </NavLink>
        </nav>

        {/* Zone 3: Auth link + Primary CTA (+ mobile hamburger) */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <Link
            to={isUserSignedIn ? '/user/dashboard' : '/login'}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-[#701F27] hover:bg-[#FBF2E4] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <User className="w-4 h-4" aria-hidden="true" />
            {isUserSignedIn ? 'Dashboard' : 'Login'}
          </Link>
          <Link
            to="/book-puja"
            className={`hidden sm:inline-flex items-center justify-center gap-1.5 px-5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-[background-color,padding,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              scrolled ? 'py-2 shadow-md shadow-[#E87516]/25' : 'py-2.5 shadow-sm'
            }`}
          >
            Book Puja
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E8D9C3] bg-white text-[#35251D] hover:text-[#701F27] hover:bg-[#FBF2E4] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>

      {/* Responsive Mobile Navigation Drawer (rendered outside sticky header so backdrop-filter never clips fixed positioning) */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              data-testid="mobile-nav-backdrop"
              initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
              animate={{ opacity: 1, backdropFilter: 'blur(8px)' }}
              exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
              }
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#1F120C]/50 backdrop-blur-md z-[70] lg:hidden"
              aria-hidden="true"
            />
            <motion.aside
              id="mobile-nav-drawer"
              initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%', opacity: 0.94 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { x: 0, opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%', opacity: 0.94 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
              }
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation drawer"
              className="fixed top-0 right-0 bottom-0 w-80 max-w-[88vw] bg-[#FFF9F0]/98 backdrop-blur-sm border-l border-[#E8D9C3]/80 z-[80] shadow-[-16px_0_48px_-12px_rgba(31,18,12,0.32)] flex flex-col lg:hidden overflow-y-auto will-change-transform"
            >
              <div className="h-16 px-5 border-b border-[#E8D9C3] flex items-center justify-between shrink-0 sticky top-0 bg-[#FFF9F0]/95 backdrop-blur-sm z-10">
                <Link
                  to="/"
                  className="font-display text-xl font-bold text-[#701F27]"
                >
                  {SITE_CONFIG.brandName}
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 rounded-lg flex items-center justify-center text-[#35251D] hover:bg-[#FBF2E4] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="p-4 flex-1 space-y-1.5"
              >
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `flex items-center min-h-[44px] px-3.5 rounded-lg text-[15px] font-medium transition-colors ${
                      isActive ? 'bg-[#701F27] text-white' : 'text-[#35251D] hover:bg-[#FBF2E4]'
                    }`
                  }
                >
                  Home
                </NavLink>

                {/* Mobile Accordion: Pujas */}
                <div className="border-y border-[#E8D9C3]/70 py-1">
                  <button
                    type="button"
                    onClick={() => setMobileSection((s) => (s === 'pujas' ? null : 'pujas'))}
                    aria-expanded={mobileSection === 'pujas'}
                    className="w-full flex items-center justify-between min-h-[44px] px-3.5 rounded-lg text-[15px] font-medium text-[#35251D] hover:bg-[#FBF2E4] transition-colors cursor-pointer"
                  >
                    <span>Pujas</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#665045] transition-transform ${
                        mobileSection === 'pujas' ? 'rotate-180 text-[#E87516]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {mobileSection === 'pujas' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden pl-3 pr-1 pb-2 space-y-0.5"
                      >
                        <Link
                          to="/pujas"
                          className="flex items-center min-h-[40px] px-3 rounded-lg text-sm font-semibold text-[#701F27] hover:bg-[#FBF2E4]"
                        >
                          All {pujas.length} Pujas
                        </Link>
                        <Link
                          to="/puja-categories"
                          className="flex items-center min-h-[40px] px-3 rounded-lg text-sm text-[#4F3B31] hover:bg-[#FBF2E4]"
                        >
                          Puja Categories
                        </Link>
                        {popularPujas.slice(0, 5).map((puja) => (
                          <Link
                            key={puja.slug}
                            to={`/pujas/${puja.slug}`}
                            className="flex items-center min-h-[38px] px-3 rounded-lg text-sm text-[#665045] hover:text-[#701F27] hover:bg-[#FBF2E4]"
                          >
                            {puja.name}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Mobile Accordion: Services & Travel */}
                <div className="border-b border-[#E8D9C3]/70 pb-1">
                  <button
                    type="button"
                    onClick={() => setMobileSection((s) => (s === 'services' ? null : 'services'))}
                    aria-expanded={mobileSection === 'services'}
                    className="w-full flex items-center justify-between min-h-[44px] px-3.5 rounded-lg text-[15px] font-medium text-[#35251D] hover:bg-[#FBF2E4] transition-colors cursor-pointer"
                  >
                    <span>Services &amp; Travel</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#665045] transition-transform ${
                        mobileSection === 'services' ? 'rotate-180 text-[#E87516]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {mobileSection === 'services' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden pl-3 pr-1 pb-2 space-y-0.5"
                      >
                        <Link
                          to="/kundli-making"
                          className="flex items-center min-h-[40px] px-3 rounded-lg text-sm text-[#4F3B31] hover:bg-[#FBF2E4]"
                        >
                          Kundli Making
                        </Link>
                        <Link
                          to="/taxi-booking"
                          className="flex items-center min-h-[40px] px-3 rounded-lg text-sm font-medium text-[#701F27] hover:bg-[#FBF2E4]"
                        >
                          Taxi &amp; Cab Booking
                        </Link>
                        <Link
                          to="/cab-booking"
                          className="flex items-center min-h-[40px] px-3 rounded-lg text-sm text-[#4F3B31] hover:bg-[#FBF2E4]"
                        >
                          Long-Distance Cab
                        </Link>
                        {LOCAL_TAXI_LIST.map((dest) => (
                          <Link
                            key={dest.serviceType}
                            to={dest.route}
                            className="flex items-center min-h-[38px] px-3 rounded-lg text-sm text-[#665045] hover:text-[#701F27] hover:bg-[#FBF2E4]"
                          >
                            {dest.title}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Mobile Accordion: Explore */}
                <div className="border-b border-[#E8D9C3]/70 pb-1">
                  <button
                    type="button"
                    onClick={() => setMobileSection((s) => (s === 'explore' ? null : 'explore'))}
                    aria-expanded={mobileSection === 'explore'}
                    className="w-full flex items-center justify-between min-h-[44px] px-3.5 rounded-lg text-[15px] font-medium text-[#35251D] hover:bg-[#FBF2E4] transition-colors cursor-pointer"
                  >
                    <span>Explore</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#665045] transition-transform ${
                        mobileSection === 'explore' ? 'rotate-180 text-[#E87516]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {mobileSection === 'explore' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden pl-3 pr-1 pb-2 space-y-0.5"
                      >
                        {EXPLORE_LINKS.map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            className="flex items-center min-h-[40px] px-3 rounded-lg text-sm text-[#4F3B31] hover:bg-[#FBF2E4]"
                          >
                            {item.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <NavLink
                  to="/contact"
                  className={({ isActive }) =>
                    `flex items-center min-h-[44px] px-3.5 rounded-lg text-[15px] font-medium transition-colors ${
                      isActive ? 'bg-[#701F27] text-white' : 'text-[#35251D] hover:bg-[#FBF2E4]'
                    }`
                  }
                >
                  Contact Us
                </NavLink>
                <NavLink
                  to="/donation"
                  className={({ isActive }) =>
                    `flex items-center min-h-[44px] px-3.5 rounded-lg text-[15px] font-medium transition-colors ${
                      isActive ? 'bg-[#701F27] text-white' : 'text-[#35251D] hover:bg-[#FBF2E4]'
                    }`
                  }
                >
                  Donation
                </NavLink>
              </motion.div>

              <div className="p-4 border-t border-[#E8D9C3] bg-[#FBF2E4] space-y-2.5 shrink-0">
                <Link
                  to="/book-puja"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#E87516] text-white font-semibold text-sm hover:bg-[#C8600D] transition-colors"
                >
                  Book Your Puja
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={isUserSignedIn ? '/user/dashboard' : '/login'}
                    className="inline-flex items-center justify-center min-h-[42px] px-3 rounded-lg bg-[#701F27] text-white font-semibold text-xs hover:bg-[#54151B] transition-colors"
                  >
                    {isUserSignedIn ? 'My Dashboard' : 'Devotee Login'}
                  </Link>
                  <Link
                    to="/signup"
                    className="inline-flex items-center justify-center min-h-[42px] px-3 rounded-lg border border-[#701F27]/30 bg-white text-[#701F27] font-semibold text-xs hover:bg-[#FFF9F0] transition-colors"
                  >
                    Sign Up
                  </Link>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-lg border border-[#701F27]/25 bg-white text-[#701F27] font-medium text-xs hover:bg-[#FFF9F0] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  WhatsApp Enquiry
                </a>
                <Link
                  to="/admin/login"
                  className="block text-center text-[11px] text-[#665045] hover:text-[#701F27] pt-1"
                >
                  Admin Portal Login
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
