import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, MapPin, Phone, MessageCircle, ArrowRight } from 'lucide-react';
import { BRAND } from '../data/siteData';
import { submitEnquiry } from '../services/enquiryService';
import { Container } from '../components/ui/LayoutPrimitives';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { InputField, TextareaField } from '../components/ui/FormFields';

export function ContactPage() {
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', organizationName: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successRef, setSuccessRef] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await submitEnquiry('GENERAL', { ...form, source: 'CONTACT_PAGE' });
      setSuccessRef(res.referenceId);
      setForm({ fullName: '', email: '', mobile: '', organizationName: '', message: '' });
    } catch (err) {
      setError(err?.message || 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/60 py-16 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Badge tone="gold">Contact Us</Badge>
              <h1 className="text-page-title mt-4 font-bold text-[#183B35]">
                Connect With MMCG Recruitment
              </h1>
              <p className="mt-4 text-[0.98rem] leading-relaxed text-[#5D645F]">
                Reach our four-founder team for employer hiring mandates, recruitment agreements, or
                candidate application support.
              </p>

              <div className="mt-8 space-y-3 text-[0.9rem] text-[#252925]">
                {BRAND.contactEmail && (
                  <div className="flex items-center gap-3 rounded-xl border border-[#E5E1D8] bg-white px-4 py-3">
                    <Mail className="h-4 w-4 text-[#C6A96B]" />
                    <span>{BRAND.contactEmail}</span>
                  </div>
                )}
                {BRAND.contactPhone && (
                  <div className="flex items-center gap-3 rounded-xl border border-[#E5E1D8] bg-white px-4 py-3">
                    <Phone className="h-4 w-4 text-[#C6A96B]" />
                    <span>{BRAND.contactPhone}</span>
                  </div>
                )}
                {BRAND.officeLocation && (
                  <div className="flex items-center gap-3 rounded-xl border border-[#E5E1D8] bg-white px-4 py-3">
                    <MapPin className="h-4 w-4 text-[#C6A96B]" />
                    <span>{BRAND.officeLocation}</span>
                  </div>
                )}
                {BRAND.whatsappNumber && (
                  <a
                    href={`https://wa.me/${BRAND.whatsappNumber.replace(/[^\d]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 font-semibold text-[#183B35]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                )}
              </div>

              <div className="mt-8 rounded-[16px] border border-[#E5E1D8] bg-white p-5">
                <p className="text-[0.76rem] font-semibold uppercase tracking-wider text-[#7C6330]">
                  Dedicated Journeys
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <Button as={Link} to="/for-employers" variant="primary" size="sm">
                    Employer Hiring Enquiry
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                  <Button as={Link} to="/find-jobs" variant="secondary" size="sm">
                    Find Jobs (Free)
                  </Button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[20px] border border-[#E5E1D8] bg-white p-7 shadow-[0_12px_36px_rgba(24,59,53,0.05)] sm:p-8">
                <h2 className="font-display text-[1.35rem] font-semibold text-[#183B35]">
                  Send a General Enquiry
                </h2>
                <p className="mt-1 text-[0.86rem] text-[#5D645F]">
                  Saved directly to our CRM and routed to all four founders.
                </p>

                {successRef ? (
                  <div className="mt-6 rounded-[14px] border border-[#C6E2DA] bg-[#E6F4F0] p-6 text-center">
                    <CheckCircle2 className="mx-auto h-9 w-9 text-[#183B35]" />
                    <h3 className="mt-3 text-[1.08rem] font-semibold text-[#183B35]">Message Sent</h3>
                    <p className="mt-2 inline-block rounded-lg border border-[#C6A96B] bg-white px-4 py-1.5 font-mono text-[0.95rem] font-bold text-[#183B35]">
                      {successRef}
                    </p>
                    <div className="mt-4">
                      <Button variant="secondary" size="sm" onClick={() => setSuccessRef('')}>
                        Send Another Message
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
                      <InputField id="cnt-name" label="Full Name" required value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} />
                      <InputField id="cnt-email" label="Email Address" type="email" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <InputField id="cnt-phone" label="Phone / Mobile" required value={form.mobile} onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))} />
                      <InputField id="cnt-org" label="Company (if employer)" value={form.organizationName} onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))} />
                    </div>
                    <TextareaField id="cnt-msg" label="How can we help?" required rows={4} value={form.message} onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))} />
                    <Button type="submit" disabled={submitting} size="lg" className="w-full">
                      {submitting ? 'Sending...' : 'Send Enquiry'}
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
export default ContactPage;
