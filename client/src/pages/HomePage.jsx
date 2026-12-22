import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  BRAND,
  TWO_JOURNEYS,
  RECRUITMENT_SERVICES,
  RECRUITMENT_PROCESS_STEPS,
  WHY_MMCG_PILLARS,
  LEADERSHIP_ROLES,
} from '../data/siteData';
import { getPublicJobs } from '../services/portalService';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Reveal, StaggerGroup, StaggerItem, EASE_PREMIUM } from '../components/ui/MotionPrimitives';

export function HomePage() {
  const [recentJobs, setRecentJobs] = useState([]);

  useEffect(() => {
    let active = true;
    getPublicJobs()
      .then((jobs) => {
        if (active) setRecentJobs((jobs || []).slice(0, 3));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-white">
      {/* 1. HERO — Premium Minimalist Editorial Split */}
      <section className="relative overflow-hidden border-b border-[#E5E1D8] bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] bg-[#F7F5EF] lg:block"
        />
        <Container className="relative py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 rounded-full border border-[#E4D3AA] bg-[#F6F0E2]/80 px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[#183B35]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#C6A96B]" aria-hidden="true" />
                {BRAND.tagline}
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: EASE_PREMIUM }}
                className="text-hero mt-6 max-w-[15ch] font-bold text-[#183B35]"
              >
                Precision Placement &amp; Recruitment for Modern Employers.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14, ease: EASE_PREMIUM }}
                className="mt-5 max-w-[56ch] text-[1.03rem] leading-[1.68] text-[#5D645F]"
              >
                {BRAND.name} operates exclusively as a placement and recruitment firm connecting
                qualified candidates with hiring companies through transparent agreements, curated
                shortlisting, and verified joining tracking.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.46, delay: 0.22, ease: EASE_PREMIUM }}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                <Button as={Link} to="/find-jobs" variant="primary" size="lg">
                  Find Jobs (Free)
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button as={Link} to="/for-employers" variant="secondary" size="lg">
                  Hire Talent
                </Button>
              </motion.div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.83rem] font-medium text-[#5D645F]">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#C6A96B]" aria-hidden="true" />
                  Zero fees for candidates
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#183B35]" aria-hidden="true" />
                  Verified employer agreements
                </span>
              </div>
            </div>

            {/* Right Dual-Journey Panel */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE_PREMIUM }}
              className="lg:col-span-5"
            >
              <div className="space-y-4">
                {TWO_JOURNEYS.map((journey, idx) => {
                  const Icon = idx === 0 ? UserCheck : Building2;
                  return (
                    <div
                      key={journey.id}
                      className={`rounded-[18px] border bg-white p-6 shadow-[0_1px_2px_rgba(24,59,53,0.04),0_12px_32px_rgba(24,59,53,0.05)] ${
                        idx === 0 ? 'border-[#C6A96B]/70' : 'border-[#E5E1D8]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                              idx === 0
                                ? 'border-[#E4D3AA] bg-[#F6F0E2] text-[#7C6330]'
                                : 'border-[#C6E2DA] bg-[#E6F4F0] text-[#183B35]'
                            }`}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h2 className="text-[1.08rem] font-semibold text-[#183B35]">
                              {journey.title}
                            </h2>
                            <Badge tone={idx === 0 ? 'gold' : 'emerald'} className="mt-1">
                              {journey.badge}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <p className="mt-3.5 text-[0.88rem] leading-relaxed text-[#5D645F]">
                        {journey.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <Button as={Link} to={journey.primaryCta.to} variant={idx === 0 ? 'primary' : 'secondary'} size="sm">
                          {journey.primaryCta.label}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                        <Button as={Link} to={journey.secondaryCta.to} variant="ghost" size="sm">
                          {journey.secondaryCta.label}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* 2. LIVE PUBLISHED JOBS PREVIEW */}
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/50 py-16 lg:py-20">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeader
              eyebrow="Open Positions"
              title="Latest Published Job Opportunities"
              description="Verified roles managed directly with hiring employers. Always free for candidates to apply."
            />
            <Button as={Link} to="/find-jobs" variant="secondary" className="shrink-0 self-start sm:self-auto">
              View All Jobs
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {recentJobs.length === 0 ? (
            <div className="mt-10 rounded-[16px] border border-[#E5E1D8] bg-white p-10 text-center">
              <Briefcase className="mx-auto h-7 w-7 text-[#C6A96B]" />
              <p className="mt-3 font-medium text-[#183B35]">
                New employer openings are published directly through the Founder CRM.
              </p>
              <Button as={Link} to="/find-jobs" variant="secondary" size="sm" className="mt-4">
                Browse Job Board
              </Button>
            </div>
          ) : (
            <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {recentJobs.map((job) => (
                <StaggerItem key={job._id}>
                  <article className="flex h-full flex-col rounded-[16px] border border-[#E5E1D8] bg-white p-6 transition-all hover:border-[#C6A96B] hover:shadow-[0_12px_28px_rgba(24,59,53,0.06)]">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="emerald">{(job.employmentType || job.type || 'FULL_TIME').replace(/_/g, ' ')}</Badge>
                      <span className="text-[0.76rem] font-medium text-[#7C6330]">{job.mode}</span>
                    </div>
                    <h3 className="mt-4 text-[1.08rem] font-semibold text-[#183B35]">{job.title}</h3>
                    <p className="mt-1 text-[0.86rem] font-medium text-[#5D645F]">{job.companyName}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[0.78rem] text-[#5D645F]">
                      {job.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#C6A96B]" />
                          {job.location}
                        </span>
                      )}
                      {job.salaryRange && <span className="font-medium text-[#183B35]">{job.salaryRange}</span>}
                    </div>
                    <p className="mt-3 line-clamp-2 flex-1 text-[0.85rem] text-[#5D645F]">{job.description}</p>
                    <div className="mt-5 pt-4 border-t border-[#EFECE4]">
                      <Button as={Link} to="/find-jobs" variant="secondary" size="sm" className="w-full">
                        View &amp; Apply Free
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </Container>
      </section>

      {/* 3. CORE RECRUITMENT SERVICES */}
      <section id="services" className="border-b border-[#E5E1D8] bg-white py-16 lg:py-22">
        <Container>
          <SectionHeader
            eyebrow="What We Do"
            title="Exclusive Placement & Recruitment Services"
            description="Focused strictly on matching talent with verified corporate hiring mandates — no training courses or candidate subscriptions."
          />
          <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RECRUITMENT_SERVICES.map((svc) => (
              <StaggerItem key={svc.num}>
                <div className="h-full rounded-[16px] border border-[#E5E1D8] bg-white p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[0.76rem] font-bold tracking-[0.1em] text-[#C6A96B]">
                      {svc.num}
                    </span>
                    <Badge tone="ivory">{svc.tag}</Badge>
                  </div>
                  <h3 className="mt-5 text-[1.06rem] font-semibold text-[#183B35]">{svc.title}</h3>
                  <p className="mt-2.5 text-[0.87rem] leading-relaxed text-[#5D645F]">{svc.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 4. RECRUITMENT PROCESS PREVIEW */}
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/50 py-16 lg:py-20">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeader
              eyebrow="How It Works"
              title="A Disciplined Six-Stage Hiring Workflow"
              description="From signed employer agreement through verified joining confirmation and transparent invoicing."
            />
            <Button as={Link} to="/recruitment-process" variant="secondary" className="shrink-0">
              Full Process
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {RECRUITMENT_PROCESS_STEPS.map((s) => (
              <Reveal key={s.step}>
                <div className="h-full rounded-[16px] border border-[#E5E1D8] bg-white p-6">
                  <span className="text-[0.72rem] font-bold tracking-[0.1em] text-[#7C6330]">
                    STAGE {s.step}
                  </span>
                  <h3 className="mt-2 text-[1.04rem] font-semibold text-[#183B35]">{s.title}</h3>
                  <p className="mt-2 text-[0.85rem] leading-relaxed text-[#5D645F]">{s.employer}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 5. WHY CHOOSE MMCG */}
      <section className="border-b border-[#E5E1D8] bg-white py-16 lg:py-20">
        <Container>
          <SectionHeader
            eyebrow="Our Commitment"
            title="Built on Transparency for Both Sides"
            description="Every workflow honors strict candidate protection and verifiable employer billing."
          />
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {WHY_MMCG_PILLARS.map((p) => (
              <div key={p.num} className="rounded-[16px] border border-[#E5E1D8] border-t-2 border-t-[#C6A96B] bg-[#F7F5EF]/45 p-6">
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#7C6330]">{p.num}</p>
                <h3 className="mt-3 text-[1.02rem] font-semibold text-[#183B35]">{p.title}</h3>
                <p className="mt-2 text-[0.86rem] leading-relaxed text-[#5D645F]">{p.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 6. EQUAL 4-FOUNDER GOVERNANCE */}
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/50 py-16 lg:py-20">
        <Container>
          <SectionHeader
            eyebrow="Leadership"
            title="Four Founders. Equal Super Admin Governance."
            description="All four founder accounts hold identical platform permissions and accountability logs with zero hierarchy."
          />
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_ROLES.map((f) => (
              <div key={f.initials} className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl text-[0.9rem] font-bold ${
                    f.tone === 'forest'
                      ? 'bg-[#183B35] text-[#C6A96B]'
                      : 'bg-[#F6F0E2] text-[#7C6330] border border-[#E4D3AA]'
                  }`}
                >
                  {f.initials}
                </span>
                <h3 className="mt-4 text-[1.04rem] font-semibold text-[#183B35]">{f.name}</h3>
                <p className="text-[0.76rem] font-semibold text-[#7C6330]">{f.role}</p>
                <p className="mt-2.5 text-[0.84rem] leading-relaxed text-[#5D645F]">{f.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 7. FINAL CTA */}
      <section className="bg-white py-16 lg:py-20">
        <Container>
          <div className="rounded-[22px] border border-[#E4D3AA] bg-[#F7F5EF] px-6 py-12 text-center sm:px-12">
            <Users className="mx-auto h-7 w-7 text-[#183B35]" aria-hidden="true" />
            <h2 className="text-section mt-4 font-bold text-[#183B35]">
              Ready to Hire or Take Your Next Career Step?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[0.96rem] text-[#5D645F]">
              Candidates explore and apply free of charge. Employers submit recruitment mandates and
              engage on clear agreement terms.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Button as={Link} to="/find-jobs" variant="primary" size="lg">
                Find Jobs (Free)
              </Button>
              <Button as={Link} to="/for-employers" variant="secondary" size="lg">
                Submit Hiring Requirement
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
export default HomePage;
