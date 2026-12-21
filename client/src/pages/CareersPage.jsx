import React, { useState } from 'react';
import { Briefcase, Inbox, CheckCircle2, Loader2 } from 'lucide-react';
import { submitApplication } from '../services/enquiryService';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { InputField, SelectField, TextareaField } from '../components/ui/FormFields';
import { Modal } from '../components/ui/Modal';

export function CareersPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    roleInterest: 'Technical / Aptitude Trainer',
    experience: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.mobile.trim()) {
      setError('Please enter your full name, email address, and mobile number.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await submitApplication('CAREER', form);
      setDone(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="border-b border-[#E8EDF2] bg-[#F7FAFC]/70 py-16 lg:py-22">
        <Container>
          <div className="max-w-3xl">
            <Badge tone="emerald">Careers at MMCG</Badge>
            <h1 className="text-page-title mt-4 font-bold text-[#123B45]">
              Join a Focused Team Shaping Campus-to-Corporate Readiness.
            </h1>
            <p className="mt-5 text-[1.02rem] leading-[1.68] text-[#718096]">
              We value disciplined educators, placement coordinators, corporate relations specialists,
              and operations professionals committed to honest, high-standard execution.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-b border-[#E8EDF2] py-20">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeader
              eyebrow="Open Positions"
              title="Current Openings"
              description="Active positions published by our Founder / Super Admin team appear below."
            />
            <Button variant="primary" onClick={() => { setDone(null); setModalOpen(true); }}>
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              Submit General Application
            </Button>
          </div>

          <div className="mt-9 rounded-[16px] border border-dashed border-[#cbd5e1] bg-[#F7FAFC]/60 p-10 text-center sm:p-14">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#E8EDF2] bg-white text-[#718096]">
              <Inbox className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-[1.15rem] font-semibold text-[#123B45]">
              No active roles currently listed
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[0.9rem] leading-relaxed text-[#718096]">
              We welcome proactive profiles from trainers, placement coordinators, and partnership
              managers. Share your background and our leadership team will review when roles open.
            </p>
            <div className="mt-6">
              <Button variant="secondary" onClick={() => { setDone(null); setModalOpen(true); }}>
                Share Your Profile
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={done ? 'Application Received' : 'Submit General Application'}
        subtitle={
          done
            ? 'Thank you for your interest in MMCG India Solution Private Limited.'
            : 'Share your area of expertise and availability.'
        }
      >
        {done ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E6F7F2] text-[#19A987]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 text-sm text-[#718096]">Reference Number</p>
            <p className="tabular-nums mt-1 text-lg font-bold text-[#123B45]">{done.referenceId}</p>
            {done.isPreviewMode && (
              <p className="mt-3 rounded-lg border border-[#d6e6ff] bg-[#EAF3FF] px-3.5 py-2.5 text-[0.8rem] text-[#123B45]">
                Demo preview confirmation generated. Your reference ID is ready for testing.
              </p>
            )}
            <div className="mt-6">
              <Button variant="primary" onClick={() => setModalOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <div role="alert" className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-sm text-[#b91c1c]">
                {error}
              </div>
            )}
            <InputField
              id="career-name"
              label="Full Name"
              required
              autoComplete="name"
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                id="career-email"
                label="Email Address"
                type="email"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
              <InputField
                id="career-mobile"
                label="Mobile Number"
                type="tel"
                inputMode="tel"
                required
                autoComplete="tel"
                value={form.mobile}
                onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectField
                id="career-role"
                label="Area of Interest"
                options={[
                  'Technical / Aptitude Trainer',
                  'Soft Skills & Interview Coach',
                  'Placement Coordinator',
                  'Corporate Relations & HR Outreach',
                  'Operations & Administration',
                ]}
                value={form.roleInterest}
                onChange={(e) => setForm((p) => ({ ...p, roleInterest: e.target.value }))}
              />
              <InputField
                id="career-exp"
                label="Years of Experience"
                placeholder="e.g., 2 years"
                value={form.experience}
                onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
              />
            </div>
            <TextareaField
              id="career-message"
              label="Brief Summary / Portfolio or LinkedIn URL"
              rows={3}
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
            />
            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {submitting ? 'Submitting...' : 'Submit Application'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
