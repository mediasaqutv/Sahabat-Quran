import { Menu, MessageCircle, X } from 'lucide-react';
import Container from '@/components/common/Container';
import {
  TransitionLink as Link,
  TransitionNavLink as NavLink,
} from '@/components/common/TransitionLink';
import { NAV_LINKS } from '@/data/navigation';
import { useSiteContent } from '@/context/ContentContext';
import { useApp } from '@/context/AppContext';
import { useScrollMetrics } from '@/hooks/useParallax';
import logoNavbar from '@/assets/images/logo-navbar.png';

export default function Navbar() {
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useApp();
  const { getWhatsAppUrl } = useSiteContent();
  const { scrolled } = useScrollMetrics();
  const isSolid = scrolled || isMobileMenuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isSolid
          ? 'border-b border-[#D5EBD7] bg-white/95 backdrop-blur-xl shadow-sm shadow-[#37853F]/10'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <Container className="flex h-20 items-center justify-between">
        <Link
          to="/"
          onClick={closeMobileMenu}
          className="group flex items-center gap-3"
        >
          <img
            src={logoNavbar}
            alt="Logo Sahabat Qur'an"
            className={`h-12 w-auto object-contain transition-all duration-300 ${
              isSolid ? '' : 'brightness-0 invert'
            }`}
          />
          <span
            className={`text-lg font-bold tracking-tight transition-colors ${
              isSolid ? 'text-[#37853F]' : 'text-white'
            }`}
          >
            Sahabat Qur&apos;an
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative text-sm font-semibold transition-colors ${
                  isSolid
                    ? isActive
                      ? 'text-[#37853F]'
                      : 'text-slate-600 hover:text-[#37853F]'
                    : isActive
                      ? 'text-[#D0B566]'
                      : 'text-white/90 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span className="absolute -bottom-1.5 inset-x-0 h-0.5 rounded-full bg-[#D0B566]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:block">
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all ${
              isSolid
                ? 'bg-gradient-to-r from-[#37853F] to-[#4FC359] text-white shadow-md shadow-[#37853F]/20 hover:brightness-105'
                : 'border border-[#D0B566] bg-[#D0B566] text-[#1D3B1F] hover:bg-[#DEC57B]'
            }`}
          >
            <MessageCircle size={14} />
            Chat Admin
          </a>
        </div>

        <button
          type="button"
          onClick={toggleMobileMenu}
          className={`inline-flex items-center justify-center rounded-lg p-2 transition-colors md:hidden ${
            isSolid
              ? 'text-[#37853F] hover:bg-[#EEF8EF]'
              : 'text-white hover:bg-white/15'
          }`}
          aria-label="Toggle navigasi"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </Container>

      {isMobileMenuOpen && (
        <div className="border-t border-[#D5EBD7] bg-white/98 backdrop-blur-xl md:hidden">
          <Container className="flex flex-col gap-1 py-4">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#EEF8EF] text-[#37853F]'
                      : 'text-slate-600 hover:bg-[#EEF8EF]/60 hover:text-[#37853F]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMobileMenu}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#37853F] to-[#4FC359] px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
            >
              <MessageCircle size={15} />
              Chat Admin
            </a>
          </Container>
        </div>
      )}
    </header>
  );
}
