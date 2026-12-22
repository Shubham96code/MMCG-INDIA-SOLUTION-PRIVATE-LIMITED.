import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import {
  BRAND,
  ECOSYSTEM_TRACKS,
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

const ROMAN = ['I', 'II', 'III'];

const COMMITMENTS = [
  {
    index: '01',
    audience: 'For Students',
    quote:
      'Preparation should feel structured, honest, and directly relevant to the roles you aspire to earn.',
    principle: 'Applied Skill Readiness & Clear Tracking',
  },
  {
    index: '02',
    audience: 'For Educational Institutions',
    quote:
      'Academic leadership deserves dependable delivery aligned with semester calendars and transparent communication.',
    principle: 'Disciplined Campus Coordination',
  },
  {
    index: '03',
    audience: 'For Corporate HR Teams',
    quote:
      'Early-career hiring succeeds when role calibration, screening rigor, and scheduling respect your team’s time.',
    principle: 'Single-Point Talent Alignment',
  },
];

export function HomePage() {
  const [activeTrack, setActiveTrack] = useState('training');
  const [activeProgramIdx, setActiveProgramIdx] = useState(0);

  const selectedTrack =
    ECOSYSTEM_TRACKS.find((t) => t.id === activeTrack) || ECOSYSTEM_TRACKS[0];
  const activeProgram = TRAINING_PROGRAMS[activeProgramIdx] || TRAINING_PROGRAMS[0];

  return (
    <div className="bg-white text-[#292B29]">
      {/* 1. MINIMAL LUXURY EDITORIAL HERO */}
      <section className="border-b border-[#EAE8E2] bg-white">
        <Container className="py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Editorial Column */}
            <div className="lg:col-span-6">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#8A6F36]"
              >
                <span className="h-[1px] w-8 bg-[#C6A96B]" aria-hidden="true" />
                {BRAND.tagline}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: EASE_PREMIUM }}
                className="text-hero mt-6 max-w-[13ch] text-[#263F35]"
              >
                Structured Talent Readiness for Campuses and Corporates.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14, ease: EASE_PREMIUM }}
                className="mt-6 max-w-[50ch] text-[0.98rem] leading-[1.78] text-[#666661]"
              >
                {BRAND.name} builds disciplined, accountable pathways connecting students,
                educational institutions, and corporate hiring teams through structured skill
                training, placement coordination, and industry partnerships.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.22, ease: EASE_PREMIUM }}
                className="mt-9 flex flex-wrap items-center gap-3.5"
              >
                <Button as={Link} to="/#services" variant="primary" size="lg">
                  Explore Our Services
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button as={Link} to="/enquire" variant="secondary" size="lg">
                  Connect With Us
                </Button>
              </motion.div>

              {/* Minimal Architectural 3-Track Switcher */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.3, ease: EASE_PREMIUM }}
                className="mt-12 border-t border-[#EAE8E2] pt-6"
              >
                <div className="flex flex-wrap gap-x-6 gap-y-2" role="tablist" aria-label="Operational tracks">
                  {ECOSYSTEM_TRACKS.map((track, idx) => {
                    const isSelected = activeTrack === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveTrack(track.id)}
                        className={`relative pb-2 text-[0.8rem] font-semibold tracking-[0.04em] transition-colors ${
                          isSelected
                            ? 'text-[#263F35]'
                            : 'text-[#666661] hover:text-[#263F35]'
                        }`}
                      >
                        <span className="mr-1.5 tabular-nums text-[#C6A96B]">0{idx + 1}</span>
                        {track.title}
                        {isSelected && (
                          <motion.span
                            layoutId="mmcg-hero-track"
                            transition={{ duration: 0.26, ease: EASE_PREMIUM }}
                            className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C6A96B]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4">
                  <p className="text-[0.88rem] leading-[1.68] text-[#666661]">
                    {selectedTrack.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.76rem] font-medium text-[#263F35]">
                      {selectedTrack.deliverables.map((item) => (
                        <span key={item} className="inline-flex items-center gap-1.5">
                          <span className="h-1 w-1 rounded-full bg-[#C6A96B]" aria-hidden="true" />
                          {item}
                        </span>
                      ))}
                    </div>
                    <Link
                      to={selectedTrack.to}
                      className="group inline-flex items-center gap-1.5 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-[#263F35] transition-colors hover:text-[#8A6F36]"
                    >
                      Explore {selectedTrack.title}
                      <ArrowRight
                        className="h-3.5 w-3.5 text-[#C6A96B] transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Framed Architectural Editorial Photograph */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: EASE_PREMIUM }}
              className="lg:col-span-6"
            >
              <figure className="relative border border-[#EAE8E2] bg-[#FAF8F2] p-3 sm:p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 h-[2px] w-20 bg-[#C6A96B]"
                />
                <div className="aspect-[3/4] w-full overflow-hidden bg-[#F1EEE6]">
                  <img
                    src="/editorial/hero-architecture.jpg"
                    alt="Minimalist sunlit white and ivory architectural atrium with sculpted forest-green foliage and brushed gold line detail"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                  />
                </div>
                <figcaption className="mt-3 flex items-center justify-between gap-4 border-t border-[#EAE8E2] pt-3 text-[0.72rem] uppercase tracking-[0.12em] text-[#666661]">
                  <span>MMCG India Solution</span>
                  <span className="text-[#8A6F36]">Est. Institutional Standard</span>
                </figcaption>
              </figure>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* 2. FACTUAL CAPABILITIES INDEX — Warm Ivory Architectural Grid */}
      <section aria-label="Platform capabilities overview" className="border-b border-[#EAE8E2] bg-[#FAF8F2]">
        <Container className="py-12 lg:py-14">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-0 md:divide-x md:divide-[#EAE8E2]">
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
                <p className="font-display text-[2.4rem] font-semibold leading-none text-[#263F35] sm:text-[2.85rem]">
                  <AnimatedCounter value={item.value} suffix={item.suffix} />
                </p>
                <div className="mt-3 h-[1px] w-7 bg-[#C6A96B]" aria-hidden="true" />
                <p className="mt-3 text-[0.86rem] font-semibold text-[#263F35]">{item.label}</p>
                <p className="mt-1 text-[0.78rem] leading-snug text-[#666661]">{item.sub}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 3. MINIMAL SERVICE PRESENTATION — Stakeholder Table & 6 Mandates Ledger */}
      <section id="services" className="scroll-mt-24 border-b border-[#EAE8E2] bg-white py-20 lg:py-28">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeader
                eyebrow="Our Services"
                title="Three Stakeholder Gateways. Six Integrated Mandates."
              />
              <p className="max-w-sm text-[0.9rem] leading-[1.7] text-[#666661]">
                Every service operates under one disciplined framework connecting learners,
                institutions, and hiring organizations.
              </p>
            </div>
          </Reveal>

          {/* Architectural 3-Column Hairline Grid (No bubbly rounded cards) */}
          <StaggerGroup className="mt-14 grid grid-cols-1 border-y border-[#EAE8E2] md:grid-cols-3 md:divide-x md:divide-[#EAE8E2]">
            {AUDIENCE_GATEWAYS.map((item, idx) => (
              <StaggerItem key={item.id}>
                <Link
                  to={item.to}
                  className="group flex h-full flex-col justify-between border-b border-[#EAE8E2] bg-white py-9 transition-colors hover:bg-[#FAF8F2] md:border-b-0 md:px-8 first:md:pl-0 last:md:pr-0"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-[1.45rem] italic text-[#C6A96B]">
                        {ROMAN[idx]}
                      </span>
                      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#666661]">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-[1.75rem] font-semibold text-[#263F35]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[0.9rem] leading-[1.72] text-[#666661]">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-8 inline-flex items-center gap-2 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-[#263F35] transition-colors group-hover:text-[#8A6F36]">
                    <span>{item.ctaLabel}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#C6A96B] transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Six Core Mandates Editorial Ledger */}
          <div className="mt-20">
            <p className="mb-4 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#8A6F36]">
              Complete Service Directory
            </p>
            <div className="divide-y divide-[#EAE8E2] border-y border-[#EAE8E2]">
              {CORE_SERVICES.map((service, idx) => (
                <Reveal key={service.num} delay={idx * 0.03} y={8}>
                  <Link
                    to={service.to}
                    className="group grid grid-cols-1 items-center gap-3 py-6 transition-colors hover:bg-[#FAF8F2] sm:grid-cols-12 sm:gap-6 sm:px-4"
                  >
                    <span className="tabular-nums font-display text-[1.1rem] font-semibold text-[#C6A96B] sm:col-span-1">
                      {service.num}
                    </span>
                    <div className="sm:col-span-4">
                      <h3 className="font-display text-[1.5rem] font-semibold text-[#263F35] transition-colors group-hover:text-[#8A6F36]">
                        {service.title}
                      </h3>
                    </div>
                    <p className="text-[0.9rem] leading-[1.68] text-[#666661] sm:col-span-6">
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

      {/* 4. EDITORIAL ABOUT SECTION — Warm Ivory Split with Bespoke Studio Photography */}
      <section className="border-b border-[#EAE8E2] bg-[#FAF8F2] py-20 lg:py-28">
        <Container>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-6">
              <div className="relative border border-[#EAE8E2] bg-white p-3 sm:p-4">
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#F1EEE6]">
                  <img
                    src="/editorial/mentorship-studio.jpg"
                    alt="Minimalist sunlit executive mentorship studio with warm ivory travertine table and brushed gold linear lighting"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6">
              <SectionHeader
                eyebrow="About MMCG"
                title="Built to Close the Campus-to-Corporate Execution Gap."
                description={`${BRAND.name} is an India-focused talent readiness, training, and placement organization uniting students, colleges, and corporates through calm precision and transparent execution.`}
              />

              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#EAE8E2] pt-7 sm:grid-cols-3">
                {[
                  ['Clarity', 'Honest expectations without inflated claims.'],
                  ['Accountability', 'Dedicated functional leads on every track.'],
                  ['Continuity', 'Structured multi-semester coordination.'],
                ].map(([title, copy]) => (
                  <div key={title}>
                    <h3 className="font-display text-[1.25rem] font-semibold text-[#263F35]">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-[0.84rem] leading-relaxed text-[#666661]">
                      {copy}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-9">
                <Button as={Link} to="/about" variant="secondary" size="md">
                  Read Our Story &amp; Values
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 5. PREMIUM TRAINING SECTION — Minimalist Track Ledger */}
      <section className="border-b border-[#EAE8E2] bg-white py-20 lg:py-28">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeader
                eyebrow="Training & Skill Development"
                title="Practical Readiness Before Day One."
                description="Select a program below to review its core modules, skills covered, and eligibility."
              />
              <Button as={Link} to="/training" variant="emerald" size="md">
                View All Training
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 border-t border-[#EAE8E2] lg:grid-cols-12">
            {/* Left Index Rail */}
            <div className="divide-y divide-[#EAE8E2] border-b border-[#EAE8E2] lg:col-span-5 lg:border-b-0 lg:border-r">
              {TRAINING_PROGRAMS.map((prog, idx) => {
                const selected = idx === activeProgramIdx;
                return (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => setActiveProgramIdx(idx)}
                    className={`relative flex w-full flex-col py-6 pr-6 text-left transition-colors ${
                      selected ? 'bg-[#FAF8F2] pl-5' : 'bg-white pl-1 hover:bg-[#FAF8F2]/60'
                    }`}
                  >
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[2px] bg-[#C6A96B]"
                      />
                    )}
                    <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#8A6F36]">
                      0{idx + 1} &middot; {prog.category}
                    </span>
                    <span className="mt-1.5 font-display text-[1.45rem] font-semibold leading-tight text-[#263F35]">
                      {prog.title}
                    </span>
                    <span className="mt-1 text-[0.78rem] text-[#666661]">{prog.format}</span>
                  </button>
                );
              })}
            </div>

            {/* Right Detail Sheet */}
            <motion.div
              key={activeProgram.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              className="bg-[#FAF8F2] p-8 sm:p-11 lg:col-span-7"
            >
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#8A6F36]">
                {activeProgram.category} &middot; {activeProgram.format}
              </p>
              <h3 className="mt-3 font-display text-[2rem] font-semibold leading-tight text-[#263F35]">
                {activeProgram.title}
              </h3>
              <p className="mt-4 text-[0.95rem] leading-[1.75] text-[#666661]">
                {activeProgram.summary}
              </p>

              <p className="mt-8 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#263F35]">
                Curriculum Modules
              </p>
              <ol className="mt-3 divide-y divide-[#EAE8E2] border-y border-[#EAE8E2]">
                {activeProgram.modules.map((mod, idx) => (
                  <li
                    key={mod}
                    className="flex items-baseline gap-4 py-3 text-[0.89rem] text-[#292B29]"
                  >
                    <span className="tabular-nums font-display text-[1rem] font-semibold text-[#C6A96B]">
                      0{idx + 1}
                    </span>
                    <span>{mod}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[0.78rem] font-medium text-[#263F35]">
                {activeProgram.skills.map((skill) => (
                  <span key={skill} className="inline-flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-[#C6A96B]" aria-hidden="true" />
                    {skill}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE8E2] pt-6">
                <p className="text-[0.8rem] text-[#666661]">
                  <strong className="text-[#263F35]">Eligibility:</strong> {activeProgram.eligibility}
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

      {/* 6. PREMIUM PLACEMENT SOLUTIONS — Horizontal Architectural Timeline */}
      <section className="border-b border-[#EAE8E2] bg-[#FAF8F2] py-20 lg:py-28">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeader
                eyebrow="Placement & Internships"
                title="A Disciplined Four-Stage Hiring Framework."
                description="Coordinating campus drives, candidate readiness, and employer feedback with quiet precision."
              />
              <Button as={Link} to="/placement" variant="secondary" size="md">
                Explore Placement Services
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <StaggerGroup className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PLACEMENT_PROCESS.map((item) => (
              <StaggerItem key={item.step}>
                <div className="border-t border-[#C6A96B] pt-6">
                  <span className="tabular-nums font-display text-[1.25rem] italic text-[#8A6F36]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 font-display text-[1.5rem] font-semibold text-[#263F35]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[0.88rem] leading-[1.7] text-[#666661]">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 7. PARTNERSHIPS DIPTYCH — Ivory & Deep Forest Contrast Panels */}
      <section className="border-b border-[#EAE8E2] bg-white py-20 lg:py-28">
        <Container>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* College Partnerships — Warm Ivory */}
            <Reveal>
              <div className="flex h-full flex-col justify-between border border-[#EAE8E2] bg-[#FAF8F2] p-8 sm:p-11">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#8A6F36]">
                    College Partnerships
                  </p>
                  <h2 className="mt-3 font-display text-[2.1rem] font-semibold leading-[1.12] text-[#263F35]">
                    For Educational Institutions &amp; Placement Cells
                  </h2>
                  <p className="mt-4 text-[0.94rem] leading-[1.72] text-[#666661]">
                    Partner with MMCG to strengthen student employability outcomes through
                    structured on-campus training and corporate drive coordination.
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-[#EAE8E2] pt-6">
                    {[
                      'Dedicated campus training schedules aligned to semester calendars',
                      'Coordinated corporate outreach for placement and internship drives',
                      'Transparent cohort readiness communication for institutional leadership',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-3 text-[0.89rem] text-[#292B29]">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[#8A6F36]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-9">
                  <Button as={Link} to="/enquire/college" variant="primary" size="md">
                    Initiate College Partnership
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </Reveal>

            {/* Corporate Partnerships — Deep Forest Green Luxury Contrast */}
            <Reveal delay={0.08}>
              <div className="flex h-full flex-col justify-between border border-[#263F35] bg-[#263F35] p-8 text-[#FAF8F2] sm:p-11">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#C6A96B]">
                    Corporate Partnerships
                  </p>
                  <h2 className="mt-3 font-display text-[2.1rem] font-semibold leading-[1.12] text-[#FAF8F2]">
                    For Companies &amp; Corporate HR Teams
                  </h2>
                  <p className="mt-4 text-[0.94rem] leading-[1.72] text-[#D6D3CB]">
                    Streamline early-career hiring with pre-trained, role-assessed candidates
                    sourced across our partner academic network.
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-white/15 pt-6">
                    {[
                      'Pre-screened talent aligned to your role and domain criteria',
                      'Structured internship-to-hire pipelines for reduced onboarding friction',
                      'Single-point coordination for campus drives and assessment logistics',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-3 text-[0.89rem] text-[#FAF8F2]">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[#C6A96B]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-9">
                  <Link
                    to="/enquire/corporate"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[3px] border border-[#C6A96B] bg-transparent px-6 py-2.5 text-[0.84rem] font-medium tracking-[0.02em] text-[#FAF8F2] transition-colors hover:bg-[#C6A96B] hover:text-[#263F35]"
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

      {/* 8. EDITORIAL STAKEHOLDER COMMITMENTS (Honest Perspectives — Zero Fabricated Reviews) */}
      <section className="border-b border-[#EAE8E2] bg-[#FAF8F2] py-20 lg:py-28">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Institutional Standards"
              title="Our Commitments to Every Stakeholder"
              description="Built on clarity rather than hype—each principle defines how we engage with learners, educators, and employers."
              align="center"
            />
          </Reveal>

          <StaggerGroup className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#EAE8E2]">
            {COMMITMENTS.map((item) => (
              <StaggerItem key={item.index} className="md:px-8 first:md:pl-0 last:md:pr-0">
                <span className="tabular-nums text-[0.7rem] font-semibold tracking-[0.14em] text-[#C6A96B]">
                  {item.index} &middot; {item.audience}
                </span>
                <blockquote className="mt-4 font-display text-[1.45rem] font-medium italic leading-[1.42] text-[#263F35]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <div className="mt-5 h-[1px] w-8 bg-[#C6A96B]" aria-hidden="true" />
                <p className="mt-3 text-[0.76rem] font-semibold uppercase tracking-[0.1em] text-[#666661]">
                  {item.principle}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 9. FOUR-TRACK EXECUTIVE GOVERNANCE */}
      <section className="border-b border-[#EAE8E2] bg-white py-20 lg:py-24">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <SectionHeader
                eyebrow="Leadership & Governance"
                title="Four-Track Accountability"
              />
              <Button as={Link} to="/team" variant="secondary" size="sm">
                Full Leadership Structure
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>

          <StaggerGroup className="mt-12 grid grid-cols-1 gap-8 border-t border-[#EAE8E2] pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_ROLES.map((leader) => (
              <StaggerItem key={leader.initials}>
                <div className="flex h-full flex-col">
                  <span className="inline-flex h-11 w-11 items-center justify-center border border-[#C6A96B] bg-[#FAF8F2] font-display text-[1.05rem] font-semibold text-[#263F35]">
                    {leader.initials}
                  </span>
                  <h3 className="mt-5 font-display text-[1.4rem] font-semibold text-[#263F35]">
                    {leader.role}
                  </h3>
                  <p className="mt-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#8A6F36]">
                    {leader.focus}
                  </p>
                  <p className="mt-3 text-[0.85rem] leading-[1.68] text-[#666661]">
                    {leader.summary}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* 10. MINIMALIST CONVERSION BAND — Deep Forest Green + Champagne Gold */}
      <section className="bg-white py-16 lg:py-24">
        <Container>
          <Reveal>
            <div className="border border-[#263F35] border-t-2 border-t-[#C6A96B] bg-[#263F35] p-8 sm:p-12 lg:p-14">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <p className="inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#C6A96B]">
                    <span className="h-[1px] w-7 bg-[#C6A96B]" aria-hidden="true" />
                    Connect With Us
                  </p>
                  <h2 className="mt-3 font-display text-[2.2rem] font-semibold leading-[1.1] text-[#FAF8F2] sm:text-[2.7rem]">
                    Begin a Conversation with MMCG India Solution.
                  </h2>
                  <p className="mt-4 max-w-lg text-[0.94rem] leading-[1.72] text-[#D6D3CB]">
                    Select the enquiry track matching your career or institutional objective. Every
                    request receives a unique reference number and routes directly to our team.
                  </p>
                </div>

                <div className="divide-y divide-white/15 border-y border-white/15 lg:col-span-6">
                  {[
                    {
                      num: '01',
                      label: 'Student Training & Placement Enquiry',
                      to: '/enquire/student',
                    },
                    {
                      num: '02',
                      label: 'College Partnership Enquiry',
                      to: '/enquire/college',
                    },
                    {
                      num: '03',
                      label: 'Corporate Hiring & Connect Enquiry',
                      to: '/enquire/corporate',
                    },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group flex min-h-[60px] items-center justify-between gap-4 py-4 text-[0.94rem] font-medium text-[#FAF8F2] transition-colors hover:text-[#DFCAA0]"
                    >
                      <span className="flex items-center gap-4">
                        <span className="tabular-nums font-display text-[1rem] text-[#C6A96B]">
                          {item.num}
                        </span>
                        {item.label}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[#C6A96B] transition-transform duration-200 group-hover:translate-x-1"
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
