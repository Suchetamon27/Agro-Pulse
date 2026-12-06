import type { ReactNode } from 'react';
import Dashboard from './pages/Dashboard';
import Map from './pages/Map';
import MarketIntelligence from './pages/MarketIntelligence';
import Shop from './pages/Shop';
import SeedToolSwap from './pages/SeedToolSwap';
import Financial from './pages/Financial';
import Community from './pages/Community';
import Marketplace from './pages/Marketplace';
import Settings from './pages/Settings';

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
