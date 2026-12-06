import { lazy, type ReactNode } from 'react';
import Dashboard from './pages/Dashboard';

const Map = lazy(() => import('./pages/Map'));
const MarketIntelligence = lazy(() => import('./pages/MarketIntelligence'));
const Shop = lazy(() => import('./pages/Shop'));
const SeedToolSwap = lazy(() => import('./pages/SeedToolSwap'));
const Financial = lazy(() => import('./pages/Financial'));
const Community = lazy(() => import('./pages/Community'));
const Marketplace = lazy(() => import('./pages/Marketplace'));
const Settings = lazy(() => import('./pages/Settings'));

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
}

const routes: RouteConfig[] = [
  {
    name: 'Dashboard',
    path: '/',
    element: <Dashboard />,
  },
  {
    name: 'Field Map',
    path: '/map',
    element: <Map />,
  },
  {
    name: 'Market Intelligence',
    path: '/market',
    element: <MarketIntelligence />,
  },
  {
    name: 'Shop',
    path: '/shop',
    element: <Shop />,
  },
  {
    name: 'Seed & Tool Swap',
    path: '/swap',
    element: <SeedToolSwap />,
  },
  {
    name: 'Financial Management',
    path: '/financial',
    element: <Financial />,
  },
  {
    name: 'Community',
    path: '/community',
    element: <Community />,
  },
  {
    name: 'Marketplace',
    path: '/marketplace',
    element: <Marketplace />,
  },
  {
    name: 'Settings',
    path: '/settings',
    element: <Settings />,
  },
];

export default routes;
