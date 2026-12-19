import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { LEADERSHIP_ROLES } from '../data/siteData';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Reveal, StaggerGroup, StaggerItem } from '../components/ui/MotionPrimitives';

const MONOGRAM_STYLES = {
  blue: 'bg-[#EAF3FF] text-[#123B45] border-[#d6e6ff]',
  emerald: 'bg-[#E6F7F2] text-[#0F766E] border-[#c8eee2]',
  pink: 'bg-[#FCE7F3] text-[#9D174D] border-[#f9d0e6]',
  neutral: 'bg-[#F7FAFC] text-[#123B45] border-[#E8EDF2]',
};

export function TeamPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#E8EDF2] bg-[#F7FAFC]/70 py-16 lg:py-22">
        <Container>
          <div className="max-w-3xl">
            <Badge tone="neutral">Our Team</Badge>
            <h1 className="text-page-title mt-4 font-bold text-[#123B45]">
              Four-Track Leadership &amp; Governance Structure.
            </h1>
            <p className="mt-5 text-[1.02rem] leading-[1.68] text-[#718096]">
              MMCG India Solution Private Limited is structured around four dedicated founder
              functions so every student enquiry, training cohort, placement drive, and partner
              commitment has clear ownership.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-b border-[#E8EDF2] py-20">
        <Container>
          <StaggerGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {LEADERSHIP_ROLES.map((leader) => (
              <StaggerItem key={leader.initials}>
                <article className="flex h-full flex-col rounded-[16px] border border-[#E8EDF2] bg-white p-7 shadow-[0_1px_2px_rgba(18,59,69,0.03)] sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span
                        className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-[12px] border text-[1rem] font-bold ${
                          MONOGRAM_STYLES[leader.tone]
                        }`}
                      >
                        {leader.initials}
                      </span>
                      <div>
                        <h2 className="text-[1.25rem] font-semibold text-[#123B45]">
                          {leader.role}
                        </h2>
                        <p className="mt-0.5 text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-[#0F766E]">
                          {leader.focus}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="mt-5 text-[0.93rem] leading-relaxed text-[#718096]">
                    {leader.summary}
                  </p>
                  <div className="mt-6 border-t border-[#E8EDF2] pt-5">
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#123B45]">
                      Key Responsibilities
                    </p>
                    <ul className="mt-3 space-y-2">
                      {leader.responsibilities.map((resp) => (
                        <li key={resp} className="flex items-start gap-2.5 text-[0.87rem] text-[#293638]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#19A987]" aria-hidden="true" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <Reveal>
            <div className="mt-10 rounded-[16px] border border-[#E8EDF2] bg-[#F7FAFC] p-7 text-center sm:p-9">
              <SectionHeader
                eyebrow="Direct Notification Flow"
                title="Every New Enquiry Notifies All Four Founders"
                description="Our operational workflow ensures complete leadership visibility while assigning clear execution ownership to the responsible manager."
                align="center"
              />
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button as={Link} to="/enquire" variant="primary" size="md">
                  Connect With Leadership
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button as={Link} to="/admin/login" variant="secondary" size="md">
                  Founder CRM Portal
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
