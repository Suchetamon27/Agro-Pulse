import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@/i18n/config';
import Dashboard from '@/pages/Dashboard';
import MapPage from '@/pages/Map';
import MarketIntelligence from '@/pages/MarketIntelligence';
import Shop from '@/pages/Shop';
import SeedToolSwap from '@/pages/SeedToolSwap';
import Financial from '@/pages/Financial';
import Community from '@/pages/Community';
import Marketplace from '@/pages/Marketplace';
import Settings from '@/pages/Settings';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

function renderWithRouter(ui: React.ReactElement, route = '/') {
  return render(<MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>);
}

describe('AgroPulse pages and accessibility integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          current: { temperature_2m: 28.5, relative_humidity_2m: 65, wind_speed_10m: 8 },
        }),
      })
    );
  });

  it('renders Dashboard with skip link, hero, micro-climate, and working Simulate Sensor & AI Advisor', async () => {
    renderWithRouter(<Dashboard />, '/');

    expect(screen.getByText('Skip to main content')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /AgroPulse Dashboard/i })).toBeInTheDocument();
    expect(screen.getByText(/Real-Time Micro-Climate/i)).toBeInTheDocument();
    expect(screen.getByText(/Plant Health Diagnostics/i)).toBeInTheDocument();

    const guidanceBtn = screen.getByRole('button', { name: /Get Guidance/i });
    fireEvent.click(guidanceBtn);

    await waitFor(() => {
      expect(screen.getByText(/Recommended Actions:/i)).toBeInTheDocument();
    });
  });

  it('renders Field Map NDVI grid and opens sector analysis modal on click', async () => {
    renderWithRouter(<MapPage />, '/map');

    expect(screen.getByRole('heading', { name: /Field Map/i })).toBeInTheDocument();
    const sectorA1 = screen.getByRole('button', { name: /A1/i });
    fireEvent.click(sectorA1);

    expect(await screen.findByText(/North Field A1/i)).toBeInTheDocument();
    expect(screen.getByText(/Sector A1 - Detailed Analysis/i)).toBeInTheDocument();
  });

  it('renders Market Intelligence and updates scenario on Drought toggle', async () => {
    renderWithRouter(<MarketIntelligence />, '/market');

    expect(await screen.findByText(/Rice \(Basmati\)/i)).toBeInTheDocument();
    const droughtBtn = screen.getByRole('button', { name: /^Drought$/i });
    fireEvent.click(droughtBtn);

    await waitFor(() => {
      expect(screen.getByText(/Severe drought predicted/i)).toBeInTheDocument();
    });
  });

  it('renders Produce Shop and filters crops via search', async () => {
    renderWithRouter(<Shop />, '/shop');

    expect(screen.getByRole('heading', { name: /Produce Shop/i })).toBeInTheDocument();
    const searchInput = screen.getByPlaceholderText(/Search by crop type or location/i);
    fireEvent.change(searchInput, { target: { value: 'Tomato' } });

    expect(screen.getByText('Tomato')).toBeInTheDocument();
    expect(screen.queryByText('Potato')).not.toBeInTheDocument();
  });

  it('renders Seed & Tool Swap and opens Add Listing dialog', async () => {
    renderWithRouter(<SeedToolSwap />, '/swap');

    expect(screen.getByRole('heading', { name: /Seed & Tool Swap/i })).toBeInTheDocument();
    const addBtn = screen.getByRole('button', { name: /Add Listing/i });
    fireEvent.click(addBtn);

    expect(await screen.findByText(/Share surplus seeds/i)).toBeInTheDocument();
  });

  it('renders Financial Management tabs and updates expenses & ROI', async () => {
    renderWithRouter(<Financial />, '/financial');

    expect(screen.getByRole('heading', { name: /Financial Management/i })).toBeInTheDocument();
    expect(screen.getByText(/Active Weather Alerts/i)).toBeInTheDocument();

    const expensesTab = screen.getByRole('tab', { name: /Expense Tracker/i });
    fireEvent.mouseDown(expensesTab);
    fireEvent.click(expensesTab);

    expect(await screen.findByText(/Expense History/i)).toBeInTheDocument();
  });

  it('renders Community Q&A and Marketplace with accessible category pills', async () => {
    renderWithRouter(<Community />, '/community');
    expect(screen.getByRole('heading', { name: /Community Q&A/i })).toBeInTheDocument();

    renderWithRouter(<Marketplace />, '/marketplace');
    expect(screen.getByRole('heading', { name: /Data Marketplace/i })).toBeInTheDocument();
    const soilPill = screen.getByRole('button', { name: 'Soil Health' });
    expect(soilPill).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(soilPill);
    expect(soilPill).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders Settings page cleanly and catches unexpected errors in ErrorBoundary', () => {
    renderWithRouter(<Settings />, '/settings');
    expect(screen.getByRole('heading', { name: /Settings/i })).toBeInTheDocument();

    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('Test crash');
    };
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/Test crash/i)).toBeInTheDocument();
    spy.mockRestore();
  });
});
