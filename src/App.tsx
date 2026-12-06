import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import IntersectObserver from '@/components/common/IntersectObserver';
import { OfflineIndicator } from '@/components/common/OfflineIndicator';
import '@/i18n/config';
import routes from './routes';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as SonnerToaster } from '@/components/ui/sonner';

const App: React.FC = () => {
  return (
    <Router>
      <IntersectObserver />
      <OfflineIndicator />
      <Routes>
        {routes.map((route) => (
          <Route key={route.path} path={route.path} element={route.element} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
      <SonnerToaster position="top-right" richColors />
    </Router>
  );
};

export default App;
