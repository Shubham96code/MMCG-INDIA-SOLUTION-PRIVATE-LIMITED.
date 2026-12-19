import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Target, Compass } from 'lucide-react';
import {
  BRAND,
  ABOUT_VALUES,
  ABOUT_OBJECTIVES,
  LEADERSHIP_ROLES,
} from '../data/siteData';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Reveal, StaggerGroup, StaggerItem } from '../components/ui/MotionPrimitives';

export function AboutPage() {
  return (
    <div className="bg-white">
      {/* Page Hero */}
      <section className="border-b border-[#E8EDF2] bg-[#F7FAFC]/70 py-16 lg:py-22">
        <Container>
          <div className="max-w-3xl">
            <Badge tone="emerald">About Us</Badge>
            <h1 className="text-page-title mt-4 font-bold text-[#123B45]">
              Building Dependable Pathways Between Academia and Industry.
            </h1>
            <p className="mt-5 text-[1.03rem] leading-[1.7] text-[#718096]">
              {BRAND.name} operates as a focused partner for students, colleges, and corporate HR
              teams—delivering structured skill training, placement coordination, and industry
              connect without hype or inflated claims.
            </p>
          </div>
        </Container>
      </section>

      {/* Vision & Mission */}
      <section className="border-b border-[#E8EDF2] bg-white py-20">
        <Container>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-[16px] border border-[#d6e6ff] bg-[#EAF3FF]/45 p-8">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#123B45] border border-[#d6e6ff]">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-[1.45rem] font-semibold text-[#123B45]">Our Vision</h2>
                <p className="mt-3 text-[0.95rem] leading-[1.7] text-[#293638]">
                  To be recognized by educational institutions and enterprise employers as a
                  transparent, dependable organization that transforms campus potential into
                  workplace-ready talent.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="h-full rounded-[16px] border border-[#c8eee2] bg-[#E6F7F2]/45 p-8">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#0F766E] border border-[#c8eee2]">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-[1.45rem] font-semibold text-[#123B45]">Our Mission</h2>
                <p className="mt-3 text-[0.95rem] leading-[1.7] text-[#293638]">
                  To equip students with practical, role-aligned capabilities while giving partner
                  colleges and corporate HR teams a disciplined, single-window coordination
                  framework for training, internships, and placements.
                </p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Core Values */}
      <section className="border-b border-[#E8EDF2] bg-[#F7FAFC]/60 py-20">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Core Values"
              title="Principles That Guide Every Engagement"
            />
          </Reveal>
          <StaggerGroup className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_VALUES.map((val, idx) => (
              <StaggerItem key={val.title}>
                <div className="h-full rounded-[14px] border border-[#E8EDF2] bg-white p-6">
                  <span className="tabular-nums text-[0.72rem] font-semibold text-[#19A987]">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-3 text-[1.05rem] font-semibold text-[#123B45]">{val.title}</h3>
                  <p className="mt-2 text-[0.88rem] leading-relaxed text-[#718096]">
                    {val.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* Company Objectives */}
      <section className="border-b border-[#E8EDF2] bg-white py-20">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <SectionHeader
                eyebrow="Company Objectives"
                title="Focused on Practical, Accountable Delivery"
                description="Every objective is backed by dedicated ownership across our four operational tracks."
              />
            </Reveal>
            <Reveal delay={0.08} className="lg:col-span-7">
              <ul className="divide-y divide-[#E8EDF2] border-y border-[#E8EDF2]">
                {ABOUT_OBJECTIVES.map((obj) => (
                  <li key={obj} className="flex items-start gap-3 py-4 text-[0.94rem] text-[#293638]">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#19A987]" aria-hidden="true" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Leadership Snapshot */}
      <section className="bg-[#F7FAFC]/50 py-20">
        <Container>
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <SectionHeader eyebrow="Leadership" title="Four-Track Governance Team" />
              <Button as={Link} to="/team" variant="secondary" size="sm">
                View Team Page
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_ROLES.map((leader) => (
              <div
                key={leader.initials}
                className="rounded-[14px] border border-[#E8EDF2] bg-white p-5"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8EDF2] bg-[#F7FAFC] text-sm font-bold text-[#123B45]">
                  {leader.initials}
                </span>
                <h3 className="mt-3 text-[1rem] font-semibold text-[#123B45]">{leader.role}</h3>
                <p className="mt-1 text-[0.82rem] text-[#718096]">{leader.focus}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
