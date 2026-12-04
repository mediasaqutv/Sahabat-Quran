import { TransitionLink as Link } from '@/components/common/TransitionLink';
import Container from '@/components/common/Container';
import Button from '@/components/common/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Halaman Tidak Ditemukan');

  return (
    <section className="flex min-h-[80vh] items-center bg-white py-24">
      <Container className="text-center">
        <p className="text-sm font-bold tracking-widest text-[#D0B566] uppercase">
          404
        </p>
        <h1 className="mt-3 text-3xl font-bold text-[#37853F] sm:text-4xl">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-3 text-slate-600">
          Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
        </p>
        <div className="mt-8">
          <Link to="/">
            <Button variant="primary">Kembali ke Beranda</Button>
          </Link>
        </div>
      </Container>
    </section>
  );
}
