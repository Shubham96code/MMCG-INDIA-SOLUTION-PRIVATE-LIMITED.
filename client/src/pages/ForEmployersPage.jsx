import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, ShieldCheck, CreditCard } from 'lucide-react';
import { submitEnquiry } from '../services/enquiryService';
import { Container } from '../components/ui/LayoutPrimitives';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { InputField, SelectField, TextareaField } from '../components/ui/FormFields';

export function ForEmployersPage() {
  const [form, setForm] = useState({
    companyName: '',
    contactPerson: '',
    officialEmail: '',
    phone: '',
    industry: '',
    serviceRequired: 'Permanent Placement',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successRef, setSuccessRef] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await submitEnquiry('CORPORATE', {
        ...form,
        source: 'FOR_EMPLOYERS_PAGE',
      });
      setSuccessRef(res.referenceId);
      setForm({
        companyName: '',
        contactPerson: '',
        officialEmail: '',
        phone: '',
        industry: '',
        serviceRequired: 'Permanent Placement',
        message: '',
      });
    } catch (err) {
      setError(err?.message || 'Unable to submit recruitment requirement.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/60 py-16 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <Badge tone="emerald">For Employers &amp; HR Teams</Badge>
              <h1 className="text-page-title mt-4 font-bold text-[#183B35]">
                Structured Recruitment Mandates With Clear Agreements.
              </h1>
              <p className="mt-4 text-[1rem] leading-relaxed text-[#5D645F]">
                Share your open positions with MMCG. All four founders oversee mandate intake,
                screening, interview coordination, joining verification, and transparent company
                invoicing based strictly on your signed agreement.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  {
                    icon: FileText,
                    title: 'Fixed-Fee or Percentage-Based Agreements',
                    text: 'Every fee and replacement guarantee window is configured explicitly per employer — never assumed or auto-billed.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Verified Joining Only',
                    text: 'Only confirmed, verified successful joinings are marked as completed placements.',
                  },
                  {
                    icon: CreditCard,
                    title: 'Razorpay & Verified Bank Transfers',
                    text: 'Pay employer invoices securely via Razorpay or NEFT/RTGS/IMPS with official printable receipts.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex gap-3.5 rounded-[14px] border border-[#E5E1D8] bg-white p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E4D3AA] bg-[#F6F0E2] text-[#7C6330]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h2 className="text-[0.96rem] font-semibold text-[#183B35]">{item.title}</h2>
                        <p className="mt-0.5 text-[0.84rem] text-[#5D645F]">{item.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button as={Link} to="/portal/register?role=EMPLOYER" variant="primary">
                  Create Employer Account
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button as={Link} to="/portal/login?role=EMPLOYER" variant="secondary">
                  Employer Portal Login
                </Button>
              </div>
            </div>

            {/* Embedded Employer Recruitment Requirement Form */}
            <div className="lg:col-span-6">
              <div className="rounded-[20px] border border-[#E5E1D8] bg-white p-7 shadow-[0_12px_36px_rgba(24,59,53,0.06)] sm:p-8">
                <h2 className="font-display text-[1.35rem] font-semibold text-[#183B35]">
                  Submit Recruitment Requirement
                </h2>
                <p className="mt-1 text-[0.86rem] text-[#5D645F]">
                  Your hiring mandate is shared with all four founders immediately.
                </p>

                {successRef ? (
                  <div className="mt-6 rounded-[14px] border border-[#C6E2DA] bg-[#E6F4F0] p-6 text-center">
                    <CheckCircle2 className="mx-auto h-9 w-9 text-[#183B35]" />
                    <h3 className="mt-3 text-[1.08rem] font-semibold text-[#183B35]">
                      Requirement Received
                    </h3>
                    <p className="mt-1 text-[0.86rem] text-[#5D645F]">Reference ID:</p>
                    <p className="mt-2 inline-block rounded-lg border border-[#C6A96B] bg-white px-4 py-1.5 font-mono text-[0.95rem] font-bold text-[#183B35]">
                      {successRef}
                    </p>
                    <div className="mt-5">
                      <Button variant="secondary" size="sm" onClick={() => setSuccessRef('')}>
                        Submit Another Requirement
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {error && (
                      <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#991b1b]">
                        {error}
                      </p>
                    )}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <InputField id="emp-company" label="Company Name" required value={form.companyName} onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))} />
                      <InputField id="emp-person" label="Contact Person" required value={form.contactPerson} onChange={(e) => setForm((p) => ({ ...p, contactPerson: e.target.value }))} />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <InputField id="emp-email" label="Official Email" type="email" required value={form.officialEmail} onChange={(e) => setForm((p) => ({ ...p, officialEmail: e.target.value }))} />
                      <InputField id="emp-phone" label="Phone Number" required value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <InputField id="emp-industry" label="Industry" required placeholder="e.g., SaaS, FinTech, Mfg" value={form.industry} onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))} />
                      <SelectField
                        id="emp-service"
                        label="Service Required"
                        options={['Permanent Placement', 'Contract / Project Hiring', 'Executive Search', 'Volume Recruitment']}
                        value={form.serviceRequired}
                        onChange={(e) => setForm((p) => ({ ...p, serviceRequired: e.target.value }))}
                      />
                    </div>
                    <TextareaField
                      id="emp-msg"
                      label="Role Details, Vacancies & Timeline"
                      required
                      rows={4}
                      placeholder="Describe roles, experience levels, locations, headcount, and preferred fee model (fixed / percentage)."
                      value={form.message}
                      onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    />
                    <Button type="submit" disabled={submitting} size="lg" className="w-full">
                      {submitting ? 'Submitting Requirement...' : 'Submit Recruitment Requirement'}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
export default ForEmployersPage;
