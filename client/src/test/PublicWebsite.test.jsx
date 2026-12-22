import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { describe, it, expect } from 'vitest';
import { AppRoutes } from '../App';
import { AdminAuthProvider } from '../context/AdminAuthContext';
import { PortalAuthProvider } from '../context/PortalAuthContext';

function renderAt(path = '/') {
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

describe('MMCG Public Website', () => {
  it('renders homepage hero, official logo, CTAs, 3-audience gateway, and 6 core services', () => {
    renderAt('/');

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Structured Talent Readiness for Campuses and Corporates/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /Explore Our Services/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Connect With Us/i })).toBeInTheDocument();

    const logoImgs = screen.getAllByRole('img', { name: /MMCG India Solution Private Limited/i });
    expect(logoImgs.length).toBeGreaterThanOrEqual(2);
    expect(logoImgs[0]).toHaveAttribute('src', '/brand/mmcg-logo-horizontal.png');

    expect(screen.getAllByRole('heading', { name: 'For Students' }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('heading', { name: 'For Colleges' }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('heading', { name: 'For Corporates' }).length).toBeGreaterThanOrEqual(1);

    [
      'Student Training',
      'Placement Services',
      'Internship Opportunities',
      'College Partnerships',
      'Corporate Partnerships',
      'Industry Connect',
    ].forEach((service) => {
      expect(screen.getAllByText(service).length).toBeGreaterThanOrEqual(1);
    });
  });

  it('navigates across About, Training, Placement, and Equal 4-Founder Team pages', async () => {
    const user = userEvent.setup({ delay: null });
    renderAt('/');

    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Building Dependable Pathways Between Academia and Industry/i,
      })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Training' }));
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Structured Programs Built for Workplace Readiness/i,
      })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Placement' }));
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Structured Placement Drives & Internship Opportunities/i,
      })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Team' }));
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /Four Co-Founders\. Equal Super Admin Governance/i },
        { timeout: 4000 }
      )
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Founder 1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Founder 2' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Founder 3' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Founder 4' })).toBeInTheDocument();
  });

  it('grants Founder 2 equal SUPER_ADMIN access to Revenue & Finance and Workflow', async () => {
    const user = userEvent.setup({ delay: null });
    window.localStorage.setItem('mmcg_admin_token', 'demo-admin:adm-founder-2');
    const { unmount } = renderAt('/admin/finance');
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /Business Revenue, Payments & Profitability/i },
        { timeout: 10000 }
      )
    ).toBeInTheDocument();
    expect(screen.getByText(/Verified Accounting Rule:/i)).toBeInTheDocument();
    expect(screen.getAllByText('₹0').length).toBeGreaterThanOrEqual(1);
    unmount();

    renderAt('/admin/workflow');
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /9-Stage Business Workflow Pipeline/i },
        { timeout: 10000 }
      )
    ).toBeInTheDocument();
    window.localStorage.removeItem('mmcg_admin_token');
    expect(user).toBeTruthy();
  });

  it('renders Razorpay Payments & Refunds dashboard with honest zero collected revenue for Founder 3', async () => {
    window.localStorage.setItem('mmcg_admin_token', 'demo-admin:adm-founder-3');
    renderAt('/admin/payments');
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /Razorpay Payments, Invoices & Refunds/i },
        { timeout: 10000 }
      )
    ).toBeInTheDocument();
    expect(screen.getByText(/TEST MODE/i)).toBeInTheDocument();
    expect(screen.getAllByText('₹0').length).toBeGreaterThanOrEqual(1);
    window.localStorage.removeItem('mmcg_admin_token');
  });

  it('renders dedicated College Partnerships, Corporate Partnerships, and Training Enquiry pages', async () => {
    const { unmount } = renderAt('/college-partnerships');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Structured College Partnerships/i })
    ).toBeInTheDocument();
    unmount();

    const corp = renderAt('/corporate-partnerships');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Reliable Corporate Hiring Pipelines/i })
    ).toBeInTheDocument();
    corp.unmount();

    renderAt('/enquire/training');
    expect(
      await screen.findByRole('heading', { name: /Custom Training & Upskilling Requirement/i })
    ).toBeInTheDocument();
  });

  it('renders isolated Admin login page showing 4 equal Super Admin founders without public registration', async () => {
    renderAt('/admin/login');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Administrator Sign In/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/No public registration/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Founder 1 \(Super Admin\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Founder 2 \(Super Admin\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Founder 3 \(Super Admin\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Founder 4 \(Super Admin\)/i })).toBeInTheDocument();
  });
});
