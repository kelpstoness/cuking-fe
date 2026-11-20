import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider, onlineManager } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/AuthContext';
import { ToastProvider } from '@/components/ui/Toast';
import { router } from '@/app/router';
import '@/styles/index.css';

// Sebagian browser melaporkan offline tanpa pernah mengirim event online lagi.
// Sinkronkan sekali saat start supaya query tidak menggantung.
onlineManager.setOnline(navigator.onLine);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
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

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
