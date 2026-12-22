import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, Plus } from 'lucide-react';
import {
  BRAND,
  AUDIENCE_GATEWAYS,
  CORE_SERVICES,
  TRAINING_PROGRAMS,
  PLACEMENT_PROCESS,
  LEADERSHIP_ROLES,
} from '../data/siteData';
import { Button } from '../components/ui/Button';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
  AnimatedCounter,
  EASE_PREMIUM,
} from '../components/ui/MotionPrimitives';

const MetallicSculpture3D = lazy(() => import('../components/three/MetallicSculpture3D'));
const GoldPrism3D = lazy(() => import('../components/three/GoldPrism3D'));

const CATALOG_ITEMS = [
  { code: '01', label: 'STUDENT TRAINING', to: '/training' },
  { code: '02', label: 'PLACEMENT DRIVES', to: '/placement' },
  { code: '03', label: 'INTERNSHIPS', to: '/placement' },
  { code: '04', label: 'INDUSTRY CONNECT', to: '/industry-connect' },
];

const COMMITMENTS = [
  {
    index: '01',
    audience: 'For Students',
    quote:
      'Preparation should feel structured, honest, and directly relevant to the roles you aspire to earn.',
    principle: 'Applied Readiness & Clear Tracking',
  },
  {
    index: '02',
    audience: 'For Institutions',
    quote:
      'Academic leadership deserves dependable delivery aligned with semester calendars and transparent communication.',
    principle: 'Disciplined Campus Coordination',
  },
  {
    index: '03',
    audience: 'For Corporates',
    quote:
      'Early-career hiring succeeds when role calibration, screening rigor, and scheduling respect your team’s time.',
    principle: 'Single-Point Talent Alignment',
  },
];

