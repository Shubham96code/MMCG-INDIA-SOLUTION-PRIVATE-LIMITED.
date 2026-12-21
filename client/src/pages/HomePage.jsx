import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowDown,
  GraduationCap,
  Briefcase,
  Building2,
  Handshake,
  CheckCircle2,
  BookOpen,
  TrendingUp,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Layers,
  Cpu,
} from 'lucide-react';
import {
  BRAND,
  ECOSYSTEM_TRACKS,
  AUDIENCE_GATEWAYS,
  CORE_SERVICES,
  TRAINING_PROGRAMS,
  PLACEMENT_PROCESS,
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

const HeroScene3D = lazy(() => import('../components/three/HeroScene3D'));
const NetworkOrb3D = lazy(() => import('../components/three/NetworkOrb3D'));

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

const MARQUEE_ITEMS = [
  'Student Training',
  'Placement Solutions',
  'Internship Pipelines',
  'College Partnerships',
  'Corporate Hiring',
  'Industry Connect',
  'Module Progress Tracking',
  '4-Founder Governance',
];

const JOURNEY_BLUEPRINTS = [
  {
    tag: 'Student Journey',
    accent: 'from-[#142D28] via-[#101321] to-[#151B2E]',
    border: 'border-[#19A987]/30',
    title: 'Readiness-to-Role Pathway',
    summary:
      'From baseline diagnostic and technical modules to mock interview feedback, resume readiness, and verified job applications in one unified portal.',
    steps: ['Diagnostic & Skill Track', 'Interactive Progress Checklists', 'Shortlisting & Interview Prep'],
    to: '/portal/login?role=STUDENT',
    cta: 'Explore Student Portal',
  },
  {
    tag: 'Institutional Journey',
    accent: 'from-[#1B1836] via-[#101321] to-[#151B2E]',
    border: 'border-[#A99BFF]/30',
    title: 'Campus Placement Cell Alignment',
    summary:
      'Semester-aligned training calendars, structured employer outreach, and transparent cohort coordination built for college placement leaders.',
    steps: ['Semester Calendar Mapping', 'On-Campus Training Cohorts', 'Structured Drive Execution'],
    to: '/enquire/college',
    cta: 'Initiate College Partnership',
  },
  {
    tag: 'Enterprise Journey',
    accent: 'from-[#12262E] via-[#101321] to-[#151B2E]',
    border: 'border-[#9DE8C8]/25',
    title: 'Pre-Screened Hiring Pipeline',
    summary:
      'Direct role calibration with MMCG’s placement desk to source trained, role-assessed early-career candidates with single-point coordination.',
    steps: ['Role Mandate Calibration', 'Pre-Screened Candidate Shortlist', 'Streamlined HR Feedback Loop'],
    to: '/enquire/corporate',
    cta: 'Explore Corporate Hiring',
  },
];

export function HomePage() {
  const [activeTrack, setActiveTrack] = useState('training');
  const [activeProgramIdx, setActiveProgramIdx] = useState(0);
  const activeProgram = TRAINING_PROGRAMS[activeProgramIdx] || TRAINING_PROGRAMS[0];

  return (
    <div className="bg-[#101321] text-[#F5F4EF]">
      {/* 1. HERO — Full-Bleed Immersive 3D WebGL Stage (PeachWeb Inspiration) */}
      <section className="relative flex min-h-[calc(100dvh-76px)] items-center overflow-hidden border-b border-white/[0.07] bg-[#101321]">
        {/* Lazy-loaded Three.js WebGL centerpiece */}
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_42%,rgba(25,169,135,0.18),transparent_58%)]"
            />
          }
        >
          <HeroScene3D />
        </Suspense>

        {/* Subtle bottom-edge atmospheric fade into section 2 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#101321] to-transparent"
        />

        <Container className="relative z-10 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left Bold Editorial Headline */}
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 rounded-full border border-[#9DE8C8]/25 bg-[#142D28]/70 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-[#9DE8C8] backdrop-blur-md"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#19A987] shadow-[0_0_8px_#19A987]"
                  aria-hidden="true"
                />
                {BRAND.tagline}
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.58, delay: 0.06, ease: EASE_PREMIUM }}
                className="text-hero mt-6 max-w-[14ch] font-bold text-[#F5F4EF]"
              >
                Structured Talent Readiness for Campuses and Corporates.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.14, ease: EASE_PREMIUM }}
                className="mt-5 max-w-[54ch] text-[1.03rem] leading-[1.7] text-[#B4C0CE]"
              >
                {BRAND.name} builds direct, accountable pathways between students, educational
                institutions, and corporate hiring teams through disciplined skill training,
                placement support, and interactive digital operations.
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

            {/* Right Floating Glass Ecosystem Track Switcher + Scroll Dive-in Pill */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.2, ease: EASE_PREMIUM }}
              className="flex flex-col gap-3.5 lg:col-span-5"
            >
              <div className="mmcg-glass rounded-[22px] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-6">
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-[#9DE8C8]">
                      MMCG Ecosystem
                    </p>
                    <h2 className="mt-0.5 text-[1.02rem] font-semibold text-[#F5F4EF]">
                      Interactive Operational Tracks
                    </h2>
                  </div>
                  <Badge tone="emerald">3D Live</Badge>
                </div>

                <div className="mt-3.5 space-y-2">
                  {ECOSYSTEM_TRACKS.map((track) => {
                    const Icon = TRACK_ICONS[track.id];
                    const isSelected = activeTrack === track.id;
                    return (
                      <div
                        key={track.id}
                        className={`rounded-[14px] border transition-all duration-200 ${
                          isSelected
                            ? 'border-[#9DE8C8]/40 bg-[#142D28]/65 shadow-[0_0_24px_rgba(25,169,135,0.12)]'
                            : 'border-white/[0.08] bg-white/[0.03] hover:border-white/20'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveTrack(track.id)}
                          aria-expanded={isSelected}
                          className="w-full p-3 text-left"
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                                isSelected
                                  ? 'border-[#9DE8C8]/40 bg-[#19A987]/20 text-[#9DE8C8]'
                                  : 'border-white/10 bg-white/[0.05] text-[#CBD5E1]'
                              }`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[0.9rem] font-semibold text-[#F5F4EF]">
                                  {track.title}
                                </span>
                                <Badge tone={track.tone}>{track.audience}</Badge>
                              </div>
                              <p className="mt-1 text-[0.8rem] leading-relaxed text-[#A8B4C4]">
                                {track.summary}
                              </p>
                              {isSelected && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {track.deliverables.map((d) => (
                                    <span
                                      key={d}
                                      className="rounded-full border border-[#9DE8C8]/25 bg-[#101321]/70 px-2.5 py-0.5 text-[0.7rem] font-medium text-[#9DE8C8]"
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
                          <div className="border-t border-white/[0.08] px-3.5 py-2">
                            <Link
                              to={track.to}
                              className="group inline-flex items-center gap-1.5 text-[0.78rem] font-semibold text-[#9DE8C8] transition-colors hover:text-[#F5F4EF]"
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

              {/* PeachWeb-inspired "Scroll down & dive in" floating frosted pill */}
              <div className="hidden justify-end lg:flex">
                <a
                  href="#about"
                  className="mmcg-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.78rem] font-medium text-[#9DE8C8] transition-all hover:border-[#9DE8C8]/45 hover:text-[#F5F4EF]"
                >
                  <span>Scroll down &amp; dive in</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* 2. ABOUT MMCG & FACTUAL CAPABILITIES STRIP */}
      <section
        id="about"
        className="relative scroll-mt-24 border-b border-white/[0.07] bg-gradient-to-b from-[#101321] via-[#121D24] to-[#101321] py-20 lg:py-24"
      >
        <Container>
          {/* Factual Architecture Metrics */}
          <div className="grid grid-cols-2 gap-6 rounded-[24px] border border-white/[0.09] bg-[#151B2E]/65 p-6 backdrop-blur-xl sm:p-8 md:grid-cols-4 md:gap-0 md:divide-x md:divide-white/[0.08]">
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
              <Reveal
                key={item.label}
                delay={idx * 0.04}
                y={10}
                className={idx > 0 ? 'md:pl-8 md:pr-4' : 'md:pr-4'}
              >
                <p className="font-display text-[2.2rem] font-bold leading-none tracking-tight text-[#9DE8C8] sm:text-[2.6rem]">
                  <AnimatedCounter value={item.value} suffix={item.suffix} />
                </p>
                <p className="mt-2.5 text-[0.9rem] font-semibold text-[#F5F4EF]">{item.label}</p>
                <p className="mt-1 text-[0.78rem] leading-snug text-[#98A6B8]">{item.sub}</p>
              </Reveal>
            ))}
          </div>

          <div className="mt-16 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <p className="mb-3 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#9DE8C8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#19A987]" aria-hidden="true" />
                About MMCG
              </p>
              <h2 className="text-section font-semibold text-[#F5F4EF]">
                Built to Close the Campus-to-Corporate Execution Gap.
              </h2>
              <div className="mt-7">
                <Button as={Link} to="/about" variant="secondary" size="md">
                  Learn About Our Mission
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-7">
              <p className="text-[1.06rem] leading-[1.75] text-[#C2CEDB]">
                {BRAND.name} is an India-focused talent readiness, training, and placement
                organization. We unite three interdependent pillars—Students, Colleges, and
                Corporates—to replace fragmented hiring with structured preparation, digital
                tracking, and transparent institutional coordination.
              </p>
              <div className="mt-8 grid grid-cols-1 gap-5 border-t border-white/[0.08] pt-8 sm:grid-cols-3">
                {[
                  {
                    title: 'Structured Skill Rigor',
                    desc: 'Applied domain training, aptitude diagnostics, and mock interview panels.',
                  },
                  {
                    title: 'Verified Campus Coordination',
                    desc: 'Dedicated calendar mapping and transparent cohort communication.',
                  },
                  {
                    title: 'Enterprise HR Precision',
                    desc: 'Role-calibrated talent matching and single-point drive execution.',
                  },
                ].map((pt) => (
                  <div key={pt.title}>
                    <h3 className="text-[0.95rem] font-semibold text-[#9DE8C8]">{pt.title}</h3>
                    <p className="mt-1.5 text-[0.85rem] leading-relaxed text-[#98A6B8]">
                      {pt.desc}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 3. OUR SERVICES — Cascading Staggered 3-Stakeholder Bento + 6 Mandates Directory */}
      <section
        id="services"
        className="scroll-mt-24 border-b border-white/[0.07] bg-[#101321] py-20 lg:py-28"
      >
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeader
                eyebrow="Our Services"
                title="Three Stakeholder Gateways. Six Integrated Mandates."
                accent="lavender"
              />
              <p className="max-w-sm text-[0.92rem] leading-relaxed text-[#98A6B8]">
                Every enquiry routes directly to the dedicated MMCG team responsible for your track.
              </p>
            </div>
          </Reveal>

          {/* PeachWeb-inspired Cascading Staggered Cards */}
          <StaggerGroup className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 md:items-start">
            {AUDIENCE_GATEWAYS.map((item, idx) => {
              const Icon = GATEWAY_ICONS[item.id];
              const staggerOffset =
                idx === 1 ? 'md:mt-7' : idx === 2 ? 'md:mt-14' : '';
              const glowBorder =
                idx === 1
                  ? 'hover:border-[#19A987]/55 hover:shadow-[0_18px_46px_rgba(25,169,135,0.16)]'
                  : idx === 2
                  ? 'hover:border-[#A99BFF]/55 hover:shadow-[0_18px_46px_rgba(169,155,255,0.16)]'
                  : 'hover:border-[#9DE8C8]/50 hover:shadow-[0_18px_46px_rgba(157,232,200,0.14)]';
              return (
                <StaggerItem key={item.id} className={staggerOffset}>
                  <Link
                    to={item.to}
                    className={`group flex h-full flex-col justify-between rounded-[22px] border border-white/[0.1] bg-gradient-to-br from-[#172036] via-[#13192B] to-[#101321] p-7 transition-all duration-300 hover:-translate-y-1 ${glowBorder}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#9DE8C8]/25 bg-[#142D28]/80 text-[#9DE8C8]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <Badge tone={item.tone}>{item.badge}</Badge>
                      </div>
                      <h3 className="mt-6 text-[1.35rem] font-semibold text-[#F5F4EF]">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-[0.9rem] leading-relaxed text-[#98A6B8]">
                        {item.description}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[0.72rem] font-medium text-[#D8E0EB]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-7 flex items-center gap-2 border-t border-white/[0.08] pt-4 text-[0.88rem] font-semibold text-[#9DE8C8] transition-colors group-hover:text-[#F5F4EF]">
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

          {/* 6 Core Services Numbered Editorial Rows */}
          <div className="mt-20 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {CORE_SERVICES.map((service, idx) => (
              <Reveal key={service.num} delay={idx * 0.04} y={10}>
                <Link
                  to={service.to}
                  className="group grid grid-cols-1 items-center gap-3 py-6 transition-colors hover:bg-white/[0.03] sm:grid-cols-12 sm:gap-6 sm:px-4"
                >
                  <span className="tabular-nums font-display text-[0.85rem] font-semibold text-[#9DE8C8] sm:col-span-1">
                    {service.num}
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5 sm:col-span-4">
                    <h3 className="text-[1.14rem] font-semibold text-[#F5F4EF] transition-colors group-hover:text-[#9DE8C8]">
                      {service.title}
                    </h3>
                    <Badge tone={service.tone}>{service.tag}</Badge>
                  </div>
                  <p className="text-[0.9rem] leading-relaxed text-[#98A6B8] sm:col-span-6">
                    {service.description}
                  </p>
                  <div className="hidden justify-end sm:col-span-1 sm:flex">
                    <ArrowRight
                      className="h-4 w-4 text-[#98A6B8] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#9DE8C8]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 4. KINETIC CAPABILITY MARQUEE (PeachWeb Ribbon) */}
      <section
        aria-label="Capabilities marquee"
        className="mmcg-marquee-wrap overflow-hidden border-b border-white/[0.07] bg-[#142D28]/45 py-5"
      >
        <div className="mmcg-marquee-track flex items-center gap-4">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#9DE8C8]/25 bg-[#101321]/75 px-4 py-2 text-[0.82rem] font-semibold tracking-wide text-[#F5F4EF]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#19A987]" aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* 5. PLACEMENT SOLUTIONS — 3-Step Interactive Process Showcase */}
      <section className="border-b border-white/[0.07] bg-[#101321] py-20 lg:py-28">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <SectionHeader
                eyebrow="Placement Solutions"
                title="From Mandate Intake to Structured Hiring Drives"
                description="A disciplined, transparent execution workflow designed for campuses and corporate recruitment teams."
              />
              <Button as={Link} to="/placement" variant="secondary" size="md">
                View Placement Services
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <StaggerGroup className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PLACEMENT_PROCESS.map((item) => (
              <StaggerItem key={item.step}>
                <div className="flex h-full flex-col rounded-[20px] border border-white/[0.09] bg-[#151B2E]/80 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#19A987]/40">
                  <span className="font-display text-[0.76rem] font-bold uppercase tracking-[0.14em] text-[#9DE8C8]">
                    Step {item.step}
                  </span>
                  <h3 className="mt-3 text-[1.15rem] font-semibold text-[#F5F4EF]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[0.88rem] leading-relaxed text-[#98A6B8]">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 6. TRAINING PROGRAMS — Interactive Dark Showcase */}
      <section className="border-b border-white/[0.07] bg-gradient-to-b from-[#101321] via-[#13192B] to-[#101321] py-20 lg:py-28">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <SectionHeader
                eyebrow="Training Programs"
                title="Practical Readiness Before Day One"
                description="Select a track below to inspect its structured modules, eligibility, and core skills."
                accent="lavender"
              />
              <Button as={Link} to="/training" variant="emerald" size="md">
                Explore All Training
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Program Selector Rail */}
            <div className="space-y-3 lg:col-span-5">
              {TRAINING_PROGRAMS.map((prog, idx) => {
                const selected = idx === activeProgramIdx;
                return (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => setActiveProgramIdx(idx)}
                    className={`w-full rounded-[16px] border p-5 text-left transition-all duration-200 ${
                      selected
                        ? 'border-[#19A987]/55 bg-[#142D28]/75 shadow-[0_0_28px_rgba(25,169,135,0.14)]'
                        : 'border-white/[0.09] bg-[#151B2E]/60 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={prog.tone}>{prog.category}</Badge>
                      <span className="text-[0.72rem] text-[#98A6B8]">{prog.format}</span>
                    </div>
                    <h3 className="mt-3 text-[1.05rem] font-semibold text-[#F5F4EF]">
                      {prog.title}
                    </h3>
                  </button>
                );
              })}
            </div>

            {/* Active Program Detail Glass Panel */}
            <motion.div
              key={activeProgram.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE_PREMIUM }}
              className="rounded-[24px] border border-white/[0.1] bg-[#151B2E]/85 p-7 shadow-[0_20px_50px_rgba(0,0,0,0.35)] sm:p-9 lg:col-span-7"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={activeProgram.tone}>{activeProgram.category}</Badge>
                <Badge tone="neutral">{activeProgram.format}</Badge>
              </div>
              <h3 className="mt-4 font-display text-[1.6rem] font-semibold text-[#F5F4EF]">
                {activeProgram.title}
              </h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-[#B4C0CE]">
                {activeProgram.summary}
              </p>

              <p className="mt-6 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#9DE8C8]">
                Core Curriculum Modules
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeProgram.modules.map((mod, i) => (
                  <div
                    key={mod}
                    className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#101321]/75 px-3.5 py-3 text-[0.84rem] text-[#F5F4EF]"
                  >
                    <span className="tabular-nums font-display font-bold text-[#19A987]">
                      0{i + 1}
                    </span>
                    <span>{mod}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {activeProgram.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-[#A99BFF]/28 bg-[#A99BFF]/12 px-3 py-1 text-[0.74rem] font-medium text-[#E5E0FF]"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                <p className="text-[0.8rem] text-[#98A6B8]">
                  <strong className="text-[#F5F4EF]">Eligibility:</strong> {activeProgram.eligibility}
                </p>
                <Button as={Link} to="/enquire/student" variant="primary" size="sm">
                  Enquire for Track
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* 7. TECHNOLOGY & INNOVATION — Second Signature 3D Scene (PeachWeb Bioluminescent Split) */}
      <section className="relative overflow-hidden border-b border-white/[0.07] bg-[#101321] py-20 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-subtle-grid opacity-30"
        />
        <Container className="relative z-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-6">
              <SectionHeader
                eyebrow="Technology & Innovation"
                title="One Digital Platform Powering Every Stakeholder"
                description="Behind MMCG’s human coordination sits a modern, role-scoped MERN platform delivering real-time tracking, secure authentication, and accountable lead governance."
              />
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: Layers,
                    title: 'Unified Candidate Portal',
                    desc: 'Profile, resume, module progress, 5-step job tracking, interviews & alerts.',
                  },
                  {
                    icon: Cpu,
                    title: 'College & Industry Portals',
                    desc: 'Dedicated dashboards for TPO partnerships and employer job mandates.',
                  },
                  {
                    icon: ShieldCheck,
                    title: '4-Founder RBAC CRM',
                    desc: 'Strict backend permissions, ⌘K command palette, CSV export & audit logs.',
                  },
                  {
                    icon: Sparkles,
                    title: 'Unique Reference Routing',
                    desc: 'Every enquiry generates a trackable ID with instant founder alert architecture.',
                  },
                ].map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="rounded-2xl border border-white/[0.09] bg-[#151B2E]/75 p-4"
                    >
                      <Icon className="h-5 w-5 text-[#9DE8C8]" aria-hidden="true" />
                      <h3 className="mt-2.5 text-[0.95rem] font-semibold text-[#F5F4EF]">
                        {feat.title}
                      </h3>
                      <p className="mt-1 text-[0.8rem] leading-relaxed text-[#98A6B8]">
                        {feat.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button as={Link} to="/portal/login" variant="primary" size="md">
                  Launch Stakeholder Portal
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button as={Link} to="/admin/login" variant="secondary" size="md">
                  Founder CRM Sign In
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-6">
              <Suspense
                fallback={
                  <div className="flex h-[340px] items-center justify-center sm:h-[420px]">
                    <div className="h-56 w-56 rounded-full bg-[#19A987]/20 blur-2xl" />
                  </div>
                }
              >
                <NetworkOrb3D />
              </Suspense>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 8. INDUSTRY PARTNERSHIPS */}
      <section className="border-b border-white/[0.07] bg-[#101321] py-20 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Industry Partnerships"
              title="College & Corporate Alliances Built for Outcomes"
              accent="lavender"
            />
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="flex h-full flex-col justify-between rounded-[22px] border border-[#19A987]/30 bg-gradient-to-br from-[#142D28]/90 via-[#121E23] to-[#101321] p-8">
                <div>
                  <Badge tone="emerald">College Partnerships</Badge>
                  <h3 className="mt-4 text-[1.5rem] font-semibold text-[#F5F4EF]">
                    For Educational Institutions &amp; Placement Cells
                  </h3>
                  <p className="mt-3 text-[0.92rem] leading-relaxed text-[#B4C0CE]">
                    Partner with MMCG to strengthen student employability outcomes through
                    structured on-campus training and corporate drive coordination.
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {[
                      'Dedicated campus training schedules aligned to semester calendars',
                      'Coordinated corporate outreach for placement and internship drives',
                      'Transparent cohort readiness communication for institutional leadership',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[0.89rem] text-[#E6EDF5]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9DE8C8]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-7">
                  <Link
                    to="/enquire/college"
                    className="inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-[#9DE8C8] transition-colors hover:text-[#F5F4EF]"
                  >
                    Initiate College Partnership
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="flex h-full flex-col justify-between rounded-[22px] border border-[#A99BFF]/30 bg-gradient-to-br from-[#1B1836]/90 via-[#141628] to-[#101321] p-8">
                <div>
                  <Badge tone="pink">Corporate Partnerships</Badge>
                  <h3 className="mt-4 text-[1.5rem] font-semibold text-[#F5F4EF]">
                    For Companies &amp; Corporate HR Teams
                  </h3>
                  <p className="mt-3 text-[0.92rem] leading-relaxed text-[#B4C0CE]">
                    Streamline early-career hiring with pre-trained, role-assessed candidates
                    sourced across our partner academic network.
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {[
                      'Pre-screened talent aligned to your role and domain criteria',
                      'Structured internship-to-hire pipelines for reduced onboarding friction',
                      'Single-point coordination for campus drives and assessment logistics',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[0.89rem] text-[#E6EDF5]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A99BFF]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-7">
                  <Link
                    to="/enquire/corporate"
                    className="inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-[#D8D0FF] transition-colors hover:text-[#F5F4EF]"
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

      {/* 9. SUCCESS JOURNEY BLUEPRINTS (Honest Execution Showcases — Zero Fabricated Stats) */}
      <section className="border-b border-white/[0.07] bg-gradient-to-b from-[#101321] via-[#13192B] to-[#101321] py-20 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Execution Blueprints"
              title="Structured Outcomes Across Every Engagement"
              description="Transparent operating journeys engineered for real accountability — without inflated claims or fabricated metrics."
              align="center"
            />
          </Reveal>

          <StaggerGroup className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {JOURNEY_BLUEPRINTS.map((bp) => (
              <StaggerItem key={bp.title}>
                <div
                  className={`flex h-full flex-col justify-between rounded-[22px] border ${bp.border} bg-gradient-to-br ${bp.accent} p-7`}
                >
                  <div>
                    <Badge tone="neutral">{bp.tag}</Badge>
                    <h3 className="mt-4 text-[1.28rem] font-semibold text-[#F5F4EF]">
                      {bp.title}
                    </h3>
                    <p className="mt-2.5 text-[0.89rem] leading-relaxed text-[#A8B4C4]">
                      {bp.summary}
                    </p>
                    <ol className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-[0.82rem] text-[#F5F4EF]">
                      {bp.steps.map((s, idx) => (
                        <li key={s} className="flex items-center gap-2.5">
                          <span className="tabular-nums flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#19A987]/20 text-[0.68rem] font-bold text-[#9DE8C8]">
                            {idx + 1}
                          </span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <Link
                    to={bp.to}
                    className="mt-6 inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[#9DE8C8] hover:text-[#F5F4EF]"
                  >
                    {bp.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 10. STAKEHOLDER COMMITMENTS & 4-FOUNDER LEADERSHIP */}
      <section className="border-b border-white/[0.07] bg-[#101321] py-20 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Why Choose MMCG"
              title="Operational Discipline & Four-Track Governance"
            />
          </Reveal>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_PILLARS.map((pillar) => (
              <StaggerItem key={pillar.num}>
                <div className="h-full rounded-[18px] border border-white/[0.08] border-t-2 border-t-[#19A987] bg-[#151B2E]/65 p-5">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-[#9DE8C8]">
                    {pillar.num}
                  </p>
                  <h3 className="mt-2.5 text-[1.05rem] font-semibold text-[#F5F4EF]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-[0.85rem] leading-relaxed text-[#98A6B8]">
                    {pillar.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="mt-16 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="font-display text-[1.5rem] font-semibold text-[#F5F4EF]">
              Executive &amp; Operational Leadership
            </h2>
            <Button as={Link} to="/team" variant="secondary" size="sm">
              View Full Leadership Structure
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <StaggerGroup className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_ROLES.map((leader) => (
              <StaggerItem key={leader.initials}>
                <div className="flex h-full flex-col rounded-[18px] border border-white/[0.09] bg-[#151B2E]/75 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A99BFF]/40">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#9DE8C8]/30 bg-[#142D28] font-display text-[0.88rem] font-bold text-[#9DE8C8]">
                    {leader.initials}
                  </span>
                  <h3 className="mt-4 text-[1.02rem] font-semibold text-[#F5F4EF]">
                    {leader.role}
                  </h3>
                  <p className="mt-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-[#9DE8C8]">
                    {leader.focus}
                  </p>
                  <p className="mt-3 text-[0.84rem] leading-relaxed text-[#98A6B8]">
                    {leader.summary}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 11. CONTACT & CONVERSION BAND */}
      <section className="bg-[#101321] py-16 lg:py-24">
        <Container>
          <Reveal>
            <div className="relative overflow-hidden rounded-[26px] border border-[#19A987]/35 bg-gradient-to-br from-[#142D28] via-[#13222A] to-[#191633] p-8 sm:p-11 lg:p-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-[#19A987]/22 blur-[90px]"
              />
              <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#9DE8C8]">
                    Connect With Us
                  </p>
                  <h2 className="mt-2.5 text-section font-semibold text-[#F5F4EF]">
                    Start a Conversation with MMCG India Solution.
                  </h2>
                  <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-[#C2CEDB]">
                    Select the enquiry track matching your career or organization goal. Every
                    submission receives a unique reference ID and routes directly to our team.
                  </p>
                </div>

                <div className="flex flex-col gap-3 lg:col-span-6">
                  {[
                    {
                      label: 'Student Training & Placement Enquiry',
                      dot: 'bg-[#9DE8C8]',
                      to: '/enquire/student',
                    },
                    {
                      label: 'College Partnership Enquiry',
                      dot: 'bg-[#19A987]',
                      to: '/enquire/college',
                    },
                    {
                      label: 'Corporate Hiring & Connect Enquiry',
                      dot: 'bg-[#A99BFF]',
                      to: '/enquire/corporate',
                    },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group flex min-h-[54px] items-center justify-between rounded-2xl border border-white/12 bg-[#101321]/75 px-5 py-3 text-[0.92rem] font-semibold text-[#F5F4EF] backdrop-blur-md transition-all hover:border-[#9DE8C8]/45 hover:bg-[#101321]"
                    >
                      <span className="flex items-center gap-3">
                        <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} aria-hidden="true" />
                        {item.label}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[#9DE8C8] transition-transform duration-200 group-hover:translate-x-1"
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
