import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  GraduationCap,
  Building2,
  Briefcase,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Copy,
  Check,
} from 'lucide-react';
import {
  COURSE_OPTIONS,
  STUDENT_SERVICE_OPTIONS,
  COLLEGE_PARTNERSHIP_OPTIONS,
  CORPORATE_SERVICE_OPTIONS,
} from '../data/siteData';
import { submitEnquiry } from '../services/enquiryService';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container } from '../components/ui/LayoutPrimitives';
import {
  InputField,
  SelectField,
  TextareaField,
  CheckboxField,
} from '../components/ui/FormFields';
import { EASE_PREMIUM } from '../components/ui/MotionPrimitives';

const JOURNEYS = [
  {
    key: 'student',
    category: 'STUDENT',
    label: 'Student Enquiry',
    shortLabel: 'Student',
    icon: GraduationCap,
    tone: 'blue',
    heading: 'Student Training, Placement & Internship Enquiry',
    subtitle: 'Share your academic background and goals. Our team will follow up with relevant batches and opportunities.',
  },
  {
    key: 'college',
    category: 'COLLEGE',
    label: 'College Partnership',
    shortLabel: 'College',
    icon: Building2,
    tone: 'emerald',
    heading: 'College & Institutional Partnership Enquiry',
    subtitle: 'Partner with MMCG for campus training calendars, placement coordination, and industry connect.',
  },
  {
    key: 'corporate',
    category: 'CORPORATE',
    label: 'Corporate Enquiry',
    shortLabel: 'Corporate',
    icon: Briefcase,
    tone: 'pink',
    heading: 'Corporate Hiring & Talent Partnership Enquiry',
    subtitle: 'Connect with our Placement Manager for pre-trained cohorts, campus drives, and internship-to-hire pipelines.',
  },
];

const INITIAL_STUDENT = {
  fullName: '',
  email: '',
  mobile: '',
  collegeName: '',
  qualification: '',
  interestedService: '',
  interestedCourse: '',
  message: '',
  privacyConsent: false,
  website: '', // honeypot
};

const INITIAL_COLLEGE = {
  institutionName: '',
  contactPerson: '',
  officialEmail: '',
  mobile: '',
  institutionLocation: '',
  partnershipInterest: '',
  message: '',
  website: '', // honeypot
};

const INITIAL_CORPORATE = {
  companyName: '',
  contactPerson: '',
  officialEmail: '',
  phone: '',
  industry: '',
  serviceRequired: '',
  message: '',
  website: '', // honeypot
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s\-()]{7,18}$/;

function validateFields(journeyKey, data) {
  const errors = {};
  if (journeyKey === 'student') {
    if (!data.fullName.trim()) errors.fullName = 'Please enter your full name.';
    if (!data.email.trim()) errors.email = 'Please enter your email address.';
    else if (!EMAIL_RE.test(data.email.trim()))
      errors.email = 'Enter an email address in the format you@example.com.';
    if (!data.mobile.trim()) errors.mobile = 'Please enter your mobile number.';
    else if (!PHONE_RE.test(data.mobile.trim()))
      errors.mobile = 'Enter a valid mobile number (8–15 digits).';
    if (!data.collegeName.trim()) errors.collegeName = 'Please enter your college or institution name.';
    if (!data.qualification.trim()) errors.qualification = 'Please enter your qualification.';
    if (!data.interestedService) errors.interestedService = 'Please select an interested service.';
    if (!data.interestedCourse) errors.interestedCourse = 'Please select an interested course or track.';
    if (!data.message.trim()) errors.message = 'Please share a short message about your requirement.';
    if (!data.privacyConsent)
      errors.privacyConsent = 'Please confirm consent so we can respond to your enquiry.';
  } else if (journeyKey === 'college') {
    if (!data.institutionName.trim()) errors.institutionName = 'Please enter the institution name.';
    if (!data.contactPerson.trim()) errors.contactPerson = 'Please enter the contact person name.';
    if (!data.officialEmail.trim()) errors.officialEmail = 'Please enter an official email address.';
    else if (!EMAIL_RE.test(data.officialEmail.trim()))
      errors.officialEmail = 'Enter an email address in the format name@college.edu.';
    if (!data.mobile.trim()) errors.mobile = 'Please enter a mobile number.';
    else if (!PHONE_RE.test(data.mobile.trim()))
      errors.mobile = 'Enter a valid mobile number (8–15 digits).';
    if (!data.institutionLocation.trim())
      errors.institutionLocation = 'Please enter the institution city or location.';
    if (!data.partnershipInterest)
      errors.partnershipInterest = 'Please select a partnership interest.';
    if (!data.message.trim()) errors.message = 'Please describe your partnership requirement.';
  } else {
    if (!data.companyName.trim()) errors.companyName = 'Please enter the company name.';
    if (!data.contactPerson.trim()) errors.contactPerson = 'Please enter the contact person name.';
    if (!data.officialEmail.trim()) errors.officialEmail = 'Please enter an official email address.';
    else if (!EMAIL_RE.test(data.officialEmail.trim()))
      errors.officialEmail = 'Enter an email address in the format name@company.com.';
    if (!data.phone.trim()) errors.phone = 'Please enter a phone number.';
    else if (!PHONE_RE.test(data.phone.trim()))
      errors.phone = 'Enter a valid phone number (8–15 digits).';
    if (!data.industry.trim()) errors.industry = 'Please enter your industry sector.';
    if (!data.serviceRequired) errors.serviceRequired = 'Please select the service required.';
    if (!data.message.trim()) errors.message = 'Please describe your hiring or partnership requirement.';
  }
  return errors;
}

