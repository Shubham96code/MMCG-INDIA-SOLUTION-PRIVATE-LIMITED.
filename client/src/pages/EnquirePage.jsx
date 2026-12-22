import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Briefcase, UserCheck } from 'lucide-react';
import { submitEnquiry } from '../services/enquiryService';
import { Container } from '../components/ui/LayoutPrimitives';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { InputField, SelectField, TextareaField } from '../components/ui/FormFields';

export function EnquirePage() {
  const { type } = useParams();
  const initialTab = type === 'candidate' || type === 'student' ? 'CANDIDATE' : 'CORPORATE';
  const [tab, setTab] = useState(initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successRef, setSuccessRef] = useState('');

  const [empForm, setEmpForm] = useState({
    companyName: '',
    contactPerson: '',
    officialEmail: '',
    phone: '',
    industry: '',
    serviceRequired: 'Permanent Placement',
    message: '',
  });

  const [candForm, setCandForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    qualification: '',
    message: '',
    privacyConsent: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload =
        tab === 'CORPORATE'
          ? { ...empForm, source: 'ENQUIRE_PAGE' }
          : {
              ...candForm,
              collegeName: '',
              interestedService: 'Placement Support',
              interestedCourse: '',
              source: 'ENQUIRE_PAGE',
            };
      const category = tab === 'CORPORATE' ? 'CORPORATE' : 'STUDENT';
      const res = await submitEnquiry(category, payload);
      setSuccessRef(res.referenceId);
    } catch (err) {
      setError(err?.message || 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F7F5EF]/50 py-16 lg:py-20">
      <Container className="max-w-3xl">
        <Badge tone="gold">Connect With MMCG</Badge>
        <h1 className="text-page-title mt-3 font-bold text-[#183B35]">
          Submit an Enquiry
        </h1>
        <p className="mt-2 text-[0.95rem] text-[#5D645F]">
          Select your track below. Employer mandates receive agreement terms; candidate enquiries are
          always free.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-[#E5E1D8] bg-white p-1.5">
          {[
            { key: 'CORPORATE', label: 'Employer Hiring Enquiry', icon: Briefcase },
            { key: 'CANDIDATE', label: 'Candidate Support (Free)', icon: UserCheck },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setSuccessRef('');
                setError('');
              }}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg text-[0.86rem] font-semibold transition-colors ${
                tab === key ? 'bg-[#183B35] text-white' : 'text-[#5D645F] hover:text-[#183B35]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-[20px] border border-[#E5E1D8] bg-white p-7 sm:p-8">
          {successRef ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#183B35]" />
              <h2 className="mt-3 text-[1.2rem] font-semibold text-[#183B35]">Enquiry Saved</h2>
              <p className="mt-2 inline-block rounded-lg border border-[#E4D3AA] bg-[#F6F0E2] px-4 py-1.5 font-mono text-[0.96rem] font-bold text-[#183B35]">
                {successRef}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button variant="secondary" onClick={() => setSuccessRef('')}>Submit Another</Button>
                <Button as={Link} to="/find-jobs">Browse Jobs</Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#991b1b]">
                  {error}
                </p>
              )}
              {tab === 'CORPORATE' ? (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InputField id="eq-co" label="Company Name" required value={empForm.companyName} onChange={(e) => setEmpForm((p) => ({ ...p, companyName: e.target.value }))} />
                    <InputField id="eq-cp" label="Contact Person" required value={empForm.contactPerson} onChange={(e) => setEmpForm((p) => ({ ...p, contactPerson: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InputField id="eq-em" label="Official Email" type="email" required value={empForm.officialEmail} onChange={(e) => setEmpForm((p) => ({ ...p, officialEmail: e.target.value }))} />
                    <InputField id="eq-ph" label="Phone" required value={empForm.phone} onChange={(e) => setEmpForm((p) => ({ ...p, phone: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InputField id="eq-ind" label="Industry" required value={empForm.industry} onChange={(e) => setEmpForm((p) => ({ ...p, industry: e.target.value }))} />
                    <SelectField id="eq-svc" label="Service Required" options={['Permanent Placement', 'Contract Hiring', 'Executive Search', 'Volume Hiring']} value={empForm.serviceRequired} onChange={(e) => setEmpForm((p) => ({ ...p, serviceRequired: e.target.value }))} />
                  </div>
                  <TextareaField id="eq-msg" label="Hiring Requirements" required rows={4} value={empForm.message} onChange={(e) => setEmpForm((p) => ({ ...p, message: e.target.value }))} />
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InputField id="cn-name" label="Full Name" required value={candForm.fullName} onChange={(e) => setCandForm((p) => ({ ...p, fullName: e.target.value }))} />
                    <InputField id="cn-email" label="Email" type="email" required value={candForm.email} onChange={(e) => setCandForm((p) => ({ ...p, email: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InputField id="cn-mob" label="Mobile Number" required value={candForm.mobile} onChange={(e) => setCandForm((p) => ({ ...p, mobile: e.target.value }))} />
                    <InputField id="cn-qual" label="Qualification" required value={candForm.qualification} onChange={(e) => setCandForm((p) => ({ ...p, qualification: e.target.value }))} />
                  </div>
                  <TextareaField id="cn-msg" label="How can we assist you?" required rows={4} value={candForm.message} onChange={(e) => setCandForm((p) => ({ ...p, message: e.target.value }))} />
                  <label className="flex items-start gap-2.5 text-[0.83rem] text-[#5D645F]">
                    <input
                      type="checkbox"
                      required
                      checked={candForm.privacyConsent}
                      onChange={(e) => setCandForm((p) => ({ ...p, privacyConsent: e.target.checked }))}
                      className="mt-1 h-4 w-4"
                    />
                    <span>I consent to MMCG contacting me regarding job opportunities. I understand MMCG never charges candidates.</span>
                  </label>
                </>
              )}
              <Button type="submit" disabled={submitting} size="lg" className="w-full">
                {submitting ? 'Submitting...' : 'Submit Enquiry'}
              </Button>
            </form>
          )}
        </div>
      </Container>
    </div>
  );
}
export default EnquirePage;
