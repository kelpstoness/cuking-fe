import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { googleClientId } from '@/features/auth/google';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { router } from '@/app/router';
import { reloadOnceForChunkError } from '@/lib/chunkReload';
import '@/styles/index.css';

// Saat deploy baru menghapus chunk hash lama, muat ulang sekali supaya tab lama
// mengambil index.html dan daftar aset terbaru.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  reloadOnceForChunkError();
});

// Sebagian browser melaporkan offline tanpa pernah mengirim event online lagi.
// Sinkronkan sekali saat start supaya query tidak menggantung.
onlineManager.setOnline(navigator.onLine);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Error 4xx tidak akan berubah kalau diulang, jadi langsung tampilkan
      // state gagal. Hanya gangguan sementara yang layak dicoba sekali lagi.
      retry: (jumlah, error) => {
        const status = (error as { status?: number }).status;
        if (status && status >= 400 && status < 500) return false;
        return jumlah < 1;
      },
      refetchOnWindowFocus: false,
      staleTime: 30_000,
      // Jangan biarkan query menggantung saat browser melaporkan offline:
      // lebih baik request gagal dan UI menampilkan state error.
      networkMode: 'always',
    },
    mutations: {
      networkMode: 'always',
    },
  },
});

if (import.meta.env.DEV) {
  // Bantuan debug saat mengembangkan state loading, kosong, dan error.
  (window as unknown as { __queryClient?: QueryClient }).__queryClient = queryClient;
}

// Skrip Google hanya dimuat kalau client ID diisi.
const app = (
  <AuthProvider>
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  </AuthProvider>
);

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {googleClientId ? (
        <GoogleOAuthProvider clientId={googleClientId}>{app}</GoogleOAuthProvider>
      ) : (
        app
      )}
    </QueryClientProvider>
  </StrictMode>,
);
