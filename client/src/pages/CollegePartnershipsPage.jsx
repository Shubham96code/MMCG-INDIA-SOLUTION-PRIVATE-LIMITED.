import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Users,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { BUSINESS_WORKFLOW_STAGES } from '../data/siteData';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, Section, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Reveal } from '../components/ui/MotionPrimitives';

const COLLEGE_CAPABILITIES = [
  {
    icon: Users,
    title: 'Student Cohort Records',
    description:
      'Maintain structured rosters of placement-eligible students across branches, graduation years, and readiness stages.',
  },
  {
    icon: GraduationCap,
    title: 'Training Batch Management',
    description:
      'Coordinate technical, aptitude, and communication training batches aligned with semester calendars and faculty schedules.',
  },
  {
    icon: ClipboardCheck,
    title: 'Placement Reports & Drives',
    description:
      'Track drive cycles, eligible counts, shortlists, and verified placement outcomes transparently inside the College Portal.',
  },
  {
    icon: FileText,
    title: 'Agreements & MoU Records',
    description:
      'Keep partnership scopes, signed MoU statuses, and institutional documentation organized in one auditable record.',
  },
];

export function CollegePartnershipsPage() {
  return (
    <>
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/70 py-16 lg:py-22">
        <Container>
          <div className="max-w-3xl">
            <Badge tone="emerald">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              Institutional Collaboration
            </Badge>
            <h1 className="text-page-title mt-5 font-semibold text-[#183B35]">
              Structured College Partnerships Built for Measurable Readiness.
            </h1>
            <p className="mt-4 text-[1.02rem] leading-relaxed text-[#5D645F]">
              MMCG partners with colleges, universities, and Training &amp; Placement Offices (TPOs)
              to deliver semester-aligned training batches, transparent placement coordination, and
              organized institutional documentation — without inflated promises.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to="/enquire/college" variant="primary" size="lg">
                Start College Partnership Enquiry
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button as={Link} to="/portal/login?role=COLLEGE" variant="secondary" size="lg">
                Open College Portal
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <Section>
        <Container>
          <SectionHeader
            eyebrow="Institutional Platform Capabilities"
            title="Everything a placement cell needs to coordinate with MMCG"
            description="Partner institutions receive a dedicated College Portal connected directly to our leadership operations team."
          />
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {COLLEGE_CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <Reveal key={cap.title} delay={idx * 0.05}>
                  <div className="h-full rounded-[16px] border border-[#E5E1D8] bg-white p-6 transition-colors hover:border-[#C6A96B]">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-[11px] border border-[#E4D3AA] bg-[#F6F0E2] text-[#183B35]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="mt-4 text-[1.15rem] font-semibold text-[#183B35]">
                      {cap.title}
                    </h2>
                    <p className="mt-2 text-[0.92rem] leading-relaxed text-[#5D645F]">
                      {cap.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </Section>

      <Section className="border-y border-[#E5E1D8] bg-[#F7F5EF]/50">
        <Container>
          <SectionHeader
            eyebrow="Transparent Engagement Lifecycle"
            title="Our 9-stage institutional partnership workflow"
            description="Every college engagement moves through clear, auditable stages from initial enquiry through delivery and completion."
          />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-9">
            {BUSINESS_WORKFLOW_STAGES.map((stage, i) => (
              <div
                key={stage.key}
                className="flex flex-col rounded-[12px] border border-[#E5E1D8] bg-white p-3.5"
              >
                <span className="font-display text-[0.68rem] font-bold tracking-[0.08em] text-[#C6A96B]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="mt-1.5 text-[0.82rem] font-semibold text-[#183B35]">
                  {stage.label}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-[16px] border border-[#E5E1D8] bg-white p-6">
            <h3 className="text-[1rem] font-semibold text-[#183B35]">
              What is included in a typical campus MoU discussion?
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 text-[0.9rem] text-[#5D645F] sm:grid-cols-2">
              {[
                'Batch size, branch scope, and academic schedule mapping',
                'Technical, aptitude, and communication module syllabus',
                'Trainer assignment and diagnostic readiness checkpoints',
                'Placement drive coordination & corporate HR alignment',
                'Dedicated College Portal access for roster & reports',
                'Written commercial proposal and transparent invoicing terms',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A96B]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[20px] border border-[#E5E1D8] bg-[#183B35] p-8 text-white sm:flex-row sm:items-center lg:p-10">
            <div className="max-w-xl">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-[#C6A96B]">
                Campus Collaboration
              </p>
              <h2 className="mt-2 text-[1.5rem] font-semibold text-white">
                Ready to discuss a semester training or placement partnership?
              </h2>
              <p className="mt-2 text-[0.92rem] text-white/80">
                Submit an official college enquiry and our four co-founders will review and follow
                up with a structured discussion schedule.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button as={Link} to="/enquire/college" variant="gold" size="lg">
                College Enquiry
              </Button>
              <Button as={Link} to="/enquire/training" variant="secondary" size="lg">
                Training Requirement
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
export default CollegePartnershipsPage;
