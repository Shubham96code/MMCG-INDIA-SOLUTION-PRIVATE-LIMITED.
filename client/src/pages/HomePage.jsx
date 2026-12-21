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
  blue: 'bg-[#EAF3FF] text-[#123B45] border-[#d6e6ff]',
  emerald: 'bg-[#E6F7F2] text-[#0F766E] border-[#c8eee2]',
  pink: 'bg-[#FCE7F3] text-[#9D174D] border-[#f9d0e6]',
  neutral: 'bg-[#F7FAFC] text-[#123B45] border-[#E8EDF2]',
};

export function HomePage() {
  const [activeTrack, setActiveTrack] = useState('training');

  return (
    <div className="bg-white">
      {/* 1. HERO — Concept 1 Asymmetric Architectural Editorial Split */}
      <section className="relative overflow-hidden border-b border-[#E8EDF2] bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] bg-[#F7FAF9]/85 lg:block"
        />
        <Container className="relative py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 rounded-full border border-[#E8EDF2] bg-[#F7FAFC] px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[#123B45]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#19A987]" aria-hidden="true" />
                {BRAND.tagline}
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: EASE_PREMIUM }}
                className="text-hero mt-6 max-w-[15ch] font-bold text-[#123B45]"
              >
                Structured Talent Readiness for Campuses and Corporates.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.14, ease: EASE_PREMIUM }}
                className="mt-5 max-w-[58ch] text-[1.03rem] leading-[1.68] text-[#718096]"
              >
                {BRAND.name} builds direct, accountable pathways between students, educational
                institutions, and corporate hiring teams through disciplined skill training,
                placement support, and industry-aligned programs.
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

            {/* Right Structured Light-Theme Ecosystem Preview */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: EASE_PREMIUM }}
              className="lg:col-span-5"
            >
              <div className="rounded-[18px] border border-[#E8EDF2] bg-white p-5 shadow-[0_1px_2px_rgba(18,59,69,0.04),0_12px_36px_rgba(18,59,69,0.06)] sm:p-6">
                <div className="flex items-center justify-between gap-3 border-b border-[#E8EDF2] pb-4">
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#718096]">
                      MMCG Ecosystem
                    </p>
                    <h2 className="mt-0.5 text-[1.05rem] font-semibold text-[#123B45]">
                      Core Operational Tracks
                    </h2>
                  </div>
                  <Badge tone="emerald">Active Framework</Badge>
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
                            ? 'border-[#cbd5e1] bg-[#F7FAF9] shadow-[0_2px_10px_rgba(18,59,69,0.05)]'
                            : 'border-[#E4ECE9] bg-white hover:bg-[#F7FAF9]/70'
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
                                TONE_ICON_BG[track.tone]
                              }`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[0.92rem] font-semibold text-[#123B45]">
                                  {track.title}
                                </span>
                                <Badge tone={track.tone}>{track.audience}</Badge>
                              </div>
                              <p className="mt-1 text-[0.82rem] leading-relaxed text-[#718096]">
                                {track.summary}
                              </p>
                              {isSelected && (
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {track.deliverables.map((d) => (
                                    <span
                                      key={d}
                                      className="rounded-md border border-[#E4ECE9] bg-white px-2 py-0.5 text-[0.72rem] font-medium text-[#293638]"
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
                          <div className="border-t border-[#E4ECE9] px-3.5 py-2.5">
                            <Link
                              to={track.to}
                              className="group inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-[#123B45] transition-colors hover:text-[#19A987]"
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

      {/* PLATFORM ARCHITECTURE & CAPABILITIES STRIP (Factual Framework Metrics) */}
      <section aria-label="Platform capabilities overview" className="border-b border-[#E4ECE9] bg-[#F7FAF9]">
        <Container className="py-10">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-0 md:divide-x md:divide-[#E4ECE9]">
            {[
              {
                value: 6,
                suffix: '',
                label: 'Core Business Mandates',
                sub: 'Training, Placements, Internships & Connect',
              },
              {
                value: 4,
                suffix: '',
                label: 'Dedicated Founder Tracks',
                sub: 'Super Admin, Training, Placement & Ops',
              },
              {
                value: 3,
                suffix: '',
                label: 'Stakeholder Portals',
                sub: 'Student, College / TPO & Corporate HR',
              },
              {
                value: 100,
                suffix: '%',
                label: 'Reference-Tracked Enquiries',
                sub: 'Unique ID, Routing & Status Audit',
              },
            ].map((item, idx) => (
              <Reveal key={item.label} delay={idx * 0.04} y={8} className={idx > 0 ? 'md:pl-8 md:pr-4' : 'md:pr-4'}>
                <p className="font-display text-[2rem] font-bold leading-none tracking-tight text-[#123B45] sm:text-[2.25rem]">
                  <AnimatedCounter value={item.value} suffix={item.suffix} />
                </p>
                <p className="mt-2 text-[0.88rem] font-semibold text-[#123B45]">{item.label}</p>
                <p className="mt-0.5 text-[0.78rem] leading-snug text-[#718096]">{item.sub}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 2. THREE-AUDIENCE ECOSYSTEM GATEWAY (from Concept 2) */}
      <section className="border-b border-[#E4ECE9] bg-white py-16 lg:py-20">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#0f766e]">
                  Choose Your Pathway
                </p>
                <h2 className="mt-2 text-section font-semibold text-[#123B45]">
                  One Unified Gateway for Three Stakeholders
                </h2>
              </div>
              <p className="max-w-md text-[0.9rem] text-[#718096]">
                Every enquiry routes directly to the dedicated MMCG team responsible for your track.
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
                    className={`group flex h-full flex-col justify-between rounded-[14px] border border-[#E8EDF2] border-t-[3px] ${item.accentBorder} bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(18,59,69,0.07)]`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-[10px] border ${
                            TONE_ICON_BG[item.tone]
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <Badge tone={item.tone}>{item.badge}</Badge>
                      </div>
                      <h3 className="mt-5 text-[1.2rem] font-semibold text-[#123B45]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-[0.9rem] leading-relaxed text-[#718096]">
                        {item.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[#F7FAFC] border border-[#E8EDF2] px-2.5 py-0.5 text-[0.73rem] font-medium text-[#293638]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex items-center gap-1.5 border-t border-[#F1F5F9] pt-4 text-[0.875rem] font-semibold text-[#123B45] transition-colors group-hover:text-[#19A987]">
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

      {/* 3. CORE BUSINESS SERVICES — Numbered Editorial Directory (Concept 1) */}
      <section id="services" className="scroll-mt-24 border-b border-[#E4ECE9] bg-[#F7FAF9]/55 py-20 lg:py-24">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeader
                eyebrow="Core Business Services"
                title="Six Integrated Mandates Across the Talent Lifecycle"
              />
              <p className="max-w-sm text-[0.9rem] leading-relaxed text-[#718096]">
                Every service operates under a unified quality framework connecting learners,
                academic institutions, and hiring organizations.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 divide-y divide-[#E8EDF2] border-y border-[#E8EDF2]">
            {CORE_SERVICES.map((service, idx) => (
              <Reveal key={service.num} delay={idx * 0.04} y={10}>
                <Link
                  to={service.to}
                  className="group grid grid-cols-1 items-center gap-3 py-5 transition-colors hover:bg-[#F7FAFC]/80 sm:grid-cols-12 sm:gap-6 sm:px-3"
                >
                  <span className="tabular-nums text-[0.82rem] font-semibold text-[#718096] sm:col-span-1">
                    {service.num}
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5 sm:col-span-4">
                    <h3 className="text-[1.08rem] font-semibold text-[#123B45] transition-colors group-hover:text-[#19A987]">
                      {service.title}
                    </h3>
                    <Badge tone={service.tone}>{service.tag}</Badge>
                  </div>
                  <p className="text-[0.9rem] leading-relaxed text-[#718096] sm:col-span-6">
                    {service.description}
                  </p>
                  <div className="hidden justify-end sm:col-span-1 sm:flex">
                    <ArrowRight
                      className="h-4 w-4 text-[#718096] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#123B45]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 4. ABOUT MMCG — Split Narrative */}
      <section className="border-b border-[#E4ECE9] bg-white py-20 lg:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <p className="mb-3 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#0f766e]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#19A987]" aria-hidden="true" />
                About MMCG
              </p>
              <h2 className="text-section font-semibold text-[#123B45]">
                Built to Close the Campus-to-Corporate Execution Gap.
              </h2>
              <div className="mt-6">
                <Button as={Link} to="/about" variant="secondary" size="md">
                  Learn About Our Mission
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-7">
              <p className="text-[1.03rem] leading-[1.7] text-[#293638]">
                {BRAND.name} is an India-focused talent readiness, training, and placement
                organization. We work across three interdependent pillars—Students, Colleges, and
                Corporates—to replace fragmented hiring with structured preparation and transparent
                institutional coordination.
              </p>
              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#E8EDF2] pt-7 sm:grid-cols-3">
                <div>
                  <h3 className="text-[0.95rem] font-semibold text-[#123B45]">For Students</h3>
                  <p className="mt-1.5 text-[0.86rem] leading-relaxed text-[#718096]">
                    Focused skill development, internship access, and structured interview
                    readiness.
                  </p>
                </div>
                <div>
                  <h3 className="text-[0.95rem] font-semibold text-[#123B45]">For Colleges</h3>
                  <p className="mt-1.5 text-[0.86rem] leading-relaxed text-[#718096]">
                    Curriculum-aligned training delivery and coordinated placement cell support.
                  </p>
                </div>
                <div>
                  <h3 className="text-[0.95rem] font-semibold text-[#123B45]">For Corporates</h3>
                  <p className="mt-1.5 text-[0.86rem] leading-relaxed text-[#718096]">
                    Dependable talent sourcing aligned with real operational and technical
                    requirements.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 5. TRAINING & PLACEMENT SPOTLIGHT */}
      <section className="border-b border-[#E8EDF2] bg-white py-20 lg:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Training Panel */}
            <Reveal>
              <div className="flex h-full flex-col justify-between rounded-[16px] border border-[#E4ECE9] bg-[#F7FAF9]/75 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(18,59,69,0.06)] sm:p-9">
                <div>
                  <div className="flex items-center justify-between">
                    <Badge tone="blue">Training &amp; Skill Development</Badge>
                    <BookOpen className="h-5 w-5 text-[#123B45]" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-[1.65rem] font-semibold leading-tight text-[#123B45]">
                    Practical Readiness Before Day One.
                  </h2>
                  <p className="mt-3 text-[0.94rem] leading-relaxed text-[#718096]">
                    Our training programs are structured around real workplace expectations—combining
                    domain fundamentals, problem-solving, and professional communication.
                  </p>
                  <div className="mt-6 divide-y divide-[#E8EDF2] border-y border-[#E8EDF2] bg-white/80 px-4 rounded-xl">
                    {[
                      ['Technical & Domain Foundation', 'Core Track'],
                      ['Aptitude & Analytical Reasoning', 'Assessment Prep'],
                      ['Workplace & Interview Communication', 'Soft Skills'],
                    ].map(([label, meta]) => (
                      <div key={label} className="flex items-center justify-between gap-4 py-3.5 text-[0.875rem]">
                        <span className="font-medium text-[#123B45]">{label}</span>
                        <span className="shrink-0 text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-[#718096]">
                          {meta}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-6">
                  <Button as={Link} to="/training" variant="secondary" size="md">
                    Explore Training Programs
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </Reveal>

            {/* Placement Panel */}
            <Reveal delay={0.08}>
              <div className="flex h-full flex-col justify-between rounded-[16px] border border-[#E4ECE9] bg-[#F7FAF9]/75 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(18,59,69,0.06)] sm:p-9">
                <div>
                  <div className="flex items-center justify-between">
                    <Badge tone="emerald">Placement &amp; Career Opportunities</Badge>
                    <TrendingUp className="h-5 w-5 text-[#19A987]" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-[1.65rem] font-semibold leading-tight text-[#123B45]">
                    Direct Pathways to Internships &amp; Roles.
                  </h2>
                  <p className="mt-3 text-[0.94rem] leading-relaxed text-[#718096]">
                    We coordinate structured placement drives and internship opportunities so
                    qualified candidates connect with verified corporate hiring mandates.
                  </p>
                  <div className="mt-6 divide-y divide-[#E8EDF2] border-y border-[#E8EDF2] bg-white/80 px-4 rounded-xl">
                    {[
                      ['Structured Campus & Pool Drives', 'Placement Desk'],
                      ['Guided Internship Opportunities', 'Work Exposure'],
                      ['Candidate Profiling & Role Matching', 'HR Alignment'],
                    ].map(([label, meta]) => (
                      <div key={label} className="flex items-center justify-between gap-4 py-3.5 text-[0.875rem]">
                        <span className="font-medium text-[#123B45]">{label}</span>
                        <span className="shrink-0 text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-[#0F766E]">
                          {meta}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-6">
                  <Button as={Link} to="/placement" variant="secondary" size="md">
                    View Placement Services
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 6. INDUSTRY CONNECT — 4-Stage Workflow Bridge (Concept 2) */}
      <section className="border-b border-[#E4ECE9] bg-[#F7FAF9] py-20 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Industry Connect Workflow"
              title="How MMCG Bridges Academia and Enterprise"
              description="A repeatable four-stage operating model keeping students, institutions, and corporate HR teams aligned from baseline readiness to hiring."
              align="center"
            />
          </Reveal>

          <StaggerGroup className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {INDUSTRY_WORKFLOW.map((item, idx) => (
              <StaggerItem key={item.stage} className="relative flex">
                <div className="flex w-full flex-col rounded-[14px] border border-[#E4ECE9] bg-white p-6 shadow-[0_1px_2px_rgba(18,59,69,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(18,59,69,0.06)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[#0F766E]">
                      {item.stage}
                    </span>
                    {idx < INDUSTRY_WORKFLOW.length - 1 && (
                      <ArrowRight
                        className="hidden h-4 w-4 text-[#94a3b8] lg:block"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <h3 className="mt-3 text-[1.08rem] font-semibold text-[#123B45]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[0.875rem] leading-relaxed text-[#718096]">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 7. COLLEGE & CORPORATE PARTNERSHIPS */}
      <section className="border-b border-[#E8EDF2] bg-white py-20 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Institutional & Enterprise Collaboration"
              title="College & Corporate Partnerships"
            />
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="flex h-full flex-col justify-between rounded-[16px] border border-[#E4ECE9] bg-white p-7 shadow-[0_1px_2px_rgba(18,59,69,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(18,59,69,0.06)] sm:p-8">
                <div>
                  <Badge tone="emerald">College Partnerships</Badge>
                  <h3 className="mt-4 text-[1.45rem] font-semibold text-[#123B45]">
                    For Educational Institutions &amp; Placement Cells
                  </h3>
                  <p className="mt-3 text-[0.92rem] leading-relaxed text-[#718096]">
                    Partner with MMCG to strengthen student employability outcomes through
                    structured on-campus training and corporate drive coordination.
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {[
                      'Dedicated campus training schedules aligned to semester calendars',
                      'Coordinated corporate outreach for placement and internship drives',
                      'Transparent cohort readiness communication for institutional leadership',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[0.89rem] text-[#293638]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#19A987]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-7">
                  <Link
                    to="/enquire/college"
                    className="inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-[#123B45] transition-colors hover:text-[#19A987]"
                  >
                    Initiate College Partnership
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="flex h-full flex-col justify-between rounded-[16px] border border-[#E4ECE9] bg-white p-7 shadow-[0_1px_2px_rgba(18,59,69,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(18,59,69,0.06)] sm:p-8">
                <div>
                  <Badge tone="pink">Corporate Partnerships</Badge>
                  <h3 className="mt-4 text-[1.45rem] font-semibold text-[#123B45]">
                    For Companies &amp; Corporate HR Teams
                  </h3>
                  <p className="mt-3 text-[0.92rem] leading-relaxed text-[#718096]">
                    Streamline early-career hiring with pre-trained, role-assessed candidates
                    sourced across our partner academic network.
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {[
                      'Pre-screened talent aligned to your role and domain criteria',
                      'Structured internship-to-hire pipelines for reduced onboarding friction',
                      'Single-point coordination for campus drives and assessment logistics',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[0.89rem] text-[#293638]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#db2777]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-7">
                  <Link
                    to="/enquire/corporate"
                    className="inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-[#123B45] transition-colors hover:text-[#db2777]"
                  >
                    Explore Corporate Hiring
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 8. WHY CHOOSE MMCG — Architectural Pillars */}
      <section className="border-b border-[#E4ECE9] bg-[#F7FAF9]/70 py-20 lg:py-24">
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
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#718096]">
                    {pillar.num}
                  </p>
                  <h3 className="mt-2.5 text-[1.05rem] font-semibold text-[#123B45]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-[0.88rem] leading-relaxed text-[#718096]">
                    {pillar.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 9. FOUNDERS & LEADERSHIP — 4 Honest Role Columns */}
      <section className="border-b border-[#E8EDF2] bg-white py-20 lg:py-24">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <SectionHeader
                eyebrow="Founders & Leadership"
                title="Executive & Operational Governance"
              />
              <Button as={Link} to="/team" variant="secondary" size="sm">
                View Full Leadership Structure
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_ROLES.map((leader) => (
              <StaggerItem key={leader.initials}>
                <div className="flex h-full flex-col rounded-[14px] border border-[#E4ECE9] bg-[#F7FAF9]/55 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(18,59,69,0.06)]">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-[10px] border text-[0.85rem] font-bold tracking-wide ${
                      TONE_ICON_BG[leader.tone]
                    }`}
                  >
                    {leader.initials}
                  </span>
                  <h3 className="mt-4 text-[1.02rem] font-semibold text-[#123B45]">
                    {leader.role}
                  </h3>
                  <p className="mt-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#0F766E]">
                    {leader.focus}
                  </p>
                  <p className="mt-3 text-[0.85rem] leading-relaxed text-[#718096]">
                    {leader.summary}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 10. CONTACT CTA — Soft Baby Blue Conversion Band */}
      <section className="bg-white py-16 lg:py-20">
        <Container>
          <Reveal>
            <div className="rounded-[20px] border border-[#d6e6ff] bg-[#EAF3FF] p-8 sm:p-10 lg:p-12">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#123B45]/80">
                    Connect With Us
                  </p>
                  <h2 className="mt-2 text-section font-semibold text-[#123B45]">
                    Start a Conversation with MMCG India Solution.
                  </h2>
                  <p className="mt-3 max-w-lg text-[0.94rem] leading-relaxed text-[#293638]/80">
                    Select the enquiry track that matches your organization or career goal. Every
                    request receives a unique reference number and routes directly to our team.
                  </p>
                </div>

                <div className="flex flex-col gap-3 lg:col-span-6">
                  {[
                    {
                      label: 'Student Training & Placement Enquiry',
                      dot: 'bg-[#123B45]',
                      to: '/enquire/student',
                    },
                    {
                      label: 'College Partnership Enquiry',
                      dot: 'bg-[#19A987]',
                      to: '/enquire/college',
                    },
                    {
                      label: 'Corporate Hiring & Connect Enquiry',
                      dot: 'bg-[#db2777]',
                      to: '/enquire/corporate',
                    },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group flex min-h-[52px] items-center justify-between rounded-[12px] border border-white/80 bg-white px-5 py-3 text-[0.9rem] font-semibold text-[#123B45] shadow-[0_1px_4px_rgba(18,59,69,0.06)] transition-all hover:border-[#cbd5e1] hover:shadow-[0_6px_18px_rgba(18,59,69,0.09)]"
                    >
                      <span className="flex items-center gap-3">
                        <span className={`h-2 w-2 rounded-full ${item.dot}`} aria-hidden="true" />
                        {item.label}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[#718096] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#123B45]"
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
