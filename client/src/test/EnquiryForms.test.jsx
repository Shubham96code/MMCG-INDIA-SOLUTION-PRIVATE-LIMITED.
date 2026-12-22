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

describe('Employer & Candidate Enquiry Forms', () => {
  it('submits Employer Hiring Enquiry and shows reference ID', async () => {
    const user = userEvent.setup();
    renderAt('/for-employers');

    await user.type(screen.getByLabelText(/Company Name/i), 'Vertex Systems');
    await user.type(screen.getByLabelText(/Contact Person/i), 'Priya HR');
    await user.type(screen.getByLabelText(/Official Email/i), 'hr@vertex.test');
    await user.type(screen.getByLabelText(/Phone Number/i), '+919876543210');
    await user.type(screen.getByLabelText(/Industry/i), 'SaaS');
    await user.type(screen.getByLabelText(/Role Details/i), 'Need 3 React developers in Pune.');
    await user.click(screen.getByRole('button', { name: /Submit Recruitment Requirement/i }));

    await waitFor(() => {
      expect(screen.getByText(/Requirement Received/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/MMCG-ENQ-/i)).toBeInTheDocument();
  });

  it('switches to Candidate Support enquiry and submits successfully', async () => {
    const user = userEvent.setup();
    renderAt('/enquire');

    await user.click(screen.getByRole('button', { name: /Candidate Support/i }));
    await user.type(screen.getByLabelText(/Full Name/i), 'Karan Dev');
    await user.type(screen.getByLabelText(/^Email/i), 'karan@example.com');
    await user.type(screen.getByLabelText(/Mobile Number/i), '+919876543210');
    await user.type(screen.getByLabelText(/Qualification/i), 'B.Tech CS');
    await user.type(screen.getByLabelText(/How can we assist you/i), 'Need help updating my application.');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /Submit Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/Enquiry Saved/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/MMCG-ENQ-/i)).toBeInTheDocument();
  });
});
