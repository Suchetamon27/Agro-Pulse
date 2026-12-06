import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Map as MapIcon,
  TrendingUp,
  ShoppingBag,
  Repeat,
  DollarSign,
  Users,
  Store,
  Settings,
  LogOut,
  ChevronRight,
  Menu,
  Sprout,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { VoiceAssistant } from '@/components/common/VoiceAssistant';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { OnlineStatus } from '@/components/common/OfflineIndicator';
import { useTranslation } from 'react-i18next';
import { useToast } from '@/hooks/use-toast';

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  path: string;
  active?: boolean;
  onClick?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon: Icon,
  label,
  path,
  active,
  onClick,
}) => (
  <Link
    to={path}
    onClick={onClick}
    aria-current={active ? 'page' : undefined}
    className={cn(
      'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      active
        ? 'bg-accent text-accent-foreground shadow-lg'
        : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground'
    )}
  >
    <Icon
      aria-hidden="true"
      className={cn(
        'w-5 h-5 shrink-0',
        active
          ? 'text-accent-foreground'
          : 'text-sidebar-foreground/70 group-hover:text-sidebar-foreground'
      )}
    />
    <span className="flex-1 leading-snug">{label}</span>
    {active && <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />}
  </Link>
);

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, ready } = useTranslation();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { icon: LayoutDashboard, label: ready ? t('dashboard') : 'Dashboard', path: '/' },
    { icon: MapIcon, label: ready ? t('fieldMap') : 'Field Map', path: '/map' },
    {
      icon: TrendingUp,
      label: ready ? t('marketIntelligence') : 'Market Intelligence',
      path: '/market',
    },
    { icon: ShoppingBag, label: ready ? t('shop') : 'Shop', path: '/shop' },
    { icon: Repeat, label: ready ? t('seedToolSwap') : 'Seed & Tool Swap', path: '/swap' },
    { icon: DollarSign, label: ready ? t('financial') : 'Financial Management', path: '/financial' },
    { icon: Users, label: ready ? t('community') : 'Community', path: '/community' },
    { icon: Store, label: ready ? t('marketplace') : 'Marketplace', path: '/marketplace' },
  ];

  const handleLogout = () => {
    toast({
      title: 'Session Active',
      description: 'You are logged in as Farmer Singh (Ludhiana, Punjab). Demo session preserved.',
    });
    setMobileOpen(false);
    navigate('/');
  };

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground py-6 px-4">
      <Link to="/" onClick={onNavigate} className="flex items-center gap-3 px-2 mb-8">
        <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shadow-md shrink-0">
          <Sprout className="w-6 h-6 text-accent-foreground" aria-hidden="true" />
        </div>
        <span className="text-xl font-bold tracking-tight text-sidebar-foreground">
          AgroPulse
        </span>
      </Link>

      <nav aria-label="Main navigation" className="flex-1 space-y-1.5 overflow-y-auto pr-1">
        {menuItems.map((item) => (
          <SidebarItem
            key={item.path}
            icon={item.icon}
            label={item.label}
            path={item.path}
            active={location.pathname === item.path}
            onClick={onNavigate}
          />
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t border-sidebar-border space-y-2">
        <div className="py-1.5">
          <OnlineStatus />
        </div>

        <Link
          to="/settings"
          onClick={onNavigate}
          aria-current={location.pathname === '/settings' ? 'page' : undefined}
          className={cn(
            'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
            location.pathname === '/settings'
              ? 'bg-accent text-accent-foreground'
              : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground'
          )}
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
          <span>{ready ? t('settings') : 'Settings'}</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 bg-red-950/30 hover:bg-red-950/50 transition-colors"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>{ready ? t('logout') : 'Logout'}</span>
        </button>

        <p className="text-xs text-sidebar-foreground/50 text-center pt-2">
          © AgroPulse Tech 2026
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-primary-foreground focus:shadow-lg"
      >
        Skip to main content
      </a>

      <aside className="hidden md:flex md:w-64 md:flex-col shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      <div className="md:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="fixed top-3 left-3 z-50 bg-background/90 backdrop-blur-md shadow-md"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 bg-sidebar border-sidebar-border">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between md:justify-end h-16 px-4 md:px-8 bg-background/80 backdrop-blur-md border-b border-border">
          <div className="flex items-center gap-2.5 md:hidden pl-12">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
              <Sprout className="w-5 h-5 text-accent-foreground" aria-hidden="true" />
            </div>
            <span className="font-bold text-lg text-primary">AgroPulse</span>
          </div>

          <div className="flex items-center gap-2">
            <VoiceAssistant variant="header" />
            <LanguageSwitcher />
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full focus:outline-none">
          {children}
        </main>

        <footer className="py-5 px-6 border-t border-border text-center text-xs text-muted-foreground">
          © AgroPulse Tech 2026. All rights reserved.
        </footer>
      </div>
    </div>
  );
};