export function HomePage() {
  const [activeProgramIdx, setActiveProgramIdx] = useState(0);
  const activeProgram = TRAINING_PROGRAMS[activeProgramIdx] || TRAINING_PROGRAMS[0];

  return (
    <div className="bg-white text-[#252925]">
      {/* 1. ARBOR-INSPIRED EXPERIMENTAL LUXURY HERO STAGE */}
      <section className="mmcg-studio-canvas relative overflow-hidden border-b border-[#E5E1D8]">
        {/* Architectural drafting registration crosshairs */}
        <span aria-hidden="true" className="pointer-events-none absolute left-5 top-5 font-mono text-[0.9rem] text-[#8A6F36]/70">+</span>
        <span aria-hidden="true" className="pointer-events-none absolute right-5 top-5 font-mono text-[0.9rem] text-[#8A6F36]/70">+</span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-5 left-5 font-mono text-[0.9rem] text-[#8A6F36]/70">+</span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-5 right-5 font-mono text-[0.9rem] text-[#8A6F36]/70">+</span>

        {/* Vertical Edge Margin Spec Labels (matching ARBOR outer rails) */}
        <div
          aria-hidden="true"
          className="writing-vertical font-mono-spec pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 rotate-180 items-center gap-4 text-[#636762]/75 xl:flex"
        >
          <span>MMCG INDIA SOLUTION &middot; TALENT INFRASTRUCTURE</span>
        </div>
        <div
          aria-hidden="true"
          className="writing-vertical font-mono-spec pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 items-center gap-4 text-[#636762]/75 xl:flex"
        >
          <span>{BRAND.tagline}</span>
        </div>

        <Container className="relative py-8 sm:py-10 lg:py-12">
          {/* Asymmetrical Spatial Stage: Flanking Spec Callouts + Center 3D Metallic Sculpture */}
          <div className="relative">
            {/* Top-Left Spec Callout [01] */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_PREMIUM }}
              className="pointer-events-auto z-20 hidden max-w-[230px] lg:absolute lg:left-2 lg:top-6 lg:block"
            >
              <div className="flex items-center justify-between border-b border-[#E5E1D8] pb-1.5">
                <span className="font-mono-spec text-[#636762]">Talent Infrastructure</span>
                <span className="font-mono-spec text-[#8A6F36]">[01]</span>
              </div>
              <p className="mt-2.5 text-[0.78rem] leading-[1.58] text-[#636762]">
                A unified operating layer connecting student readiness, campus placement cells, and
                enterprise hiring teams.
              </p>
              <Link
                to="/#services"
                className="mt-2.5 inline-flex items-center gap-1 text-[0.76rem] font-medium text-[#183B35] hover:text-[#8A6F36]"
              >
                Explore Services
                <ArrowUpRight className="h-3.5 w-3.5 text-[#C6A96B]" aria-hidden="true" />
              </Link>
            </motion.div>

            {/* Mid-Left Spec Callout [02] */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_PREMIUM }}
              className="pointer-events-auto z-20 hidden max-w-[190px] lg:absolute lg:bottom-8 lg:left-2 lg:block"
            >
              <span className="font-mono-spec text-[#8A6F36]">[02]</span>
              <p className="mt-1.5 text-[0.76rem] leading-[1.52] text-[#636762]">
                Engineered for campuses.
                <br />
                Structured for enterprise.
              </p>
              <Link
                to="/portal/login"
                className="mt-2 inline-flex items-center gap-1 text-[0.76rem] font-medium text-[#183B35] hover:text-[#8A6F36]"
              >
                Open Portals
                <ArrowUpRight className="h-3.5 w-3.5 text-[#C6A96B]" aria-hidden="true" />
              </Link>
            </motion.div>

            {/* Upper-Right Catalog Spec Callout */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.18, ease: EASE_PREMIUM }}
              className="pointer-events-auto z-20 hidden w-[210px] lg:absolute lg:right-2 lg:top-8 lg:block"
            >
              <div className="border-b border-[#E5E1D8] pb-1.5">
                <span className="font-mono-spec text-[#8A6F36]">[CATALOG // MMCG]</span>
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {CATALOG_ITEMS.map((item) => (
                  <li key={item.code}>
                    <Link
                      to={item.to}
                      className="font-mono flex items-center justify-between text-[0.68rem] tracking-[0.09em] text-[#252925] transition-colors hover:text-[#8A6F36]"
                    >
                      <span>{item.label}</span>
                      <span className="text-[#C6A96B]">{item.code}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                to="/training"
                className="font-mono-spec mt-3 inline-flex items-center gap-1 border-t border-[#E5E1D8] pt-2 text-[#183B35] hover:text-[#8A6F36]"
              >
                View Tracks &rarr;
              </Link>
            </motion.div>

            {/* CENTERPIECE: Interactive Metallic Champagne Gold, Crystal & Ivory 3D Sculpture */}
            <Suspense
              fallback={
                <div className="flex h-[320px] items-center justify-center sm:h-[400px] lg:h-[450px]">
                  <div className="h-44 w-44 rotate-12 border border-[#C6A96B] bg-white/80" />
                </div>
              }
            >
              <MetallicSculpture3D />
            </Suspense>
          </div>

          {/* Centered Editorial Mixed-Weight Headline + Pill CTAs (Exact ARBOR hierarchy) */}
          <div className="relative z-10 mx-auto max-w-3xl pb-8 pt-2 text-center sm:pb-12">
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE_PREMIUM }}
              className="text-hero text-[#252925]"
            >
              <span className="font-normal">Structured Talent Readiness</span>{' '}
              <span className="block font-bold text-[#183B35]">for Campuses and Corporates.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_PREMIUM }}
              className="mx-auto mt-5 max-w-[54ch] text-[0.98rem] leading-[1.68] text-[#636762]"
            >
              {BRAND.name} builds direct, accountable pathways connecting students, educational
              institutions, and corporate hiring teams into one disciplined operating layer.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.24, ease: EASE_PREMIUM }}
              className="mt-8 flex flex-wrap items-center justify-center gap-5"
            >
              <Button as={Link} to="/#services" variant="primary" size="lg">
                <span>Explore Our Services</span>
                <Plus className="h-4 w-4 text-[#C6A96B]" aria-hidden="true" />
              </Button>
              <Link
                to="/enquire"
                className="group inline-flex min-h-[44px] items-center gap-1.5 text-[0.9rem] font-medium text-[#252925] transition-colors hover:text-[#183B35]"
              >
                <span>Connect With Us</span>
                <ArrowUpRight
                  className="h-4 w-4 text-[#C6A96B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </motion.div>
          </div>

          {/* Bottom-Right Minimal Architectural Elevation Micro-Diagram */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden items-end justify-end gap-4 pb-1 md:flex"
          >
            <svg width="78" height="32" viewBox="0 0 78 32" fill="none" className="text-[#252925]/55">
              <line x1="2" y1="26" x2="76" y2="26" stroke="currentColor" strokeWidth="0.8" />
              <line x1="16" y1="26" x2="16" y2="14" stroke="currentColor" strokeWidth="0.8" />
              <line x1="30" y1="26" x2="30" y2="6" stroke="#C6A96B" strokeWidth="1" />
              <line x1="44" y1="26" x2="44" y2="10" stroke="currentColor" strokeWidth="0.8" />
              <line x1="58" y1="26" x2="58" y2="18" stroke="currentColor" strokeWidth="0.8" />
              <circle cx="30" cy="6" r="1.5" fill="#C6A96B" />
            </svg>
            <div className="font-mono text-[0.62rem] uppercase leading-[1.55] tracking-[0.12em] text-[#636762]">
              <div>Section M-1</div>
              <div>Mandates: 06</div>
              <div>Portals: 03</div>
              <div className="text-[#8A6F36]">MMCG India</div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. PRECISION ARCHITECTURE INDEX STRIP */}
      <section aria-label="Platform capabilities overview" className="border-b border-[#E5E1D8] bg-white">
        <Container className="py-12 lg:py-14">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-0 md:divide-x md:divide-[#E5E1D8]">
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
                y={8}
                className={idx > 0 ? 'md:pl-8 md:pr-4' : 'md:pr-4'}
              >
                <p className="font-display text-[2.3rem] font-semibold leading-none tracking-[-0.03em] text-[#183B35] sm:text-[2.65rem]">
                  <AnimatedCounter value={item.value} suffix={item.suffix} />
                </p>
                <div className="mt-3 h-[1px] w-7 bg-[#C6A96B]" aria-hidden="true" />
                <p className="mt-3 text-[0.86rem] font-semibold text-[#252925]">{item.label}</p>
                <p className="mt-1 text-[0.78rem] leading-snug text-[#636762]">{item.sub}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 3. ASYMMETRICAL STAKEHOLDER & SERVICES ARCHITECTURE */}
      <section id="services" className="scroll-mt-24 border-b border-[#E5E1D8] bg-[#F7F5EF] py-20 lg:py-28">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeader
                indexLabel="01"
                eyebrow="Architecture of Services"
                title="Three Stakeholder Gateways. Six Integrated Mandates."
              />
              <p className="max-w-sm text-[0.9rem] leading-[1.68] text-[#636762]">
                Every enquiry routes directly to the dedicated MMCG team responsible for your track.
              </p>
            </div>
          </Reveal>

          {/* Hairline-separated Architectural Columns */}
          <StaggerGroup className="mt-14 grid grid-cols-1 border-y border-[#E5E1D8] bg-white md:grid-cols-3 md:divide-x md:divide-[#E5E1D8]">
            {AUDIENCE_GATEWAYS.map((item, idx) => (
              <StaggerItem key={item.id}>
                <Link
                  to={item.to}
                  className="group flex h-full flex-col justify-between border-b border-[#E5E1D8] p-8 transition-colors hover:bg-[#F7F5EF] md:border-b-0 lg:p-10"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[0.72rem] font-medium text-[#C6A96B]">
                        [0{idx + 1}]
                      </span>
                      <span className="font-mono-spec text-[#636762]">{item.badge}</span>
                    </div>
                    <h3 className="mt-7 font-display text-[1.55rem] font-semibold text-[#252925]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[0.9rem] leading-[1.7] text-[#636762]">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-9 flex items-center justify-between border-t border-[#E5E1D8] pt-4 text-[0.84rem] font-semibold text-[#183B35] group-hover:text-[#8A6F36]">
                    <span>{item.ctaLabel}</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#C6A96B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Complete 6-Mandate Index */}
          <div className="mt-16">
            <p className="font-mono-spec mb-4 text-[#8A6F36]">[INDEX] // Complete Service Directory</p>
            <div className="divide-y divide-[#E5E1D8] border-y border-[#E5E1D8] bg-white">
              {CORE_SERVICES.map((service, idx) => (
                <Reveal key={service.num} delay={idx * 0.03} y={8}>
                  <Link
                    to={service.to}
                    className="group grid grid-cols-1 items-center gap-3 px-4 py-6 transition-colors hover:bg-[#F7F5EF] sm:grid-cols-12 sm:gap-6 sm:px-6"
                  >
                    <span className="font-mono text-[0.8rem] font-medium text-[#C6A96B] sm:col-span-1">
                      {service.num}
                    </span>
                    <div className="flex flex-wrap items-center gap-3 sm:col-span-4">
                      <h3 className="font-display text-[1.22rem] font-semibold text-[#252925] transition-colors group-hover:text-[#183B35]">
                        {service.title}
                      </h3>
                      <span className="font-mono-spec text-[#8A6F36]">{service.tag}</span>
                    </div>
                    <p className="text-[0.89rem] leading-[1.65] text-[#636762] sm:col-span-6">
                      {service.description}
                    </p>
                    <div className="hidden justify-end sm:col-span-1 sm:flex">
                      <ArrowRight
                        className="h-4 w-4 text-[#C6A96B] transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 4. INTERACTIVE METALLIC 3D ECOSYSTEM & ABOUT SHOWCASE */}
      <section className="border-b border-[#E5E1D8] bg-white py-20 lg:py-28">
        <Container>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-6">
              <SectionHeader
                indexLabel="02"
                eyebrow="About MMCG"
                title="Built to Close the Campus-to-Corporate Execution Gap."
                description={`${BRAND.name} replaces fragmented hiring with disciplined preparation, interactive stakeholder portals, and transparent four-track governance.`}
              />

              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#E5E1D8] pt-7 sm:grid-cols-3">
                {[
                  ['Clarity', 'Honest expectations without inflated claims.'],
                  ['Accountability', 'Dedicated functional leads on every track.'],
                  ['Continuity', 'Structured multi-semester coordination.'],
                ].map(([title, copy]) => (
                  <div key={title}>
                    <h3 className="font-display text-[1.08rem] font-semibold text-[#183B35]">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-[0.84rem] leading-relaxed text-[#636762]">
                      {copy}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-9 flex flex-wrap gap-3">
                <Button as={Link} to="/about" variant="primary" size="md">
                  About Our Mission
                  <ArrowRight className="h-4 w-4 text-[#C6A96B]" aria-hidden="true" />
                </Button>
                <Button as={Link} to="/portal/login" variant="secondary" size="md">
                  Stakeholder Portals
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6">
              <Suspense
                fallback={
                  <div className="mmcg-studio-canvas flex h-[340px] items-center justify-center border border-[#E5E1D8] sm:h-[400px]">
                    <div className="h-36 w-36 rotate-45 border border-[#C6A96B] bg-white/75" />
                  </div>
                }
              >
                <GoldPrism3D />
              </Suspense>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 5. TRAINING SPECIFICATION LEDGER */}
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF] py-20 lg:py-28">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeader
                indexLabel="03"
                eyebrow="Training Specifications"
                title="Practical Readiness Before Day One."
                description="Inspect core curriculum modules, skill coverage, and eligibility across our four readiness tracks."
              />
              <Button as={Link} to="/training" variant="emerald" size="md">
                View All Training
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 border border-[#E5E1D8] bg-white lg:grid-cols-12">
            <div className="divide-y divide-[#E5E1D8] border-b border-[#E5E1D8] lg:col-span-5 lg:border-b-0 lg:border-r">
              {TRAINING_PROGRAMS.map((prog, idx) => {
                const selected = idx === activeProgramIdx;
                return (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => setActiveProgramIdx(idx)}
                    className={`relative flex w-full flex-col p-6 text-left transition-colors ${
                      selected ? 'bg-[#F7F5EF]' : 'bg-white hover:bg-[#F7F5EF]/50'
                    }`}
                  >
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[2.5px] bg-[#C6A96B]"
                      />
                    )}
                    <span className="font-mono-spec text-[#8A6F36]">
                      TRN-0{idx + 1} &middot; {prog.category}
                    </span>
                    <span className="mt-1.5 font-display text-[1.18rem] font-semibold leading-snug text-[#252925]">
                      {prog.title}
                    </span>
                    <span className="mt-1 text-[0.78rem] text-[#636762]">{prog.format}</span>
                  </button>
                );
              })}
            </div>

            <motion.div
              key={activeProgram.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              className="bg-white p-8 sm:p-11 lg:col-span-7"
            >
              <p className="font-mono-spec text-[#8A6F36]">
                {activeProgram.category} &middot; {activeProgram.format}
              </p>
              <h3 className="mt-3 font-display text-[1.75rem] font-semibold leading-tight text-[#183B35]">
                {activeProgram.title}
              </h3>
              <p className="mt-4 text-[0.94rem] leading-[1.72] text-[#636762]">
                {activeProgram.summary}
              </p>

              <p className="font-mono-spec mt-8 text-[#252925]">Curriculum Modules</p>
              <ol className="mt-3 divide-y divide-[#E5E1D8] border-y border-[#E5E1D8]">
                {activeProgram.modules.map((mod, idx) => (
                  <li key={mod} className="flex items-baseline gap-4 py-3 text-[0.89rem] text-[#252925]">
                    <span className="font-mono text-[0.76rem] font-semibold text-[#C6A96B]">
                      0{idx + 1}
                    </span>
                    <span>{mod}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[0.78rem] font-medium text-[#183B35]">
                {activeProgram.skills.map((skill) => (
                  <span key={skill} className="inline-flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-[#C6A96B]" aria-hidden="true" />
                    {skill}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E1D8] pt-6">
                <p className="text-[0.8rem] text-[#636762]">
                  <strong className="text-[#252925]">Eligibility:</strong> {activeProgram.eligibility}
                </p>
                <Button as={Link} to="/enquire/student" variant="primary" size="sm">
                  Enquire for Track
                  <ArrowRight className="h-3.5 w-3.5 text-[#C6A96B]" aria-hidden="true" />
                </Button>
              </div>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* 6. PLACEMENT ELEVATION TIMELINE */}
      <section className="border-b border-[#E5E1D8] bg-white py-20 lg:py-24">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeader
                indexLabel="04"
                eyebrow="Placement & Internships"
                title="A Disciplined Four-Stage Hiring Framework."
              />
              <Button as={Link} to="/placement" variant="secondary" size="md">
                Explore Placement Services
                <ArrowRight className="h-4 w-4 text-[#C6A96B]" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <StaggerGroup className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PLACEMENT_PROCESS.map((item) => (
              <StaggerItem key={item.step}>
                <div className="border-t border-[#C6A96B] pt-6">
                  <span className="font-mono text-[0.76rem] font-medium text-[#8A6F36]">
                    [{item.step}]
                  </span>
                  <h3 className="mt-3 font-display text-[1.25rem] font-semibold text-[#183B35]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[0.88rem] leading-[1.68] text-[#636762]">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 7. PARTNERSHIPS ASYMMETRICAL DIPTYCH */}
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF] py-20 lg:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Reveal className="lg:col-span-6">
              <div className="flex h-full flex-col justify-between border border-[#E5E1D8] bg-white p-8 sm:p-11">
                <div>
                  <p className="font-mono-spec text-[#8A6F36]">[PARTNERSHIP // 01] College</p>
                  <h2 className="mt-4 font-display text-[1.95rem] font-semibold leading-[1.14] text-[#252925]">
                    For Educational Institutions &amp; Placement Cells
                  </h2>
                  <p className="mt-4 text-[0.93rem] leading-[1.7] text-[#636762]">
                    Partner with MMCG to strengthen student employability outcomes through
                    structured on-campus training and corporate drive coordination.
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-[#E5E1D8] pt-6">
                    {[
                      'Dedicated campus training schedules aligned to semester calendars',
                      'Coordinated corporate outreach for placement and internship drives',
                      'Transparent cohort readiness communication for institutional leadership',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-3 text-[0.88rem] text-[#252925]">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[#8A6F36]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-9">
                  <Button as={Link} to="/enquire/college" variant="primary" size="md">
                    Initiate College Partnership
                    <ArrowRight className="h-4 w-4 text-[#C6A96B]" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6">
              <div className="flex h-full flex-col justify-between border border-[#183B35] border-t-2 border-t-[#C6A96B] bg-[#183B35] p-8 text-[#F7F5EF] sm:p-11">
                <div>
                  <p className="font-mono-spec text-[#C6A96B]">[PARTNERSHIP // 02] Corporate</p>
                  <h2 className="mt-4 font-display text-[1.95rem] font-semibold leading-[1.14] text-[#F7F5EF]">
                    For Companies &amp; Corporate HR Teams
                  </h2>
                  <p className="mt-4 text-[0.93rem] leading-[1.7] text-[#D6D3CB]">
                    Streamline early-career hiring with pre-trained, role-assessed candidates
                    sourced across our partner academic network.
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-white/15 pt-6">
                    {[
                      'Pre-screened talent aligned to your role and domain criteria',
                      'Structured internship-to-hire pipelines for reduced onboarding friction',
                      'Single-point coordination for campus drives and assessment logistics',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-3 text-[0.88rem] text-[#F7F5EF]">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[#C6A96B]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-9">
                  <Link
                    to="/enquire/corporate"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#C6A96B] bg-transparent px-6 py-2.5 text-[0.84rem] font-medium text-[#F7F5EF] transition-colors hover:bg-[#C6A96B] hover:text-[#183B35]"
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

      {/* 8. INSTITUTIONAL COMMITMENTS & 4-TRACK GOVERNANCE */}
      <section className="border-b border-[#E5E1D8] bg-white py-20 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeader
              indexLabel="05"
              eyebrow="Institutional Standards"
              title="Commitments & Executive Governance"
              align="center"
            />
          </Reveal>

          <StaggerGroup className="mt-14 grid grid-cols-1 gap-10 border-b border-[#E5E1D8] pb-16 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#E5E1D8]">
            {COMMITMENTS.map((item) => (
              <StaggerItem key={item.index} className="md:px-8 first:md:pl-0 last:md:pr-0">
                <span className="font-mono-spec text-[#C6A96B]">
                  [{item.index}] &middot; {item.audience}
                </span>
                <blockquote className="mt-4 font-display text-[1.22rem] font-medium leading-[1.52] text-[#252925]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <div className="mt-5 h-[1px] w-8 bg-[#C6A96B]" aria-hidden="true" />
                <p className="font-mono-spec mt-3 text-[#636762]">{item.principle}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="mt-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="font-display text-[1.6rem] font-semibold text-[#183B35]">
              Four-Track Founder Leadership
            </h2>
            <Button as={Link} to="/team" variant="secondary" size="sm">
              Full Leadership Structure
              <ArrowRight className="h-4 w-4 text-[#C6A96B]" aria-hidden="true" />
            </Button>
          </div>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_ROLES.map((leader, idx) => (
              <StaggerItem key={leader.initials}>
                <div className="flex h-full flex-col border-t border-[#E5E1D8] pt-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A96B] bg-[#F7F5EF] font-display text-[0.86rem] font-semibold text-[#183B35]">
                      {leader.initials}
                    </span>
                    <span className="font-mono text-[0.68rem] text-[#C6A96B]">[0{idx + 1}]</span>
                  </div>
                  <h3 className="mt-4 font-display text-[1.12rem] font-semibold text-[#252925]">
                    {leader.role}
                  </h3>
                  <p className="font-mono-spec mt-1 text-[#8A6F36]">{leader.focus}</p>
                  <p className="mt-3 text-[0.84rem] leading-[1.65] text-[#636762]">
                    {leader.summary}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 9. MINIMALIST CONVERSION BAND */}
      <section className="bg-white py-16 lg:py-24">
        <Container>
          <Reveal>
            <div className="border border-[#183B35] border-t-2 border-t-[#C6A96B] bg-[#183B35] p-8 sm:p-12 lg:p-14">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <p className="font-mono-spec text-[#C6A96B]">[CONNECT // MMCG]</p>
                  <h2 className="mt-3 font-display text-[2rem] font-medium leading-[1.12] text-[#F7F5EF] sm:text-[2.5rem]">
                    <span className="font-normal">Begin a Conversation</span>{' '}
                    <span className="font-bold">with MMCG India Solution.</span>
                  </h2>
                  <p className="mt-4 max-w-lg text-[0.94rem] leading-[1.7] text-[#D6D3CB]">
                    Select your enquiry track below. Every submission receives a unique reference ID
                    and routes directly to our team.
                  </p>
                </div>

                <div className="divide-y divide-white/15 border-y border-white/15 lg:col-span-6">
                  {[
                    { num: '01', label: 'Student Training & Placement Enquiry', to: '/enquire/student' },
                    { num: '02', label: 'College Partnership Enquiry', to: '/enquire/college' },
                    { num: '03', label: 'Corporate Hiring & Connect Enquiry', to: '/enquire/corporate' },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group flex min-h-[58px] items-center justify-between gap-4 py-4 text-[0.94rem] font-medium text-[#F7F5EF] transition-colors hover:text-[#DFCAA0]"
                    >
                      <span className="flex items-center gap-4">
                        <span className="font-mono text-[0.78rem] text-[#C6A96B]">{item.num}</span>
                        {item.label}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#C6A96B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
