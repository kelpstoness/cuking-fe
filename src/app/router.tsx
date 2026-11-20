import { createBrowserRouter, Link, useRouteError } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { HomePage } from '@/features/home/HomePage';
import { CatalogPage } from '@/features/cats/CatalogPage';
import { CatDetailPage } from '@/features/cats/CatDetailPage';
import { QuizPage } from '@/features/quiz/QuizPage';
import { ResultPage } from '@/features/quiz/ResultPage';
import { AdoptionPage } from '@/features/adoption/AdoptionPage';
import { MenuPage } from '@/features/menu/MenuPage';
import { ArticlesPage } from '@/features/articles/ArticlesPage';
import { ArticleDetailPage } from '@/features/articles/ArticleDetailPage';
import { AboutPage } from '@/features/about/AboutPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { AccountPage } from '@/features/account/AccountPage';
import { NotFoundPage } from '@/features/misc/NotFoundPage';
import { AdminLoginPage } from '@/features/admin/AdminLoginPage';
import { RequireAuth } from '@/app/RequireAuth';
import { ScrollToTop } from '@/app/RouteEffects';
import { Button } from '@/components/ui/Button';

function RouteError() {
  const error = useRouteError();
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-4xl text-brown">Ada yang error di halaman ini</h1>
      <p className="mt-3 text-sm text-brown-muted">
        {error instanceof Error ? error.message : 'Muat ulang halaman, atau kembali ke beranda.'}
      </p>
      <Link to="/" className="mt-6 inline-block">
        <Button>Ke beranda</Button>
      </Link>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <>
        <ScrollToTop />
        <PublicLayout />
      </>
    ),
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'kucing', element: <CatalogPage /> },
      { path: 'kucing/:catId', element: <CatDetailPage /> },
      { path: 'kuis', element: <QuizPage /> },
      { path: 'hasil', element: <ResultPage /> },
      {
        path: 'adopsi/:catId',
        element: (
          <RequireAuth>
            <AdoptionPage />
          </RequireAuth>
        ),
      },
      { path: 'menu', element: <MenuPage /> },
      { path: 'artikel', element: <ArticlesPage /> },
      { path: 'artikel/:slug', element: <ArticleDetailPage /> },
      { path: 'tentang', element: <AboutPage /> },
      { path: 'masuk', element: <LoginPage /> },
      { path: 'daftar', element: <RegisterPage /> },
      {
        path: 'akun',
        element: (
          <RequireAuth>
            <AccountPage />
          </RequireAuth>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { path: '/admin/masuk', element: <AdminLoginPage />, errorElement: <RouteError /> },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('@/features/admin/AdminDashboardPage')).AdminDashboardPage }) },
      { path: 'kucing', lazy: async () => ({ Component: (await import('@/features/admin/AdminCatsPage')).AdminCatsPage }) },
      { path: 'kucing/baru', lazy: async () => ({ Component: (await import('@/features/admin/AdminCatFormPage')).AdminCatFormPage }) },
      { path: 'kucing/:catId', lazy: async () => ({ Component: (await import('@/features/admin/AdminCatFormPage')).AdminCatFormPage }) },
      { path: 'pengajuan', lazy: async () => ({ Component: (await import('@/features/admin/AdminApplicationsPage')).AdminApplicationsPage }) },
      { path: 'pengajuan/:id', lazy: async () => ({ Component: (await import('@/features/admin/AdminApplicationDetailPage')).AdminApplicationDetailPage }) },
      { path: 'menu', lazy: async () => ({ Component: (await import('@/features/admin/AdminMenuPage')).AdminMenuPage }) },
      { path: 'promo', lazy: async () => ({ Component: (await import('@/features/admin/AdminPromoPage')).AdminPromoPage }) },
      { path: 'artikel', lazy: async () => ({ Component: (await import('@/features/admin/AdminArticlesPage')).AdminArticlesPage }) },
      { path: 'artikel/baru', lazy: async () => ({ Component: (await import('@/features/admin/AdminArticleEditorPage')).AdminArticleEditorPage }) },
      { path: 'artikel/:id', lazy: async () => ({ Component: (await import('@/features/admin/AdminArticleEditorPage')).AdminArticleEditorPage }) },
      { path: 'ulasan', lazy: async () => ({ Component: (await import('@/features/admin/AdminFeedbackPage')).AdminFeedbackPage }) },
      { path: 'pengaturan', lazy: async () => ({ Component: (await import('@/features/admin/AdminSettingsPage')).AdminSettingsPage }) },
    ],
  },
]);
