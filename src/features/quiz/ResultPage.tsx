import { Navigate } from 'react-router-dom';

/** Alamat lama hasil screening. Hasilnya sekarang tampil di /kuis. */
export function ResultPage() {
  return <Navigate to="/kuis" replace />;
}
