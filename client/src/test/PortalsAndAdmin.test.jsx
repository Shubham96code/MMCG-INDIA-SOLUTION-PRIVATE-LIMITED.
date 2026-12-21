import React from 'react';
import { render, screen, within } from '@testing-library/react';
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

  it('renders unified Student Portal workspace with progress toggle, interviews, notifications, and resume', async () => {
    const user = userEvent.setup({ delay: null });
    window.localStorage.clear();
    window.localStorage.setItem('mmcg_portal_token', 'demo-portal:pu-student-demo');

    render(
      <MotionConfig reducedMotion="user">
        <AdminAuthProvider>
          <PortalAuthProvider>
            <MemoryRouter initialEntries={['/portal/student']}>
              <AppRoutes />
            </MemoryRouter>
          </PortalAuthProvider>
        </AdminAuthProvider>
      </MotionConfig>
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: /Hello, Demo Student/i })
    ).toBeInTheDocument();

    // Training & Progress tab + interactive module toggle
    await user.click(screen.getByRole('tab', { name: /Training & Progress/i }));
    expect(await screen.findByText(/My Active Training Progress/i)).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
    const moduleBtn = screen.getByRole('button', { name: /Server-Side APIs, Authentication & Databases/i });
    await user.click(moduleBtn);
    expect(await screen.findByText('75%')).toBeInTheDocument();

    // Interviews tab
    await user.click(screen.getByRole('tab', { name: /Interviews/i }));
    expect(await screen.findByText(/Interview Readiness Checklist/i)).toBeInTheDocument();

    // Notifications tab
    await user.click(screen.getByRole('tab', { name: /Notifications/i }));
    expect(await screen.findByRole('heading', { name: /Notifications & Updates/i })).toBeInTheDocument();

    // Profile & Resume tab
    await user.click(screen.getByRole('tab', { name: /Profile & Resume/i }));
    expect(await screen.findByText(/Profile Completeness/i)).toBeInTheDocument();
    expect(screen.getByText(/Resume Readiness Checklist/i)).toBeInTheDocument();
  });

  it('renders Admin CRM dashboard with clean donut labels, demo trend subtitle, and Cmd+K palette', async () => {
    const user = userEvent.setup({ delay: null });
    window.localStorage.clear();
    window.localStorage.setItem('mmcg_admin_token', 'demo-admin:adm-super');

    render(
      <MotionConfig reducedMotion="user">
        <AdminAuthProvider>
          <PortalAuthProvider>
            <MemoryRouter initialEntries={['/admin/dashboard']}>
              <AppRoutes />
            </MemoryRouter>
          </PortalAuthProvider>
        </AdminAuthProvider>
      </MotionConfig>
    );

    expect(
      await screen.findByText(/Sample preview weekly trend/i, {}, { timeout: 10000 })
    ).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();

    // Open quick command palette
    await user.click(screen.getByRole('button', { name: /Open quick command palette/i }));
    const dialog = await screen.findByRole('dialog', { name: /Quick Command Palette/i });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: /Export Enquiries CSV/i })).toBeInTheDocument();
  }, 15000);
});
