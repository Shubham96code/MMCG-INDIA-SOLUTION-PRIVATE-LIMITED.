import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  GraduationCap,
  Briefcase,
  Building2,
  Handshake,
  CheckCircle2,
  BookOpen,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';
import {
  BRAND,
  ECOSYSTEM_TRACKS,
  AUDIENCE_GATEWAYS,
  CORE_SERVICES,
  INDUSTRY_WORKFLOW,
  BUSINESS_WORKFLOW_STAGES,
  WHY_CHOOSE_PILLARS,
  LEADERSHIP_ROLES,
} from '../data/siteData';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
  AnimatedCounter,
  EASE_PREMIUM,
} from '../components/ui/MotionPrimitives';

const TRACK_ICONS = {
  training: BookOpen,
  placement: TrendingUp,
  industry: Handshake,
};

const GATEWAY_ICONS = {
  student: GraduationCap,
  college: Building2,
  corporate: Briefcase,
};

const TONE_ICON_BG = {
  gold: 'bg-[#F6F0E2] text-[#7C6330] border-[#E4D3AA]',
  emerald: 'bg-[#E6F4F0] text-[#183B35] border-[#C6E2DA]',
  ivory: 'bg-[#F7F5EF] text-[#183B35] border-[#E5E1D8]',
  neutral: 'bg-[#F7F5EF] text-[#183B35] border-[#E5E1D8]',
};

