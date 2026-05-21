import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';

import Login from './pages/Login';
import Dashboard from './pages/admin/Dashboard';
import Events from './pages/admin/Events';
import Teams from './pages/admin/Teams';
import Categories from './pages/admin/Categories';
import Judges from './pages/admin/Judges';
import AdminLeaderboard from './pages/admin/Leaderboard';
import Analytics from './pages/admin/Analytics';
import Welcome from './pages/judge/Welcome';
import Evaluate from './pages/judge/Evaluate';
import ThankYou from './pages/judge/ThankYou';
import ScreenLeaderboard from './pages/screen/Leaderboard';
import Winners from './pages/screen/Winners';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && user.role !== requiredRole) return <Navigate to="/login" replace />;
  return children;
};

const AdminRoute = ({ children }) => (
  <ProtectedRoute requiredRole="admin">{children}</ProtectedRoute>
);

const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={user?.role === 'admin' ? <Navigate to="/admin" replace /> : <Login />} />
      <Route path="/" element={<Navigate to={user?.role === 'admin' ? '/admin' : '/login'} replace />} />

      {/* Admin */}
      <Route path="/admin" element={<AdminRoute><Dashboard /></AdminRoute>} />
      <Route path="/admin/events" element={<AdminRoute><Events /></AdminRoute>} />
      <Route path="/admin/teams" element={<AdminRoute><Teams /></AdminRoute>} />
      <Route path="/admin/categories" element={<AdminRoute><Categories /></AdminRoute>} />
      <Route path="/admin/judges" element={<AdminRoute><Judges /></AdminRoute>} />
      <Route path="/admin/leaderboard" element={<AdminRoute><AdminLeaderboard /></AdminRoute>} />
      <Route path="/admin/analytics" element={<AdminRoute><Analytics /></AdminRoute>} />

      {/* Judge */}
      <Route path="/judge/:token" element={<Welcome />} />
      <Route path="/judge/evaluate" element={<Evaluate />} />
      <Route path="/judge/thanks" element={<ThankYou />} />

      {/* Screen */}
      <Route path="/screen" element={<ScreenLeaderboard />} />
      <Route path="/screen/winners" element={<Winners />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                borderRadius: '12px',
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                fontWeight: 500,
                boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
              },
              success: { iconTheme: { primary: '#10b981', secondary: 'white' } },
              error: { iconTheme: { primary: '#ef4444', secondary: 'white' } },
            }}
          />
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
