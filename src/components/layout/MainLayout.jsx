import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ScrollProgressBar from '@/components/parallax/ScrollProgressBar';
import PageTransitionOverlay from '@/components/parallax/PageTransitionOverlay';

export default function MainLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-800">
      <ScrollProgressBar />
      <PageTransitionOverlay />
      <Navbar />
      <main key={pathname} className="animate-page-enter flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
