import { createBrowserRouter, Navigate, useParams } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { HomePage } from '@/features/home/HomePage';
import { RequireAuth } from '@/app/RequireAuth';
import { VisitorOnly } from '@/app/VisitorOnly';
import { RouteError } from '@/app/RouteError';
import { DefaultMeta, ScrollToTop } from '@/app/RouteEffects';

function LegacyCatRedirect() {
  const { catId } = useParams();
  return <Navigate to={catId ? `/adopsi/${catId}` : '/adopsi'} replace />;
}

/** Beranda ikut bundel awal, halaman lain dimuat saat dikunjungi. */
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
    hydrateFallbackElement: <div className="min-h-dvh" />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'adopsi',
        lazy: async () => ({
          Component: (await import('@/features/cats/CatalogPage')).CatalogPage,
        }),
      },
      {
        path: 'kucing',
        element: <Navigate to="/adopsi" replace />,
      },
      {
        path: 'kucing/:catId',
        element: <LegacyCatRedirect />,
      },
      {
        path: 'adopsi/:catId',
        lazy: async () => ({
          Component: (await import('@/features/cats/CatDetailPage')).CatDetailPage,
        }),
      },
      {
        path: 'kuis',
        lazy: async () => {
          const { QuizPage } = await import('@/features/quiz/QuizPage');
          return {
            Component: () => (
              <VisitorOnly to="/admin/pengajuan" label="Buka pengajuan adopsi">
                <QuizPage />
              </VisitorOnly>
            ),
          };
        },
      },
      {
        path: 'hasil',
        lazy: async () => ({ Component: (await import('@/features/quiz/ResultPage')).ResultPage }),
      },
      {
        path: 'adopsi/:catId/ajukan',
        lazy: async () => {
          const { AdoptionPage } = await import('@/features/adoption/AdoptionPage');
          return {
            // Tanpa RequireAuth: AdoptionPage menjelaskan sendiri kenapa tamu perlu masuk,
            // dengan nama kucingnya, alih-alih langsung dilempar ke halaman masuk.
            Component: () => (
              <VisitorOnly to="/admin/pengajuan" label="Buka pengajuan adopsi">
                <AdoptionPage />
              </VisitorOnly>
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
        path: 'syarat-ketentuan',
        lazy: async () => ({ Component: (await import('@/features/legal/TermsPage')).TermsPage }),
      },
      {
        path: 'kebijakan-privasi',
        lazy: async () => ({
          Component: (await import('@/features/legal/PrivacyPage')).PrivacyPage,
        }),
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
        path: 'reservasi',
        lazy: async () => {
          const { ReservationPage } = await import('@/features/reservation/ReservationPage');
          return {
            Component: () => (
              <VisitorOnly to="/admin/reservasi" label="Buka reservasi">
                <ReservationPage />
              </VisitorOnly>
            ),
          };
        },
      },
      {
        path: 'reservasi/terkirim',
        lazy: async () => {
          const { ReservationSentPage } =
            await import('@/features/reservation/ReservationSentPage');
          return {
            Component: () => (
              <VisitorOnly to="/admin/reservasi" label="Buka reservasi">
                <ReservationSentPage />
              </VisitorOnly>
            ),
          };
        },
      },
      {
        path: 'reservasi/cek',
        lazy: async () => {
          const { ReservationLookupPage } =
            await import('@/features/reservation/ReservationLookupPage');
          return {
            Component: () => (
              <VisitorOnly to="/admin/reservasi" label="Buka reservasi">
                <ReservationLookupPage />
              </VisitorOnly>
            ),
          };
        },
      },
      {
        path: 'verifikasi-email',
        lazy: async () => ({
          Component: (await import('@/features/auth/VerifyEmailPage')).VerifyEmailPage,
        }),
      },
      {
        path: 'lupa-password',
        lazy: async () => ({
          Component: (await import('@/features/auth/ForgotPasswordPage')).ForgotPasswordPage,
        }),
      },
      {
        path: 'reset-password',
        lazy: async () => ({
          Component: (await import('@/features/auth/ResetPasswordPage')).ResetPasswordPage,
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
    hydrateFallbackElement: <div className="min-h-dvh" />,
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <div className="min-h-dvh" />,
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
          Component: (await import('@/features/admin/AdminArticleEditorPage'))
            .AdminArticleEditorPage,
        }),
      },
      {
        path: 'artikel/:id',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminArticleEditorPage'))
            .AdminArticleEditorPage,
        }),
      },
      {
        path: 'reservasi',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminReservationsPage')).AdminReservationsPage,
        }),
      },
      {
        path: 'shelter',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminSheltersPage')).AdminSheltersPage,
        }),
      },
      {
        path: 'pengguna',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminUsersPage')).AdminUsersPage,
        }),
      },
      {
        path: 'faq',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminFaqPage')).AdminFaqPage,
        }),
      },
      {
        path: 'pengetahuan',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminKnowledgePage')).AdminKnowledgePage,
        }),
      },
      {
        path: 'keamanan',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminSecurityPage')).AdminSecurityPage,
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
