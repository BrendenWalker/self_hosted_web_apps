import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AuthProvider } from '../context/AuthContext';
import { OfflineQueueProvider } from '../context/OfflineQueueContext';
import HomePage from './HomePage';
import { fetchDashboard } from '../api/client';

vi.mock('../api/client', () => ({
  default: { post: vi.fn(), get: vi.fn() },
  fetchDashboard: vi.fn(async () => ({ pets: [{ id: 1, name: 'Noodle' }] })),
  fetchLatestByType: vi.fn(async () => ({ ok: true, latest: {} })),
  fetchSpeedometer: vi.fn(async () => ({})),
  getDefaultPet: vi.fn(async () => ({ default_pet_id: 1 })),
  setDefaultPet: vi.fn(async () => ({})),
  fetchMe: vi.fn(async () => ({ authenticated: true, user: { is_admin: false } })),
}));

function localIsoFromToday(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function renderHome() {
  return render(
    <AuthProvider>
      <OfflineQueueProvider>
        <HomePage />
      </OfflineQueueProvider>
    </AuthProvider>
  );
}

describe('pee amount', () => {
  beforeEach(() => {
    fetchDashboard.mockResolvedValue({ pets: [{ id: 1, name: 'Noodle' }] });
  });

  it('uses 1–10 with a default of 10, and leaves poop on 1–7', () => {
    renderHome();
    fireEvent.click(screen.getByRole('button', { name: /Toilet/ }));

    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('min', '1');
    expect(slider).toHaveAttribute('max', '10');
    expect(slider).toHaveValue('10');
    expect(screen.getByText('Tiny amount')).toBeInTheDocument();
    expect(screen.getByText('Full')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Poop/ }));
    expect(screen.getByRole('slider')).toHaveAttribute('max', '7');
    expect(screen.getByRole('slider')).toHaveValue('2');

    fireEvent.click(screen.getByRole('button', { name: /^Pee/ }));
    expect(screen.getByRole('slider')).toHaveAttribute('max', '10');
    expect(screen.getByRole('slider')).toHaveValue('10');
  });
});

describe('turn in countdown', () => {
  beforeEach(() => {
    fetchDashboard.mockReset();
  });

  it('shows Turn In Countdown when remaining days are under 60', async () => {
    fetchDashboard.mockResolvedValue({
      pets: [{ id: 1, name: 'Noodle', turn_in_date: localIsoFromToday(12) }],
    });
    renderHome();
    expect(await screen.findByRole('heading', { name: 'Turn In Countdown' })).toBeInTheDocument();
    expect(screen.getByText('12 days remaining')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Goal' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /running toward the goal/ })).toBeInTheDocument();
    const potty = screen.getByRole('heading', { name: 'Potty status' });
    const countdown = screen.getByRole('heading', { name: 'Turn In Countdown' });
    expect(countdown.compareDocumentPosition(potty) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('hides Turn In Countdown when there is no date or 60+ days remain', async () => {
    fetchDashboard.mockResolvedValue({ pets: [{ id: 1, name: 'Noodle' }] });
    const { unmount } = renderHome();
    expect(await screen.findByRole('heading', { name: 'Potty status' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Turn In Countdown' })).not.toBeInTheDocument();
    unmount();

    fetchDashboard.mockResolvedValue({
      pets: [{ id: 1, name: 'Noodle', turn_in_date: localIsoFromToday(60) }],
    });
    renderHome();
    expect(await screen.findByRole('heading', { name: 'Potty status' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Turn In Countdown' })).not.toBeInTheDocument();
  });
});
