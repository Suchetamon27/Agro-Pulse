import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import IntersectObserver from '@/components/common/IntersectObserver';
import { OfflineIndicator } from '@/components/common/OfflineIndicator';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import '@/i18n/config';
import routes from './routes';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as SonnerToaster } from '@/components/ui/sonner';

const RouteFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <Loader2 className="w-8 h-8 animate-spin text-primary" aria-label="Loading page" />
  </div>
);

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <Router>
        <IntersectObserver />
        <OfflineIndicator />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {routes.map((route) => (
              <Route key={route.path} path={route.path} element={route.element} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <Toaster />
        <SonnerToaster position="top-right" richColors />
      </Router>
    </ErrorBoundary>
  );
};

export default App;
