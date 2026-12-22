import React from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckSquare,
  CalendarClock,
  Layers,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, Section, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Reveal } from '../components/ui/MotionPrimitives';

const CORPORATE_CAPABILITIES = [
  {
    icon: Briefcase,
    title: 'Recruitment Requirements & Job Mandates',
    description:
      'Publish full-time, graduate trainee, or internship mandates with clear eligibility, skills, and hiring timelines inside the Corporate Portal.',
  },
  {
    icon: CheckSquare,
    title: 'Candidate Shortlisting & Pipeline Tracking',
    description:
      'Review applicant profiles, academic details, skills, and resumes, then advance candidates cleanly through structured hiring stages.',
  },
  {
    icon: CalendarClock,
    title: 'Interview Coordination',
    description:
      'Coordinate interview rounds and candidate status updates with clear audit notes shared transparently across campus and HR teams.',
  },
  {
    icon: GraduationCap,
    title: 'Corporate Training & Upskilling Enquiries',
    description:
      'Request custom technical, analytical, or workplace readiness programs tailored to your onboarding cohorts or engineering teams.',
  },
];

export function CorporatePartnershipsPage() {
  return (
    <>
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/70 py-16 lg:py-22">
        <Container>
          <div className="max-w-3xl">
            <Badge tone="gold">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Enterprise Talent Partnerships
            </Badge>
            <h1 className="text-page-title mt-5 font-semibold text-[#183B35]">
              Reliable Corporate Hiring Pipelines &amp; Custom Workforce Training.
            </h1>
            <p className="mt-4 text-[1.02rem] leading-relaxed text-[#5D645F]">
              MMCG works with employers, startups, and corporate HR teams to streamline campus
              recruitment, internship-to-hire drives, candidate shortlisting, and custom corporate
              training requirements through one dedicated operational platform.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to="/enquire/corporate" variant="primary" size="lg">
                Start Corporate Enquiry
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button as={Link} to="/portal/login?role=INDUSTRY" variant="secondary" size="lg">
                Open Corporate Portal
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <Section>
        <Container>
          <SectionHeader
            eyebrow="Employer Operations"
            title="Built for clear hiring execution from mandate to selection"
            description="Every partner company gets isolated Corporate Portal access to post requirements, review applicants, and submit training requests."
          />
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {CORPORATE_CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <Reveal key={cap.title} delay={idx * 0.05}>
                  <div className="h-full rounded-[16px] border border-[#E5E1D8] bg-white p-6 transition-colors hover:border-[#C6A96B]">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-[11px] border border-[#C6E2DA] bg-[#E6F4F0] text-[#183B35]">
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

      <Section className="border-t border-[#E5E1D8] bg-[#F7F5EF]/50">
        <Container>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-[18px] border border-[#E5E1D8] bg-white p-7">
              <Badge tone="emerald">Recruitment Mandate</Badge>
              <h2 className="mt-3 text-[1.35rem] font-semibold text-[#183B35]">
                Campus &amp; Internship Hiring
              </h2>
              <p className="mt-2 text-[0.92rem] leading-relaxed text-[#5D645F]">
                Share role descriptions, skill requirements, compensation bands, and preferred
                timelines. We coordinate pre-screened candidate pipelines and interview rounds.
              </p>
              <div className="mt-5">
                <Button as={Link} to="/enquire/corporate" variant="primary" size="md">
                  Submit Hiring Requirement
                </Button>
              </div>
            </div>

            <div className="rounded-[18px] border border-[#E5E1D8] bg-white p-7">
              <Badge tone="gold">Team Upskilling</Badge>
              <h2 className="mt-3 text-[1.35rem] font-semibold text-[#183B35]">
                Corporate Training Requirements
              </h2>
              <p className="mt-2 text-[0.92rem] leading-relaxed text-[#5D645F]">
                Need structured onboarding or role-specific training for an incoming graduate batch
                or internal team? Send your curriculum scope, batch size, and preferred delivery mode.
              </p>
              <div className="mt-5">
                <Button as={Link} to="/enquire/training" variant="secondary" size="md">
                  Submit Training Requirement
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
export default CorporatePartnershipsPage;
