import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import AppLayout from '@/layouts/AppLayout';

interface ProtectedRouteProps {
  requireOnboarding?: boolean;
}

export default function ProtectedRoute({ requireOnboarding = true }: ProtectedRouteProps) {
  const { user, loading, profile } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#03070d] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
          <span className="text-sm text-white/40">Loading workspace…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // If not onboarded and this route requires onboarding, redirect to onboarding
  if (requireOnboarding && profile && !profile.onboarded) {
    return <Navigate to="/onboarding" replace />;
  }

  // Onboarding page itself doesn't get the app shell layout
  if (!requireOnboarding) {
    return <Outlet />;
  }

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}
