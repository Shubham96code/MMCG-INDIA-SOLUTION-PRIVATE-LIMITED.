import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { TRAINING_PROGRAMS } from '../data/siteData';
import { submitEnquiry } from '../services/enquiryService';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { InputField, TextareaField } from '../components/ui/FormFields';
import { Modal } from '../components/ui/Modal';
import { Reveal } from '../components/ui/MotionPrimitives';

const CATEGORIES = ['All', 'Technical', 'Aptitude', 'Communication'];

export function TrainingPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedId, setExpandedId] = useState(TRAINING_PROGRAMS[0].id);
  const [modalCourse, setModalCourse] = useState(null);
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    collegeName: '',
    message: '',
  });
  const [regError, setRegError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const visiblePrograms =
    selectedCategory === 'All'
      ? TRAINING_PROGRAMS
      : TRAINING_PROGRAMS.filter((p) => p.category === selectedCategory);

  const openRegistration = (course) => {
    setModalCourse(course);
    setRegError('');
    setConfirmation(null);
    setRegForm({ fullName: '', email: '', mobile: '', collegeName: '', message: '' });
  };

  const handleRegSubmit = async (e) => {
    e.preventDefault();
    if (!regForm.fullName.trim() || !regForm.email.trim() || !regForm.mobile.trim()) {
      setRegError('Please fill in your full name, email address, and mobile number.');
      return;
    }
    setRegError('');
    setSubmitting(true);
    try {
      const res = await submitEnquiry('STUDENT', {
        ...regForm,
        interestedService: 'Student Training',
        interestedCourse: modalCourse?.title || '',
        privacyConsent: true,
        source: 'TRAINING_REGISTRATION_MODAL',
      });
      setConfirmation(res);
    } catch (err) {
      setRegError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="border-b border-[#E8EDF2] bg-[#F7FAFC]/70 py-16 lg:py-22">
        <Container>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <Badge tone="blue">Training &amp; Skill Development</Badge>
              <h1 className="text-page-title mt-4 font-bold text-[#123B45]">
                Structured Programs Built for Workplace Readiness.
              </h1>
              <p className="mt-5 text-[1.02rem] leading-[1.68] text-[#718096]">
                Every training track blends domain fundamentals, assessment practice, and
                professional communication so students enter interviews prepared.
              </p>
            </div>
            <div className="shrink-0">
              <Button as={Link} to="/enquire/student" variant="primary" size="lg">
                Request Training Details
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* Programs Directory */}
      <section className="border-b border-[#E8EDF2] py-18 lg:py-22">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="text-[1.45rem] font-semibold text-[#123B45]">Training Tracks</h2>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter training tracks">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[40px] rounded-full border px-4 py-1.5 text-[0.84rem] font-medium transition-colors ${
                      active
                        ? 'border-[#123B45] bg-[#123B45] text-white'
                        : 'border-[#E8EDF2] bg-white text-[#718096] hover:border-[#cbd5e1] hover:text-[#123B45]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 space-y-5">
            {visiblePrograms.map((program) => {
              const isOpen = expandedId === program.id;
              return (
                <Reveal key={program.id}>
                  <article className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
                    <div className="p-6 sm:p-8">
                      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                        <div className="max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={program.tone}>{program.category}</Badge>
                            {program.programType && <Badge tone="ivory">{program.programType}</Badge>}
                            <Badge tone="neutral">{program.format}</Badge>
                            {program.feeAmount > 0 && (
                              <Badge tone="emerald">
                                ₹{Number(program.feeAmount).toLocaleString('en-IN')} Fee
                              </Badge>
                            )}
                          </div>
                          <h3 className="mt-3 text-[1.32rem] font-semibold text-[#123B45]">
                            {program.title}
                          </h3>
                          <p className="mt-2.5 text-[0.93rem] leading-relaxed text-[#718096]">
                            {program.summary}
                          </p>
                          <p className="mt-3 text-[0.84rem] text-[#293638]">
                            <span className="font-semibold text-[#123B45]">Eligibility: </span>
                            {program.eligibility}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
                          {program.feeAmount > 0 && (
                            <Button
                              as={Link}
                              to="/portal/login?role=STUDENT"
                              variant="primary"
                              size="md"
                            >
                              Enroll &amp; Pay ₹{Number(program.feeAmount).toLocaleString('en-IN')}
                            </Button>
                          )}
                          <Button
                            variant={program.feeAmount > 0 ? 'secondary' : 'primary'}
                            size="md"
                            onClick={() => openRegistration(program)}
                          >
                            Enquire Free
                          </Button>
                          <button
                            type="button"
                            onClick={() => setExpandedId(isOpen ? null : program.id)}
                            aria-expanded={isOpen}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[#E8EDF2] px-4 py-2 text-[0.86rem] font-medium text-[#123B45] transition-colors hover:bg-[#F7FAFC]"
                          >
                            {isOpen ? 'Hide Syllabus' : 'View Syllabus'}
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Skills Covered */}
                      <div className="mt-5 flex flex-wrap gap-2">
                        {program.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-[#E8EDF2] bg-[#F7FAFC] px-3 py-1 text-[0.78rem] font-medium text-[#293638]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      {isOpen && (
                        <div className="mt-6 border-t border-[#E8EDF2] pt-5">
                          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#0F766E]">
                            Core Modules Covered
                          </p>
                          <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {program.modules.map((mod, idx) => (
                              <li
                                key={mod}
                                className="flex items-start gap-2.5 rounded-xl border border-[#E8EDF2] bg-[#F7FAFC]/70 p-3.5 text-[0.87rem] text-[#293638]"
                              >
                                <span className="tabular-nums text-[0.75rem] font-bold text-[#19A987]">
                                  0{idx + 1}
                                </span>
                                <span>{mod}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Institutional Training CTA */}
      <section className="bg-[#F7FAFC]/60 py-18">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[18px] border border-[#c8eee2] bg-white p-8 lg:flex-row lg:items-center lg:p-10">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-[#0F766E]">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span className="text-[0.72rem] font-semibold uppercase tracking-[0.08em]">
                  Custom Institutional Batches
                </span>
              </div>
              <h2 className="mt-2 text-[1.45rem] font-semibold text-[#123B45]">
                Need Semester-Aligned Training for Your College?
              </h2>
              <p className="mt-2 text-[0.92rem] text-[#718096]">
                Our Training Manager collaborates with placement cells to design cohort-specific
                readiness schedules aligned with your academic calendar.
              </p>
            </div>
            <Button as={Link} to="/enquire/college" variant="emerald" size="lg">
              Discuss College Batch
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </section>

      {/* Course Registration Modal */}
      <Modal
        open={Boolean(modalCourse)}
        onClose={() => setModalCourse(null)}
        title={confirmation ? 'Registration Received' : `Register Interest — ${modalCourse?.title || ''}`}
        subtitle={
          confirmation
            ? 'Please keep your enquiry reference ID for follow-up.'
            : 'Submit your details and our Training Manager will respond with upcoming batch schedules.'
        }
      >
        {confirmation ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E6F7F2] text-[#19A987]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 text-sm text-[#718096]">Reference Number</p>
            <p className="tabular-nums mt-1 text-lg font-bold text-[#123B45]">
              {confirmation.referenceId}
            </p>
            {confirmation.isPreviewMode && (
              <p className="mt-3 rounded-lg border border-[#d6e6ff] bg-[#EAF3FF] px-3.5 py-2.5 text-[0.8rem] text-[#123B45]">
                {confirmation.message}
              </p>
            )}
            <div className="mt-6 flex justify-center">
              <Button variant="primary" onClick={() => setModalCourse(null)}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRegSubmit} className="space-y-4" noValidate>
            {regError && (
              <div role="alert" className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-sm text-[#b91c1c]">
                {regError}
              </div>
            )}
            <InputField
              id="reg-full-name"
              label="Full Name"
              required
              autoComplete="name"
              value={regForm.fullName}
              onChange={(e) => setRegForm((p) => ({ ...p, fullName: e.target.value }))}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                id="reg-email"
                label="Email Address"
                type="email"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={regForm.email}
                onChange={(e) => setRegForm((p) => ({ ...p, email: e.target.value }))}
              />
              <InputField
                id="reg-mobile"
                label="Mobile Number"
                type="tel"
                inputMode="tel"
                required
                autoComplete="tel"
                value={regForm.mobile}
                onChange={(e) => setRegForm((p) => ({ ...p, mobile: e.target.value }))}
              />
            </div>
            <InputField
              id="reg-college"
              label="College / Institution Name"
              value={regForm.collegeName}
              onChange={(e) => setRegForm((p) => ({ ...p, collegeName: e.target.value }))}
            />
            <TextareaField
              id="reg-message"
              label="Questions or Preferred Timeline"
              rows={3}
              value={regForm.message}
              onChange={(e) => setRegForm((p) => ({ ...p, message: e.target.value }))}
            />
            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="secondary" onClick={() => setModalCourse(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {submitting ? 'Submitting...' : 'Submit Registration'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