export function EnquirePage() {
  const { type } = useParams();
  const navigate = useNavigate();
  const activeKey = JOURNEYS.some((j) => j.key === type) ? type : 'student';
  const activeJourney = JOURNEYS.find((j) => j.key === activeKey);

  const [studentData, setStudentData] = useState(INITIAL_STUDENT);
  const [collegeData, setCollegeData] = useState(INITIAL_COLLEGE);
  const [corporateData, setCorporateData] = useState(INITIAL_CORPORATE);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [copied, setCopied] = useState(false);
  const [liveMsg, setLiveMsg] = useState('');
  const formRef = useRef(null);

  useEffect(() => {
    setTouched({});
    setErrors({});
    setSubmitError('');
    setSuccess(null);
    setLiveMsg('');
  }, [activeKey]);

  const currentData =
    activeKey === 'student'
      ? studentData
      : activeKey === 'college'
      ? collegeData
      : corporateData;

  const setFieldValue = (field, value) => {
    const updater = (prev) => {
      const next = { ...prev, [field]: value };
      // Modern Web Guidance: clear existing error immediately on input once valid
      if (touched[field] || errors[field]) {
        const nextErrors = validateFields(activeKey, next);
        setErrors((e) => {
          if (!nextErrors[field]) {
            const copy = { ...e };
            delete copy[field];
            return copy;
          }
          return e;
        });
      }
      return next;
    };
    if (activeKey === 'student') setStudentData(updater);
    else if (activeKey === 'college') setCollegeData(updater);
    else setCorporateData(updater);
  };

  const handleBlur = (field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    const fieldErrors = validateFields(activeKey, currentData);
    setErrors((prev) => {
      const next = { ...prev };
      if (fieldErrors[field]) {
        next[field] = fieldErrors[field];
        setLiveMsg(`${fieldErrors[field]}`);
      } else {
        delete next[field];
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    // Silent honeypot guard for bots
    if (currentData.website) {
      setSuccess({
        referenceId: 'MMCG-ENQ-RECEIVED',
        isPreviewMode: false,
        category: activeJourney.label,
      });
      return;
    }

    const validationErrors = validateFields(activeKey, currentData);
    const errorKeys = Object.keys(validationErrors);
    if (errorKeys.length > 0) {
      const allTouched = {};
      errorKeys.forEach((k) => {
        allTouched[k] = true;
      });
      setTouched((prev) => ({ ...prev, ...allTouched }));
      setErrors(validationErrors);
      setLiveMsg(`Please fix ${errorKeys.length} highlighted fields before submitting.`);
      // Move focus to the first invalid control
      const firstId = `${activeKey}-${errorKeys[0]}`;
      const el = document.getElementById(firstId);
      if (el) el.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { website: _ignored, ...cleanPayload } = currentData;
      const result = await submitEnquiry(activeJourney.category, cleanPayload);
      setSuccess({ ...result, category: activeJourney.label });
      setLiveMsg(`Enquiry submitted successfully. Reference ID ${result.referenceId}`);
    } catch (err) {
      setSubmitError(err.message);
      setLiveMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (activeKey === 'student') setStudentData(INITIAL_STUDENT);
    else if (activeKey === 'college') setCollegeData(INITIAL_COLLEGE);
    else setCorporateData(INITIAL_CORPORATE);
    setTouched({});
    setErrors({});
    setSubmitError('');
    setSuccess(null);
    setCopied(false);
  };

  const copyReference = async () => {
    if (!success?.referenceId) return;
    try {
      await navigator.clipboard.writeText(success.referenceId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be restricted
    }
  };

  return (
    <div className="bg-[#F7FAFC]/65 py-12 sm:py-16 lg:py-20">
      <Container>
        {/* Polite live region for dynamic error/success announcements */}
        <div role="status" aria-live="polite" className="visually-hidden">
          {liveMsg}
        </div>

        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <Badge tone={activeJourney.tone}>Enquiry Desk</Badge>
            <h1 className="text-page-title mt-4 font-bold text-[#123B45]">
              Connect With MMCG India Solution
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-[0.96rem] leading-relaxed text-[#718096]">
              Choose your enquiry track below. Every submission receives a unique reference number
              and routes directly to our responsible team.
            </p>
          </div>

          {/* Journey Selector Tabs */}
          <div
            role="tablist"
            aria-label="Enquiry type"
            className="mt-8 grid grid-cols-1 gap-2 rounded-[14px] border border-[#E8EDF2] bg-white p-1.5 shadow-[0_1px_2px_rgba(18,59,69,0.03)] sm:grid-cols-3"
          >
            {JOURNEYS.map((journey) => {
              const Icon = journey.icon;
              const isActive = journey.key === activeKey;
              return (
                <button
                  key={journey.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => navigate(`/enquire/${journey.key}`)}
                  className={`relative flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-[0.875rem] font-semibold transition-colors ${
                    isActive ? 'text-white' : 'text-[#718096] hover:bg-[#F7FAFC] hover:text-[#123B45]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mmcg-enquiry-tab"
                      transition={{ duration: 0.24, ease: EASE_PREMIUM }}
                      className="absolute inset-0 rounded-[10px] bg-[#123B45]"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                  <span className="relative z-10">{journey.label}</span>
                </button>
              );
            })}
          </div>

          {/* Form Card */}
          <div className="mt-6 rounded-[18px] border border-[#E8EDF2] bg-white p-6 shadow-[0_1px_2px_rgba(18,59,69,0.04),0_12px_32px_rgba(18,59,69,0.04)] sm:p-9">
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.98, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: EASE_PREMIUM }}
                  className="py-6 text-center"
                >
                  <motion.div
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1, duration: 0.35, ease: EASE_PREMIUM }}
                    className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E6F7F2] text-[#19A987]"
                  >
                    <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                  </motion.div>
                  <h2 className="mt-5 text-[1.5rem] font-semibold text-[#123B45]">
                    {success.category} Received
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-[0.93rem] text-[#718096]">
                    Thank you for reaching out to MMCG India Solution Private Limited. Please save
                    your unique reference number for future follow-ups.
                  </p>

                  <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-[12px] border border-[#E8EDF2] bg-[#F7FAFC] px-5 py-3">
                    <div className="text-left">
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#718096]">
                        Enquiry Reference ID
                      </p>
                      <p className="tabular-nums text-[1.1rem] font-bold text-[#123B45]">
                        {success.referenceId}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={copyReference}
                      aria-label="Copy reference number"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8EDF2] bg-white text-[#123B45] transition-colors hover:bg-[#EAF3FF]"
                    >
                      {copied ? <Check className="h-4 w-4 text-[#19A987]" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>

                  {success.isPreviewMode && (
                    <p className="mx-auto mt-5 max-w-lg rounded-xl border border-[#d6e6ff] bg-[#EAF3FF]/70 px-4 py-3 text-[0.83rem] leading-relaxed text-[#123B45]">
                      {success.message}
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <Button variant="primary" onClick={handleReset}>
                      Submit Another Enquiry
                    </Button>
                    <Button as={Link} to="/" variant="secondary">
                      Return to Home
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key={activeKey}
                  ref={formRef}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: EASE_PREMIUM }}
                  onSubmit={handleSubmit}
                  aria-labelledby="enquiry-form-heading"
                  noValidate
                >
                  <div className="border-b border-[#E8EDF2] pb-5">
                    <h2 id="enquiry-form-heading" className="text-[1.28rem] font-semibold text-[#123B45]">
                      {activeJourney.heading}
                    </h2>
                    <p className="mt-1.5 text-[0.9rem] text-[#718096]">{activeJourney.subtitle}</p>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="mt-5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]"
                    >
                      {submitError}
                    </div>
                  )}

                  {/* Accessible honeypot field */}
                  <div className="visually-hidden" aria-hidden="true">
                    <label htmlFor={`${activeKey}-website`}>Leave this field empty</label>
                    <input
                      id={`${activeKey}-website`}
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={currentData.website}
                      onChange={(e) => setFieldValue('website', e.target.value)}
                    />
                  </div>

                  {activeKey === 'student' && (
                    <div className="mt-6 space-y-5">
                      <InputField
                        id="student-fullName"
                        label="Full Name"
                        required
                        autoComplete="name"
                        enterKeyHint="next"
                        value={studentData.fullName}
                        onChange={(e) => setFieldValue('fullName', e.target.value)}
                        onBlur={() => handleBlur('fullName')}
                        error={errors.fullName}
                      />
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <InputField
                          id="student-email"
                          label="Email"
                          type="email"
                          required
                          autoComplete="email"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          hint="Format: you@example.com"
                          value={studentData.email}
                          onChange={(e) => setFieldValue('email', e.target.value)}
                          onBlur={() => handleBlur('email')}
                          error={errors.email}
                        />
                        <InputField
                          id="student-mobile"
                          label="Mobile Number"
                          type="tel"
                          inputMode="tel"
                          required
                          autoComplete="tel"
                          hint="Include country code if outside India"
                          value={studentData.mobile}
                          onChange={(e) => setFieldValue('mobile', e.target.value)}
                          onBlur={() => handleBlur('mobile')}
                          error={errors.mobile}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <InputField
                          id="student-collegeName"
                          label="College Name"
                          required
                          autoComplete="organization"
                          value={studentData.collegeName}
                          onChange={(e) => setFieldValue('collegeName', e.target.value)}
                          onBlur={() => handleBlur('collegeName')}
                          error={errors.collegeName}
                        />
                        <InputField
                          id="student-qualification"
                          label="Qualification"
                          required
                          placeholder="e.g., B.E. / B.Tech / BCA / MBA"
                          value={studentData.qualification}
                          onChange={(e) => setFieldValue('qualification', e.target.value)}
                          onBlur={() => handleBlur('qualification')}
                          error={errors.qualification}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <SelectField
                          id="student-interestedService"
                          label="Interested Service"
                          required
                          options={STUDENT_SERVICE_OPTIONS}
                          value={studentData.interestedService}
                          onChange={(e) => setFieldValue('interestedService', e.target.value)}
                          onBlur={() => handleBlur('interestedService')}
                          error={errors.interestedService}
                        />
                        <SelectField
                          id="student-interestedCourse"
                          label="Interested Course"
                          required
                          options={COURSE_OPTIONS}
                          value={studentData.interestedCourse}
                          onChange={(e) => setFieldValue('interestedCourse', e.target.value)}
                          onBlur={() => handleBlur('interestedCourse')}
                          error={errors.interestedCourse}
                        />
                      </div>
                      <TextareaField
                        id="student-message"
                        label="Message"
                        required
                        placeholder="Tell us about your learning or placement goals..."
                        value={studentData.message}
                        onChange={(e) => setFieldValue('message', e.target.value)}
                        onBlur={() => handleBlur('message')}
                        error={errors.message}
                      />
                      <CheckboxField
                        id="student-privacyConsent"
                        label="I agree to allow MMCG India Solution Private Limited to store this enquiry and contact me regarding training, internship, or placement opportunities."
                        required
                        checked={studentData.privacyConsent}
                        onChange={(e) => setFieldValue('privacyConsent', e.target.checked)}
                        onBlur={() => handleBlur('privacyConsent')}
                        error={errors.privacyConsent}
                      />
                    </div>
                  )}

                  {activeKey === 'college' && (
                    <div className="mt-6 space-y-5">
                      <InputField
                        id="college-institutionName"
                        label="Institution Name"
                        required
                        autoComplete="organization"
                        value={collegeData.institutionName}
                        onChange={(e) => setFieldValue('institutionName', e.target.value)}
                        onBlur={() => handleBlur('institutionName')}
                        error={errors.institutionName}
                      />
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <InputField
                          id="college-contactPerson"
                          label="Contact Person"
                          required
                          autoComplete="name"
                          value={collegeData.contactPerson}
                          onChange={(e) => setFieldValue('contactPerson', e.target.value)}
                          onBlur={() => handleBlur('contactPerson')}
                          error={errors.contactPerson}
                        />
                        <InputField
                          id="college-officialEmail"
                          label="Official Email"
                          type="email"
                          required
                          autoComplete="email"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={collegeData.officialEmail}
                          onChange={(e) => setFieldValue('officialEmail', e.target.value)}
                          onBlur={() => handleBlur('officialEmail')}
                          error={errors.officialEmail}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <InputField
                          id="college-mobile"
                          label="Mobile Number"
                          type="tel"
                          inputMode="tel"
                          required
                          autoComplete="tel"
                          value={collegeData.mobile}
                          onChange={(e) => setFieldValue('mobile', e.target.value)}
                          onBlur={() => handleBlur('mobile')}
                          error={errors.mobile}
                        />
                        <InputField
                          id="college-institutionLocation"
                          label="Institution Location"
                          required
                          placeholder="City, State"
                          value={collegeData.institutionLocation}
                          onChange={(e) => setFieldValue('institutionLocation', e.target.value)}
                          onBlur={() => handleBlur('institutionLocation')}
                          error={errors.institutionLocation}
                        />
                      </div>
                      <SelectField
                        id="college-partnershipInterest"
                        label="Partnership Interest"
                        required
                        options={COLLEGE_PARTNERSHIP_OPTIONS}
                        value={collegeData.partnershipInterest}
                        onChange={(e) => setFieldValue('partnershipInterest', e.target.value)}
                        onBlur={() => handleBlur('partnershipInterest')}
                        error={errors.partnershipInterest}
                      />
                      <TextareaField
                        id="college-message"
                        label="Message"
                        required
                        placeholder="Share student cohort details, preferred semester schedule, or partnership goals..."
                        value={collegeData.message}
                        onChange={(e) => setFieldValue('message', e.target.value)}
                        onBlur={() => handleBlur('message')}
                        error={errors.message}
                      />
                    </div>
                  )}

                  {activeKey === 'corporate' && (
                    <div className="mt-6 space-y-5">
                      <InputField
                        id="corporate-companyName"
                        label="Company Name"
                        required
                        autoComplete="organization"
                        value={corporateData.companyName}
                        onChange={(e) => setFieldValue('companyName', e.target.value)}
                        onBlur={() => handleBlur('companyName')}
                        error={errors.companyName}
                      />
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <InputField
                          id="corporate-contactPerson"
                          label="Contact Person"
                          required
                          autoComplete="name"
                          value={corporateData.contactPerson}
                          onChange={(e) => setFieldValue('contactPerson', e.target.value)}
                          onBlur={() => handleBlur('contactPerson')}
                          error={errors.contactPerson}
                        />
                        <InputField
                          id="corporate-officialEmail"
                          label="Official Email"
                          type="email"
                          required
                          autoComplete="email"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={corporateData.officialEmail}
                          onChange={(e) => setFieldValue('officialEmail', e.target.value)}
                          onBlur={() => handleBlur('officialEmail')}
                          error={errors.officialEmail}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <InputField
                          id="corporate-phone"
                          label="Phone"
                          type="tel"
                          inputMode="tel"
                          required
                          autoComplete="tel"
                          value={corporateData.phone}
                          onChange={(e) => setFieldValue('phone', e.target.value)}
                          onBlur={() => handleBlur('phone')}
                          error={errors.phone}
                        />
                        <InputField
                          id="corporate-industry"
                          label="Industry"
                          required
                          placeholder="e.g., IT Services, Manufacturing, FinTech"
                          value={corporateData.industry}
                          onChange={(e) => setFieldValue('industry', e.target.value)}
                          onBlur={() => handleBlur('industry')}
                          error={errors.industry}
                        />
                      </div>
                      <SelectField
                        id="corporate-serviceRequired"
                        label="Service Required"
                        required
                        options={CORPORATE_SERVICE_OPTIONS}
                        value={corporateData.serviceRequired}
                        onChange={(e) => setFieldValue('serviceRequired', e.target.value)}
                        onBlur={() => handleBlur('serviceRequired')}
                        error={errors.serviceRequired}
                      />
                      <TextareaField
                        id="corporate-message"
                        label="Message"
                        required
                        placeholder="Share role profiles, tentative timelines, or internship-to-hire requirements..."
                        value={corporateData.message}
                        onChange={(e) => setFieldValue('message', e.target.value)}
                        onBlur={() => handleBlur('message')}
                        error={errors.message}
                      />
                    </div>
                  )}

                  <div className="mt-8 flex flex-col gap-3 border-t border-[#E8EDF2] pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[0.8rem] text-[#718096]">
                      Fields marked <span className="text-[#b91c1c]">*</span> are required.
                    </p>
                    <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                      {submitting ? 'Submitting Enquiry...' : `Submit ${activeJourney.label}`}
                    </Button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Container>
    </div>
  );
}
