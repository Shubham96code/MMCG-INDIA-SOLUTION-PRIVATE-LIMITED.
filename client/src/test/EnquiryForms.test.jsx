import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { describe, it, expect, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AdminAuthProvider } from '../context/AdminAuthContext';
import { PortalAuthProvider } from '../context/PortalAuthContext';
import * as enquiryService from '../services/enquiryService';

function renderEnquire(path = '/enquire/student') {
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

describe('Enquiry Journeys (Student, College, Corporate)', () => {
  it('validates Student enquiry fields and submits successfully with unique reference ID', async () => {
    const submitSpy = vi.spyOn(enquiryService, 'submitEnquiry').mockResolvedValueOnce({
      ok: true,
      referenceId: 'MMCG-ENQ-20261219-TEST',
      isPreviewMode: true,
      message: 'Preview confirmation generated.',
    });

    const user = userEvent.setup({ delay: null });
    renderEnquire('/enquire/student');

    // Empty submit should block and show validation messages + focus first invalid field
    await user.click(screen.getByRole('button', { name: /Submit Student Enquiry/i }));
    expect(await screen.findByText(/Please enter your full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Full Name/i)).toHaveFocus();
    expect(submitSpy).not.toHaveBeenCalled();

    // Fill all required student fields
    await user.type(screen.getByLabelText(/Full Name/i), 'Aarav Kulkarni');
    await user.type(screen.getByLabelText(/^Email/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/Mobile Number/i), '+919876543210');
    await user.type(screen.getByLabelText(/College Name/i), 'Pune Institute of Technology');
    await user.type(screen.getByLabelText(/Qualification/i), 'B.E. Computer Engineering');
    await user.selectOptions(screen.getByLabelText(/Interested Service/i), 'Student Training');
    await user.selectOptions(
      screen.getByLabelText(/Interested Course/i),
      'Full-Stack Web Development Readiness'
    );
    await user.type(
      screen.getByLabelText(/Message/i),
      'Interested in upcoming campus training batch.'
    );
    await user.click(screen.getByRole('checkbox'));

    await user.click(screen.getByRole('button', { name: /Submit Student Enquiry/i }));

    expect(await screen.findByText('MMCG-ENQ-20261219-TEST')).toBeInTheDocument();
    expect(submitSpy).toHaveBeenCalledWith(
      'STUDENT',
      expect.objectContaining({
        fullName: 'Aarav Kulkarni',
        email: 'aarav@example.com',
        privacyConsent: true,
      })
    );
    submitSpy.mockRestore();
  }, 15000);

  it('renders College Partnership enquiry fields accurately', async () => {
    renderEnquire('/enquire/college');
    expect(await screen.findByLabelText(/Institution Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Contact Person/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Official Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mobile Number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Institution Location/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Partnership Interest/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Message/i)).toBeInTheDocument();
  });

  it('renders Corporate enquiry fields accurately', async () => {
    renderEnquire('/enquire/corporate');
    expect(await screen.findByLabelText(/Company Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Contact Person/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Official Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Industry/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Service Required/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Message/i)).toBeInTheDocument();
  });
});
