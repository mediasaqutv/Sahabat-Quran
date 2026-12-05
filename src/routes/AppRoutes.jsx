import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import HomePage from '@/pages/HomePage';
import ProgramsPage from '@/pages/ProgramsPage';
import GalleryPage from '@/pages/GalleryPage';
import AboutPage from '@/pages/AboutPage';
import ContactPage from '@/pages/ContactPage';
import NotFoundPage from '@/pages/NotFoundPage';

const AdminPage = lazy(() => import('@/pages/admin/AdminPage'));

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/admin"
        element={
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#F7FBF7] text-sm font-semibold text-[#37853F]">
                Memuat Admin Dashboard...
              </div>
            }
          >
            <AdminPage />
          </Suspense>
        }
      />
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/program" element={<ProgramsPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/tentang" element={<AboutPage />} />
        <Route path="/kontak" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
