import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { RECRUITMENT_PROCESS_STEPS } from '../data/siteData';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export function RecruitmentProcessPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/60 py-16 lg:py-20">
        <Container>
          <Badge tone="gold">Recruitment Process</Badge>
          <h1 className="text-page-title mt-4 max-w-[20ch] font-bold text-[#183B35]">
            Clear Stages for Both Employers and Candidates.
          </h1>
          <p className="mt-4 max-w-[64ch] text-[1rem] leading-relaxed text-[#5D645F]">
            Every hiring mandate moves through a transparent, auditable six-stage process. Employers
            only pay upon verified agreement terms; candidates never pay anything.
          </p>
        </Container>
      </section>

      <section className="py-16 lg:py-20">
        <Container>
          <div className="space-y-5">
            {RECRUITMENT_PROCESS_STEPS.map((s) => (
              <div
                key={s.step}
                className="grid grid-cols-1 gap-5 rounded-[18px] border border-[#E5E1D8] bg-white p-6 md:grid-cols-12 md:items-center md:p-7"
              >
                <div className="md:col-span-4">
                  <span className="inline-flex rounded-full border border-[#E4D3AA] bg-[#F6F0E2] px-3 py-1 text-[0.7rem] font-bold tracking-[0.08em] text-[#7C6330]">
                    STAGE {s.step}
                  </span>
                  <h2 className="mt-3 text-[1.2rem] font-semibold text-[#183B35]">{s.title}</h2>
                </div>
                <div className="rounded-xl bg-[#F7F5EF]/70 p-4 md:col-span-4">
                  <p className="text-[0.7rem] font-bold uppercase tracking-wider text-[#183B35]">
                    Employer View
                  </p>
                  <p className="mt-1.5 text-[0.86rem] leading-relaxed text-[#5D645F]">{s.employer}</p>
                </div>
                <div className="rounded-xl border border-[#C6E2DA]/70 bg-[#E6F4F0]/45 p-4 md:col-span-4">
                  <p className="text-[0.7rem] font-bold uppercase tracking-wider text-[#183B35]">
                    Candidate View (Free)
                  </p>
                  <p className="mt-1.5 text-[0.86rem] leading-relaxed text-[#5D645F]">{s.candidate}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-[20px] border border-[#E5E1D8] bg-[#F7F5EF] p-8 text-center">
            <SectionHeader
              eyebrow="Get Started"
              title="Choose Your Track"
              description="Whether you are hiring for a critical mandate or exploring your next role, everything begins here."
              align="center"
            />
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button as={Link} to="/for-employers" variant="primary">
                Submit Hiring Requirement
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button as={Link} to="/find-jobs" variant="secondary">
                Find Jobs (Free)
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
export default RecruitmentProcessPage;