export function HomePage() {
  const [activeTrack, setActiveTrack] = useState('training');

  return (
    <div className="bg-white">
      {/* 1. HERO — Minimalist Luxury Editorial Split */}
      <section className="relative overflow-hidden border-b border-[#E5E1D8] bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[39%] bg-[#F7F5EF] lg:block"
        />
        <Container className="relative py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 rounded-full border border-[#E4D3AA] bg-[#F6F0E2]/70 px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[#183B35]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#C6A96B]" aria-hidden="true" />
                {BRAND.tagline}
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: EASE_PREMIUM }}
                className="text-hero mt-6 max-w-[16ch] font-bold text-[#183B35]"
              >
                Structured Talent Readiness for Campuses and Corporates.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.14, ease: EASE_PREMIUM }}
                className="mt-5 max-w-[58ch] text-[1.03rem] leading-[1.68] text-[#5D645F]"
              >
                {BRAND.name} operates a unified business, training, placement, and industry
                partnership platform connecting students, educational institutions, and corporate
                employers with full operational transparency.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.22, ease: EASE_PREMIUM }}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                <Button as={Link} to="/#services" variant="primary" size="lg">
                  Explore Our Services
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button as={Link} to="/enquire" variant="secondary" size="lg">
                  Connect With Us
                </Button>
              </motion.div>
            </div>

            {/* Right Interactive Verticals Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: EASE_PREMIUM }}
              className="lg:col-span-5"
            >
              <div className="rounded-[18px] border border-[#E5E1D8] bg-white p-5 shadow-[0_1px_2px_rgba(24,59,53,0.04),0_12px_36px_rgba(24,59,53,0.06)] sm:p-6">
                <div className="flex items-center justify-between gap-3 border-b border-[#E5E1D8] pb-4">
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#7C6330]">
                      MMCG Business Verticals
                    </p>
                    <h2 className="mt-0.5 text-[1.05rem] font-semibold text-[#183B35]">
                      Three Core Operational Tracks
                    </h2>
                  </div>
                  <Badge tone="emerald">Active Platform</Badge>
                </div>

                <div className="mt-4 space-y-2.5">
                  {ECOSYSTEM_TRACKS.map((track) => {
                    const Icon = TRACK_ICONS[track.id];
                    const isSelected = activeTrack === track.id;
                    return (
                      <div
                        key={track.id}
                        className={`rounded-[12px] border transition-all duration-200 ${
                          isSelected
                            ? 'border-[#C6A96B] bg-[#F7F5EF] shadow-[0_2px_10px_rgba(24,59,53,0.05)]'
                            : 'border-[#E5E1D8] bg-white hover:bg-[#F7F5EF]/60'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveTrack(track.id)}
                          aria-expanded={isSelected}
                          className="w-full p-3.5 text-left"
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                                TONE_ICON_BG[track.tone] || TONE_ICON_BG.neutral
                              }`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[0.92rem] font-semibold text-[#183B35]">
                                  {track.title}
                                </span>
                                <Badge tone={track.tone}>{track.audience}</Badge>
                              </div>
                              <p className="mt-1 text-[0.82rem] leading-relaxed text-[#5D645F]">
                                {track.summary}
                              </p>
                              {isSelected && (
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {track.deliverables.map((d) => (
                                    <span
                                      key={d}
                                      className="rounded-md border border-[#E5E1D8] bg-white px-2 py-0.5 text-[0.72rem] font-medium text-[#252925]"
                                    >
                                      {d}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                        {isSelected && (
                          <div className="border-t border-[#E5E1D8] px-3.5 py-2.5">
                            <Link
                              to={track.to}
                              className="group inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-[#183B35] transition-colors hover:text-[#7C6330]"
                            >
                              Explore {track.title}
                              <ArrowRight
                                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </Link>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* PLATFORM ARCHITECTURE STRIP — Honest Structural Facts Only */}
      <section aria-label="Platform capabilities overview" className="border-b border-[#E5E1D8] bg-[#F7F5EF]">
        <Container className="py-10">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-0 md:divide-x md:divide-[#E5E1D8]">
            {[
              {
                value: 3,
                suffix: '',
                label: 'Business Verticals',
                sub: 'Placement, Training & Industry Connect',
              },
              {
                value: 4,
                suffix: '',
                label: 'Equal Super Admin Founders',
                sub: 'Zero Hierarchy • Individual Audit Logs',
              },
              {
                value: 9,
                suffix: '',
                label: 'Tracked Workflow Stages',
                sub: 'Enquiry through Verified Completion',
              },
              {
                value: 4,
                suffix: '',
                label: 'Dedicated Enquiry Desks',
                sub: 'Student, College, Corporate & Training',
              },
            ].map((item, idx) => (
              <Reveal key={item.label} delay={idx * 0.04} y={8} className={idx > 0 ? 'md:pl-8 md:pr-4' : 'md:pr-4'}>
                <p className="font-display text-[2rem] font-bold leading-none tracking-tight text-[#183B35] sm:text-[2.25rem]">
                  <AnimatedCounter value={item.value} suffix={item.suffix} />
                </p>
                <p className="mt-2 text-[0.88rem] font-semibold text-[#183B35]">{item.label}</p>
                <p className="mt-0.5 text-[0.78rem] leading-snug text-[#5D645F]">{item.sub}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 2. THREE-AUDIENCE ECOSYSTEM GATEWAY */}
      <section className="border-b border-[#E5E1D8] bg-white py-16 lg:py-20">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#7C6330]">
                  Stakeholder Portals
                </p>
                <h2 className="mt-2 text-section font-semibold text-[#183B35]">
                  One Unified Gateway for Three Stakeholders
                </h2>
              </div>
              <p className="max-w-md text-[0.9rem] text-[#5D645F]">
                Students, institutions, and corporate employers each operate inside dedicated,
                isolated portals connected to our leadership team.
              </p>
            </div>
          </Reveal>

          <StaggerGroup className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
            {AUDIENCE_GATEWAYS.map((item) => {
              const Icon = GATEWAY_ICONS[item.id];
              return (
                <StaggerItem key={item.id}>
                  <Link
                    to={item.to}
                    className={`group flex h-full flex-col justify-between rounded-[14px] border border-[#E5E1D8] border-t-[3px] ${item.accentBorder} bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(24,59,53,0.07)]`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-[10px] border ${
                            TONE_ICON_BG[item.tone] || TONE_ICON_BG.neutral
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <Badge tone={item.tone}>{item.badge}</Badge>
                      </div>
                      <h3 className="mt-5 text-[1.2rem] font-semibold text-[#183B35]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-[0.9rem] leading-relaxed text-[#5D645F]">
                        {item.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-[#E5E1D8] bg-[#F7F5EF] px-2.5 py-0.5 text-[0.73rem] font-medium text-[#252925]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex items-center gap-1.5 border-t border-[#F0EDE5] pt-4 text-[0.875rem] font-semibold text-[#183B35] transition-colors group-hover:text-[#7C6330]">
                      <span>{item.ctaLabel}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </Container>
      </section>

      {/* 3. CORE BUSINESS SERVICES */}
      <section id="services" className="scroll-mt-24 border-b border-[#E5E1D8] bg-[#F7F5EF]/55 py-20 lg:py-24">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeader
                eyebrow="Core Business Services"
                title="Six Integrated Mandates Across the Talent Lifecycle"
              />
              <p className="max-w-sm text-[0.9rem] leading-relaxed text-[#5D645F]">
                Every service operates under a unified quality framework connecting learners,
                academic institutions, and hiring organizations.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 divide-y divide-[#E5E1D8] border-y border-[#E5E1D8]">
            {CORE_SERVICES.map((service, idx) => (
              <Reveal key={service.num} delay={idx * 0.04} y={10}>
                <Link
                  to={service.to}
                  className="group grid grid-cols-1 items-center gap-3 py-5 transition-colors hover:bg-white/80 sm:grid-cols-12 sm:gap-6 sm:px-3"
                >
                  <span className="tabular-nums text-[0.82rem] font-semibold text-[#C6A96B] sm:col-span-1">
                    {service.num}
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5 sm:col-span-4">
                    <h3 className="text-[1.08rem] font-semibold text-[#183B35] transition-colors group-hover:text-[#7C6330]">
                      {service.title}
                    </h3>
                    <Badge tone={service.tone}>{service.tag}</Badge>
                  </div>
                  <p className="text-[0.9rem] leading-relaxed text-[#5D645F] sm:col-span-6">
                    {service.description}
                  </p>
                  <div className="hidden justify-end sm:col-span-1 sm:flex">
                    <ArrowRight
                      className="h-4 w-4 text-[#5D645F] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#183B35]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 4. ABOUT MMCG */}
      <section className="border-b border-[#E5E1D8] bg-white py-20 lg:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <p className="mb-3 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#7C6330]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C6A96B]" aria-hidden="true" />
                About MMCG
              </p>
              <h2 className="text-section font-semibold text-[#183B35]">
                Built as a Real Business Operating Platform, Not Just a Brochure.
              </h2>
              <div className="mt-6">
                <Button as={Link} to="/about" variant="secondary" size="md">
                  Learn About Our Mission
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-7">
              <p className="text-[1.03rem] leading-[1.7] text-[#252925]">
                {BRAND.name} brings candidate readiness, college partnership records, corporate
                hiring mandates, 9-stage deal tracking, and verified revenue accounting together
                under one disciplined platform governed equally by four co-founders.
              </p>
              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#E5E1D8] pt-7 sm:grid-cols-3">
                <div>
                  <h3 className="text-[0.95rem] font-semibold text-[#183B35]">For Students</h3>
                  <p className="mt-1.5 text-[0.86rem] leading-relaxed text-[#5D645F]">
                    Academic profiles, resume links, course progress, certificates, and applications.
                  </p>
                </div>
                <div>
                  <h3 className="text-[0.95rem] font-semibold text-[#183B35]">For Colleges</h3>
                  <p className="mt-1.5 text-[0.86rem] leading-relaxed text-[#5D645F]">
                    Student rosters, training batches, placement reports, and signed MoU records.
                  </p>
                </div>
                <div>
                  <h3 className="text-[0.95rem] font-semibold text-[#183B35]">For Corporates</h3>
                  <p className="mt-1.5 text-[0.86rem] leading-relaxed text-[#5D645F]">
                    Job mandates, candidate shortlisting, interviews, and custom training requests.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 5. 9-STAGE TRANSPARENT BUSINESS WORKFLOW */}
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF] py-20 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="End-to-End Business Workflow"
              title="From First Enquiry to Verified Completion"
              description="Every institutional, corporate, and training engagement moves cleanly through nine trackable operational stages inside the Founder CRM."
              align="center"
            />
          </Reveal>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-9">
            {BUSINESS_WORKFLOW_STAGES.map((stage, i) => (
              <div
                key={stage.key}
                className="flex flex-col rounded-[12px] border border-[#E5E1D8] bg-white p-3.5 text-center shadow-[0_1px_2px_rgba(24,59,53,0.03)]"
              >
                <span className="font-display text-[0.68rem] font-bold tracking-[0.08em] text-[#C6A96B]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="mt-1.5 text-[0.8rem] font-semibold text-[#183B35]">
                  {stage.label}
                </span>
              </div>
            ))}
          </div>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {INDUSTRY_WORKFLOW.map((item, idx) => (
              <StaggerItem key={item.stage} className="relative flex">
                <div className="flex w-full flex-col rounded-[14px] border border-[#E5E1D8] bg-white p-6 shadow-[0_1px_2px_rgba(24,59,53,0.03)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[#7C6330]">
                      {item.stage}
                    </span>
                    {idx < INDUSTRY_WORKFLOW.length - 1 && (
                      <ArrowRight className="hidden h-4 w-4 text-[#C6A96B] lg:block" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="mt-3 text-[1.08rem] font-semibold text-[#183B35]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[0.875rem] leading-relaxed text-[#5D645F]">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 6. DEDICATED COLLEGE & CORPORATE PARTNERSHIP SPOTLIGHT */}
      <section className="border-b border-[#E5E1D8] bg-white py-20 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Institutional & Enterprise Collaboration"
              title="College & Corporate Partnerships"
            />
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="flex h-full flex-col justify-between rounded-[16px] border border-[#E5E1D8] bg-[#F7F5EF]/50 p-7 sm:p-8">
                <div>
                  <Badge tone="emerald">College Partnerships</Badge>
                  <h3 className="mt-4 text-[1.45rem] font-semibold text-[#183B35]">
                    For Educational Institutions &amp; Placement Cells
                  </h3>
                  <p className="mt-3 text-[0.92rem] leading-relaxed text-[#5D645F]">
                    Manage student rosters, semester training batches, placement reports, and signed
                    MoU agreements inside one connected institutional portal.
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {[
                      'Campus training batches aligned to academic calendars',
                      'Placement drive coordination & outcome reporting',
                      'Organized agreement & MoU documentation records',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[0.89rem] text-[#252925]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#183B35]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-7 flex flex-wrap gap-4">
                  <Link
                    to="/college-partnerships"
                    className="inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-[#183B35] transition-colors hover:text-[#7C6330]"
                  >
                    Explore College Partnerships
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/enquire/college"
                    className="inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-[#5D645F] hover:text-[#183B35]"
                  >
                    Submit Enquiry
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="flex h-full flex-col justify-between rounded-[16px] border border-[#E5E1D8] bg-[#F7F5EF]/50 p-7 sm:p-8">
                <div>
                  <Badge tone="gold">Corporate Partnerships</Badge>
                  <h3 className="mt-4 text-[1.45rem] font-semibold text-[#183B35]">
                    For Companies &amp; Corporate HR Teams
                  </h3>
                  <p className="mt-3 text-[0.92rem] leading-relaxed text-[#5D645F]">
                    Post recruitment mandates, shortlist candidates, coordinate interviews, and
                    submit custom corporate upskilling requirements seamlessly.
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {[
                      'Pre-screened talent aligned to role and domain criteria',
                      'Candidate shortlisting & interview scheduling tools',
                      'Custom corporate training & onboarding programs',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[0.89rem] text-[#252925]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A96B]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-7 flex flex-wrap gap-4">
                  <Link
                    to="/corporate-partnerships"
                    className="inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-[#183B35] transition-colors hover:text-[#7C6330]"
                  >
                    Explore Corporate Partnerships
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/enquire/corporate"
                    className="inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-[#5D645F] hover:text-[#183B35]"
                  >
                    Submit Enquiry
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 7. WHY CHOOSE MMCG */}
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/70 py-20 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Why Choose MMCG"
              title="Operational Discipline at Every Step"
            />
          </Reveal>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_PILLARS.map((pillar) => (
              <StaggerItem key={pillar.num}>
                <div className={`border-t-2 ${pillar.accent} pt-5`}>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#7C6330]">
                    {pillar.num}
                  </p>
                  <h3 className="mt-2.5 text-[1.05rem] font-semibold text-[#183B35]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-[0.88rem] leading-relaxed text-[#5D645F]">
                    {pillar.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 8. FOUNDERS & LEADERSHIP — Equal 4 Super Admin Governance */}
      <section className="border-b border-[#E5E1D8] bg-white py-20 lg:py-24">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <SectionHeader
                eyebrow="Founders & Leadership"
                title="Four Co-Founders with Equal Governance"
              />
              <Button as={Link} to="/team" variant="secondary" size="sm">
                View Governance Structure
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_ROLES.map((leader) => (
              <StaggerItem key={leader.initials}>
                <div className="flex h-full flex-col rounded-[14px] border border-[#E5E1D8] bg-[#F7F5EF]/50 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C6A96B]">
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-[10px] border text-[0.85rem] font-bold tracking-wide ${
                        TONE_ICON_BG[leader.tone] || TONE_ICON_BG.emerald
                      }`}
                    >
                      {leader.initials}
                    </span>
                    <Badge tone="ivory">Equal Admin</Badge>
                  </div>
                  <h3 className="mt-4 text-[1.02rem] font-semibold text-[#183B35]">
                    {leader.name}
                  </h3>
                  <p className="mt-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#7C6330]">
                    {leader.role}
                  </p>
                  <p className="mt-3 text-[0.85rem] leading-relaxed text-[#5D645F]">
                    {leader.summary}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 9. CONTACT CTA — Forest Green & Champagne Gold Luxury Band with 4 Enquiry Links */}
      <section className="bg-white py-16 lg:py-20">
        <Container>
          <Reveal>
            <div className="rounded-[20px] border border-[#E5E1D8] bg-[#183B35] p-8 sm:p-10 lg:p-12">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.09em] text-[#C6A96B]">
                    Connect With Us
                  </p>
                  <h2 className="mt-2 text-section font-semibold text-white">
                    Start a Conversation with MMCG India Solution.
                  </h2>
                  <p className="mt-3 max-w-lg text-[0.94rem] leading-relaxed text-white/80">
                    Choose one of our four dedicated enquiry desks. Every submission gets a unique
                    tracking reference and alerts all four co-founders.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
                  {[
                    { label: 'Student Enquiry', to: '/enquire/student' },
                    { label: 'College Partnership', to: '/enquire/college' },
                    { label: 'Corporate Enquiry', to: '/enquire/corporate' },
                    { label: 'Training Requirement', to: '/enquire/training' },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group flex min-h-[54px] items-center justify-between rounded-[12px] border border-white/15 bg-white px-5 py-3 text-[0.9rem] font-semibold text-[#183B35] transition-all hover:bg-[#F7F5EF]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="h-2 w-2 rounded-full bg-[#C6A96B]" aria-hidden="true" />
                        {item.label}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[#5D645F] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#183B35]"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
