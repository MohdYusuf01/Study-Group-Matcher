import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Loader from './components/common/Loader';

// Layouts
import AuthLayout from './components/layout/AuthLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Eager-loaded pages (critical path)
import LandingPage from './features/landing/LandingPage';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';

// Lazy-loaded pages
const ForgotPasswordPage = lazy(() => import('./features/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./features/auth/ResetPasswordPage'));
const VerifyEmailPage = lazy(() => import('./features/auth/VerifyEmailPage'));
const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage'));
const ProfileSetupPage = lazy(() => import('./features/profile/ProfileSetupPage'));
const MatchesPage = lazy(() => import('./features/matching/MatchesPage'));
const GroupsPage = lazy(() => import('./features/groups/GroupsPage'));
const ChatPage = lazy(() => import('./features/chat/ChatPage'));
const SessionsPage = lazy(() => import('./features/sessions/SessionsPage'));
const StudyRoomPage = lazy(() => import('./features/studyRoom/StudyRoomPage'));
const ProgressPage = lazy(() => import('./features/progress/ProgressPage'));
const AiToolsPage = lazy(() => import('./features/ai/AiToolsPage'));
const AdminDashboard = lazy(() => import('./features/admin/AdminDashboard'));
const MapDemoPage = lazy(() => import('./components/ui/mapcn-marker-label-demo'));

// ─── Route Guards ──────────────────────────────────────────────

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isInitialized } = useSelector((state) => state.auth);

  if (!isInitialized) {
    return <Loader fullScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const GuestRoute = ({ children }) => {
  const { isAuthenticated, isInitialized } = useSelector((state) => state.auth);

  if (!isInitialized) {
    return <Loader fullScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// ─── Suspense Wrapper ──────────────────────────────────────────

const SuspenseWrapper = ({ children }) => (
  <Suspense
    fallback={
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader size="lg" />
      </div>
    }
  >
    {children}
  </Suspense>
);

// ─── Router Configuration ──────────────────────────────────────

const router = createBrowserRouter([
  // Landing page
  {
    path: '/',
    element: <LandingPage />,
  },

  // Map component demo
  {
    path: '/map-demo',
    element: (
      <SuspenseWrapper>
        <MapDemoPage />
      </SuspenseWrapper>
    ),
  },

  // Auth routes (guest only)
  {
    element: (
      <GuestRoute>
        <AuthLayout />
      </GuestRoute>
    ),
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      {
        path: 'forgot-password',
        element: (
          <SuspenseWrapper>
            <ForgotPasswordPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'reset-password',
        element: (
          <SuspenseWrapper>
            <ResetPasswordPage />
          </SuspenseWrapper>
        ),
      },
    ],
  },

  // Email verification (accessible regardless of auth)
  {
    element: <AuthLayout />,
    children: [
      {
        path: 'verify-email',
        element: (
          <SuspenseWrapper>
            <VerifyEmailPage />
          </SuspenseWrapper>
        ),
      },
    ],
  },

  // Protected dashboard routes
  {
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: 'dashboard',
        element: (
          <SuspenseWrapper>
            <DashboardPage />
          </SuspenseWrapper>
        ),
      },
      // Phase 2 routes
      {
        path: 'profile',
        element: (
          <SuspenseWrapper>
            <ProfileSetupPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'matches',
        element: (
          <SuspenseWrapper>
            <MatchesPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'groups',
        element: (
          <SuspenseWrapper>
            <GroupsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'groups/:id',
        element: (
          <SuspenseWrapper>
            <ChatPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'chat',
        element: <Navigate to="/groups" replace />,
      },
      {
        path: 'sessions',
        element: (
          <SuspenseWrapper>
            <SessionsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'study-room',
        element: <Navigate to="/sessions" replace />,
      },
      {
        path: 'study-room/:roomId',
        element: (
          <SuspenseWrapper>
            <StudyRoomPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'progress',
        element: (
          <SuspenseWrapper>
            <ProgressPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'achievements',
        element: <PlaceholderPage title="Achievements" description="Gamification coming in Phase 5" />,
      },
      {
        path: 'ai-tools',
        element: (
          <SuspenseWrapper>
            <AiToolsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'admin',
        element: (
          <SuspenseWrapper>
            <AdminDashboard />
          </SuspenseWrapper>
        ),
      },
    ],
  },

  // 404
  {
    path: '*',
    element: (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-6xl font-bold gradient-text mb-4">404</h1>
          <p className="text-surface-400 mb-6">Page not found</p>
          <a href="/" className="btn-primary text-sm">Go Home</a>
        </div>
      </div>
    ),
  },
]);

// ─── Placeholder Component for Future Phases ───────────────────
function PlaceholderPage({ title, description }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-20 h-20 rounded-2xl bg-primary-500/10 flex items-center justify-center mb-6">
        <span className="text-3xl">🚧</span>
      </div>
      <h1 className="text-2xl font-bold text-white mb-2">{title}</h1>
      <p className="text-surface-400 text-sm">{description}</p>
    </div>
  );
}

export default router;
