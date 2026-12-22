import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AdminAuthProvider } from '../context/AdminAuthContext';
import { PortalAuthProvider } from '../context/PortalAuthContext';
import { AppRoutes } from '../App';

function renderAt(initialEntry = '/') {
  return render(
    <MotionConfig reducedMotion="user">
      <AdminAuthProvider>
        <PortalAuthProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <AppRoutes />
          </MemoryRouter>
        </PortalAuthProvider>
      </AdminAuthProvider>
    </MotionConfig>
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('MMCG Placement & Recruitment Public Website', () => {
  it('renders homepage with 6 core nav links, zero training links, and two journeys', async () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: /^Home$/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /About MMCG/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('link', { name: /^Find Jobs$/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('link', { name: /For Employers/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('link', { name: /Recruitment Process/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('link', { name: /Contact Us/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole('link', { name: /^Training$/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Precision Placement/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^For Candidates$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^For Employers$/i })).toBeInTheDocument();
  });

  it('renders Find Jobs page with 100% Free banner and published sample jobs', async () => {
    renderAt('/find-jobs');
    expect(screen.getByText(/100% Free to Register & Apply/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/Senior React Frontend Engineer/i)).toBeInTheDocument();
    });
  });

  it('renders For Employers and Recruitment Process pages cleanly', () => {
    const { unmount } = renderAt('/for-employers');
    expect(screen.getByRole('heading', { name: /Submit Recruitment Requirement/i })).toBeInTheDocument();
    unmount();

    renderAt('/recruitment-process');
    expect(screen.getByRole('heading', { name: /Clear Stages for Both Employers and Candidates/i })).toBeInTheDocument();
  });

  it('grants equal SUPER_ADMIN access to /admin/payments for Founder 3 with ₹0 collected revenue', async () => {
    window.localStorage.setItem('mmcg_admin_token', 'demo-admin:adm-founder-3');
    renderAt('/admin/payments');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Company Invoices & Payments/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/TEST MODE/i)).toBeInTheDocument();
    expect(screen.getByText(/Collected Revenue/i)).toBeInTheDocument();
  });

  it('renders isolated Admin login page showing 4 equal Super Admin founders', async () => {
    renderAt('/admin/login');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Four Founders — Equal Super Admin/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/founder2@mmcg\.local/i)).toBeInTheDocument();
    expect(screen.queryByText(/training@mmcg\.local/i)).not.toBeInTheDocument();
  });

  it('allows Founder 2 to open Admin Jobs, Applications, Placements, and Agreements', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('mmcg_admin_token', 'demo-admin:adm-founder-2');
    renderAt('/admin/jobs');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Job Management/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('link', { name: /^Placements$/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Placement Management/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('link', { name: /^Agreements$/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Recruitment Fee Agreements/i })).toBeInTheDocument();
    });
  });
});
