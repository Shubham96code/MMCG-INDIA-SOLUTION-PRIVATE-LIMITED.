import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { LEADERSHIP_ROLES } from '../data/siteData';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Reveal, StaggerGroup, StaggerItem } from '../components/ui/MotionPrimitives';

const MONOGRAM_STYLES = {
  emerald: 'bg-[#E6F4F0] text-[#183B35] border-[#C6E2DA]',
  gold: 'bg-[#F6F0E2] text-[#7C6330] border-[#E4D3AA]',
};

export function TeamPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/70 py-16 lg:py-22">
        <Container>
          <div className="max-w-3xl">
            <Badge tone="gold">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Equal Four-Founder Governance
            </Badge>
            <h1 className="text-page-title mt-4 font-bold text-[#183B35]">
              Four Co-Founders. Equal Super Admin Governance.
            </h1>
            <p className="mt-5 text-[1.02rem] leading-[1.68] text-[#5D645F]">
              MMCG India Solution Private Limited is governed jointly by four co-founders. Every
              founder holds an independent account with identical Super Admin permissions across
              business operations, partnerships, training, placements, revenue, and audit logs.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-b border-[#E5E1D8] py-20">
        <Container>
          <StaggerGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {LEADERSHIP_ROLES.map((leader) => (
              <StaggerItem key={leader.initials}>
                <article className="flex h-full flex-col rounded-[16px] border border-[#E5E1D8] bg-white p-7 shadow-[0_1px_2px_rgba(24,59,53,0.03)] sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span
                        className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-[12px] border text-[1rem] font-bold ${
                          MONOGRAM_STYLES[leader.tone] || MONOGRAM_STYLES.emerald
                        }`}
                      >
                        {leader.initials}
                      </span>
                      <div>
                        <h2 className="text-[1.25rem] font-semibold text-[#183B35]">
                          {leader.name}
                        </h2>
                        <p className="mt-0.5 text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-[#7C6330]">
                          {leader.role}
                        </p>
                      </div>
                    </div>
                    <Badge tone={leader.tone}>SUPER_ADMIN</Badge>
                  </div>
                  <p className="mt-5 text-[0.93rem] leading-relaxed text-[#5D645F]">
                    {leader.summary}
                  </p>
                  <div className="mt-6 border-t border-[#E5E1D8] pt-5">
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#183B35]">
                      Equal Governance Authority
                    </p>
                    <ul className="mt-3 space-y-2">
                      {leader.responsibilities.map((resp) => (
                        <li key={resp} className="flex items-start gap-2.5 text-[0.87rem] text-[#252925]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A96B]" aria-hidden="true" />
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
            <div className="mt-10 rounded-[16px] border border-[#E5E1D8] bg-[#F7F5EF] p-7 text-center sm:p-9">
              <SectionHeader
                eyebrow="No Hierarchy"
                title="Every New Enquiry Notifies All Four Co-Founders"
                description="All four founder accounts share full, equal operational visibility with individual activity logs attributing every status change, deal update, and financial entry."
                align="center"
              />
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button as={Link} to="/enquire" variant="primary" size="md">
                  Connect With Leadership
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button as={Link} to="/admin/login" variant="secondary" size="md">
                  Founder Super Admin CRM
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
