import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { describe, it, expect } from 'vitest';
import { AppRoutes } from '../App';
import { AdminAuthProvider } from '../context/AdminAuthContext';
import { PortalAuthProvider } from '../context/PortalAuthContext';

function renderWithAuth(path) {
  window.localStorage.clear();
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

describe('Admin CRM & Stakeholder Portals Routing / Auth UI', () => {
  it('renders Admin login with password unmask toggle and blocks unauthenticated /admin/dashboard', async () => {
    const user = userEvent.setup();
    renderWithAuth('/admin/dashboard');

    expect(
      await screen.findByRole('heading', { level: 1, name: /Administrator Sign In/i })
    ).toBeInTheDocument();

    const pwInput = screen.getByLabelText(/^Password/i);
    expect(pwInput).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: /Show password/i }));
    expect(pwInput).toHaveAttribute('type', 'text');
  });

  it('renders Portal register page with Student, College, and Industry role selectors', async () => {
    const user = userEvent.setup();
    renderWithAuth('/portal/register');

    expect(
      await screen.findByRole('heading', { level: 1, name: /Create Your Portal Account/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /College \/ TPO/i }));
    expect(screen.getByLabelText(/Institution Name/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Industry \/ HR/i }));
    expect(screen.getByLabelText(/Company Name/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated access on /portal/student to /portal/login', async () => {
    renderWithAuth('/portal/student');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Sign In to MMCG Portal/i })
    ).toBeInTheDocument();
  });
});
