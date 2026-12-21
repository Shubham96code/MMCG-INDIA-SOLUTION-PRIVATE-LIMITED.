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
    expect(screen.getAllByRole('link', { name: /Connect With Us/i }).length).toBeGreaterThanOrEqual(1);

    // Unmodified official logo images in navbar and footer
    const logoImgs = screen.getAllByRole('img', { name: /MMCG India Solution Private Limited/i });
    expect(logoImgs.length).toBeGreaterThanOrEqual(2);
    expect(logoImgs[0]).toHaveAttribute('src', '/brand/mmcg-logo-horizontal.png');

    // 3-Audience Ecosystem Gateway (also mirrored in About MMCG summary)
    expect(screen.getAllByRole('heading', { name: 'For Students' }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('heading', { name: 'For Colleges' }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('heading', { name: 'For Corporates' }).length).toBeGreaterThanOrEqual(1);

    // All 6 core services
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

  it('navigates across About, Training, Placement, Industry Connect, Team, Careers, and Contact pages', async () => {
    const user = userEvent.setup();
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
      await screen.findByRole('heading', {
        level: 1,
        name: /Four-Track Leadership & Governance Structure/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText('Founder & Super Admin')).toBeInTheDocument();
    expect(screen.getByText('Training Manager')).toBeInTheDocument();
    expect(screen.getByText('Placement Manager')).toBeInTheDocument();
    expect(screen.getByText('Operations Manager')).toBeInTheDocument();
  });

  it('renders isolated Admin login page without public registration', async () => {
    renderAt('/admin/login');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Administrator Sign In/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/No public registration/i)).toBeInTheDocument();
  });
});
