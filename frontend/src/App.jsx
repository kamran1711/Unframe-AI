import React, { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Navbar from './components/Navbar';
import CookieBanner from './components/CookieBanner';
import AuthModal from './components/AuthModal';
import UpgradeModal from './components/UpgradeModal';
import AccountModal from './components/AccountModal';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';

const Landing = lazy(() => import('./pages/Landing'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Editor = lazy(() => import('./pages/Editor'));
const Result = lazy(() => import('./pages/Result'));
const History = lazy(() => import('./pages/History'));
const MobileDownload = lazy(() => import('./pages/MobileDownload'));
const Auth = lazy(() => import('./pages/Auth'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteLoader() {
  return (
    <div className="flex-1 min-h-[60vh] flex flex-col items-center justify-center gap-3">
      <Loader2 className="w-7 h-7 animate-spin text-[#e6005a]" />
      <span className="text-xs font-semibold opacity-70">Loading Studio...</span>
    </div>
  );
}

function AppContent() {
  const location = useLocation();
  const { isLight } = useTheme();
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalMode,
    isUpgradeModalOpen,
    closeUpgradeModal,
    isAccountModalOpen,
    closeAccountModal
  } = useAuth();
  const isLanding = location.pathname === '/' || location.pathname === '/clearcrowds';
  const isEditor = location.pathname === '/editor';
  const isMobileDownload = location.pathname === '/mobile-download';
  const isAuth = location.pathname === '/login' || location.pathname === '/signup';
  const isPricing = location.pathname === '/pricing';
  const isLegal = location.pathname === '/privacy' || location.pathname === '/terms';
  const hideNavbar = isLanding || isEditor || isMobileDownload || isAuth || isPricing || isLegal;

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${
      isLight
        ? (isLanding ? 'bg-[#F7F7F8] text-[#111114]' : 'bg-[#f8f9fa] text-slate-800 selection:bg-[#e6005a]/20')
        : 'bg-[#0f1013] text-slate-100 selection:bg-[#e6005a]/30'
    }`}>
      {!hideNavbar && <Navbar />}
      <main className="flex-1 flex flex-col">
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/clearcrowds" element={<Landing />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/login" element={<Auth defaultMode="login" />} />
            <Route path="/signup" element={<Auth defaultMode="signup" />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/editor"
              element={
                <ProtectedRoute>
                  <Editor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/result"
              element={
                <ProtectedRoute>
                  <Result />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <History />
                </ProtectedRoute>
              }
            />
            <Route path="/mobile-download" element={<MobileDownload />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <CookieBanner />

      {/* Global Studio Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
        initialMode={authModalMode}
        isLight={isLight}
      />
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={closeUpgradeModal}
      />
      <AccountModal
        isOpen={isAccountModalOpen}
        onClose={closeAccountModal}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </AuthProvider>
  );
}
