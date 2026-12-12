import { createBrowserRouter, Link, useRouteError } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { HomePage } from '@/features/home/HomePage';
import { RequireAuth } from '@/app/RequireAuth';
import { DefaultMeta, ScrollToTop } from '@/app/RouteEffects';
import { Button } from '@/components/ui/Button';

function RouteError() {
  const error = useRouteError();
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-4xl text-ink">Ada yang error di halaman ini</h1>
      <p className="mt-3 text-sm text-ink-muted">
        {error instanceof Error ? error.message : 'Muat ulang halaman, atau kembali ke beranda.'}
      </p>
      <Link to="/" className="mt-6 inline-block">
        <Button>Ke beranda</Button>
      </Link>
    </div>
  );
}

/**
 * Beranda ikut bundel awal karena itu halaman pertama yang dicat. Halaman lain
 * dimuat saat dikunjungi, supaya pengunjung beranda tidak mengunduh formulir
 * dan panel admin yang belum tentu dibuka.
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <>
        <ScrollToTop />
        <DefaultMeta />
        <PublicLayout />
      </>
    ),
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'kucing',
        lazy: async () => ({ Component: (await import('@/features/cats/CatalogPage')).CatalogPage }),
      },
      {
        path: 'kucing/:catId',
        lazy: async () => ({
          Component: (await import('@/features/cats/CatDetailPage')).CatDetailPage,
        }),
      },
      {
        path: 'kuis',
        lazy: async () => ({ Component: (await import('@/features/quiz/QuizPage')).QuizPage }),
      },
      {
        path: 'hasil',
        lazy: async () => ({ Component: (await import('@/features/quiz/ResultPage')).ResultPage }),
      },
      {
        path: 'adopsi/:catId',
        lazy: async () => {
          const { AdoptionPage } = await import('@/features/adoption/AdoptionPage');
          return {
            Component: () => (
              <RequireAuth>
                <AdoptionPage />
              </RequireAuth>
            ),
          };
        },
      },
      {
        path: 'menu',
        lazy: async () => ({ Component: (await import('@/features/menu/MenuPage')).MenuPage }),
      },
      {
        path: 'artikel',
        lazy: async () => ({
          Component: (await import('@/features/articles/ArticlesPage')).ArticlesPage,
        }),
      },
      {
        path: 'artikel/:slug',
        lazy: async () => ({
          Component: (await import('@/features/articles/ArticleDetailPage')).ArticleDetailPage,
        }),
      },
      {
        path: 'tentang',
        lazy: async () => ({ Component: (await import('@/features/about/AboutPage')).AboutPage }),
      },
      {
        path: 'masuk',
        lazy: async () => ({ Component: (await import('@/features/auth/LoginPage')).LoginPage }),
      },
      {
        path: 'daftar',
        lazy: async () => ({
          Component: (await import('@/features/auth/RegisterPage')).RegisterPage,
        }),
      },
      {
        path: 'akun',
        lazy: async () => {
          const { AccountPage } = await import('@/features/account/AccountPage');
          return {
            Component: () => (
              <RequireAuth>
                <AccountPage />
              </RequireAuth>
            ),
          };
        },
      },
      {
        path: '*',
        lazy: async () => ({
          Component: (await import('@/features/misc/NotFoundPage')).NotFoundPage,
        }),
      },
    ],
  },
  {
    path: '/admin/masuk',
    lazy: async () => ({
      Component: (await import('@/features/admin/AdminLoginPage')).AdminLoginPage,
    }),
    errorElement: <RouteError />,
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminDashboardPage')).AdminDashboardPage,
        }),
      },
      {
        path: 'kucing',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminCatsPage')).AdminCatsPage,
        }),
      },
      {
        path: 'kucing/baru',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminCatFormPage')).AdminCatFormPage,
        }),
      },
      {
        path: 'kucing/:catId',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminCatFormPage')).AdminCatFormPage,
        }),
      },
      {
        path: 'pengajuan',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminApplicationsPage')).AdminApplicationsPage,
        }),
      },
      {
        path: 'pengajuan/:id',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminApplicationDetailPage'))
            .AdminApplicationDetailPage,
        }),
      },
      {
        path: 'menu',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminMenuPage')).AdminMenuPage,
        }),
      },
      {
        path: 'promo',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminPromoPage')).AdminPromoPage,
        }),
      },
      {
        path: 'artikel',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminArticlesPage')).AdminArticlesPage,
        }),
      },
      {
        path: 'artikel/baru',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminArticleEditorPage')).AdminArticleEditorPage,
        }),
      },
      {
        path: 'artikel/:id',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminArticleEditorPage')).AdminArticleEditorPage,
        }),
      },
      {
        path: 'ulasan',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminFeedbackPage')).AdminFeedbackPage,
        }),
      },
      {
        path: 'pengaturan',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminSettingsPage')).AdminSettingsPage,
        }),
      },
    ],
  },
]);
