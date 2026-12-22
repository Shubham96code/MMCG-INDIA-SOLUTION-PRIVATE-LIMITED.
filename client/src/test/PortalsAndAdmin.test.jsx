import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AdminAuthProvider } from '../context/AdminAuthContext';
import { PortalAuthProvider } from '../context/PortalAuthContext';
import { AppRoutes } from '../App';

function renderAt(path) {
  return render(
    <MotionConfig reducedMotion="user">
      <AdminAuthProvider>
        <PortalAuthProvider>
          <MemoryRouter initialEntries={[path]}>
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

describe('Candidate & Employer Portals + Equal 4-Founder Admin CRM', () => {
  it('blocks unauthenticated access to /admin/dashboard and shows Admin login', async () => {
    renderAt('/admin/dashboard');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Four Founders — Equal Super Admin/i })).toBeInTheDocument();
    });
  });

  it('renders Portal register page with strictly Candidate (Free) and Employer / HR options', async () => {
    renderAt('/portal/register');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Candidate \(Free\)/i })).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Employer \/ HR/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /College/i })).not.toBeInTheDocument();
  });

  it('renders Candidate Portal with zero payment/training tabs and 100% free banner', async () => {
    window.localStorage.setItem('mmcg_portal_token', 'demo-portal:pu-candidate-demo');
    renderAt('/portal/candidate');
    await waitFor(() => {
      expect(screen.getByText(/Candidates never pay on MMCG/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('tab', { name: /Profile & Resume/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Interviews/i })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /Training/i })).not.toBeInTheDocument();
  });

  it('renders Employer Portal with Job Requests, Agreements & Hires, and Invoices & Payments', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('mmcg_portal_token', 'demo-portal:pu-employer-demo');
    renderAt('/portal/employer');
    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /Invoices & Payments/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('tab', { name: /Invoices & Payments/i }));
    await waitFor(() => {
      expect(screen.getByText(/MMCG-INV-EMP-0001/i)).toBeInTheDocument();
    });
  });
});
