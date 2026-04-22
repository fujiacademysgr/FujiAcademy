import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import ProgramPage from './pages/public/ProgramPage';
import PendaftaranPage from './pages/public/PendaftaranPage';
import GaleriPage from './pages/public/GaleriPage';
import BlogPage from './pages/public/BlogPage';
import BlogDetailPage from './pages/public/BlogDetailPage';
import KontakPage from './pages/public/KontakPage';

// Admin Pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPendaftar from './pages/admin/AdminPendaftar';
import AdminProgram from './pages/admin/AdminProgram';
import AdminBlog from './pages/admin/AdminBlog';
import AdminGaleri from './pages/admin/AdminGaleri';
import AdminPesan from './pages/admin/AdminPesan';
import AdminPengaturan from './pages/admin/AdminPengaturan';
import AdminLayout from './components/admin/AdminLayout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/admin/login" />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/program" element={<ProgramPage />} />
          <Route path="/pendaftaran" element={<PendaftaranPage />} />
          <Route path="/galeri" element={<GaleriPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path="/kontak" element={<KontakPage />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="pendaftar" element={<AdminPendaftar />} />
            <Route path="program" element={<AdminProgram />} />
            <Route path="blog" element={<AdminBlog />} />
            <Route path="galeri" element={<AdminGaleri />} />
            <Route path="pesan" element={<AdminPesan />} />
            <Route path="pengaturan" element={<AdminPengaturan />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
