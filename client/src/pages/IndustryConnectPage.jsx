import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Building2, Briefcase } from 'lucide-react';
import { INDUSTRY_WORKFLOW } from '../data/siteData';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Reveal, StaggerGroup, StaggerItem } from '../components/ui/MotionPrimitives';

const TRACK_DETAILS = {
  college: {
    badge: 'College Collaborations',
    tone: 'emerald',
    title: 'Partnering With Institutions & Placement Cells',
    summary:
      'We integrate smoothly into academic schedules to elevate student readiness, expand industry exposure, and organize structured placement drives.',
    points: [
      'Semester-aligned training and readiness calendars',
      'Mock assessment drives and interview feedback loops',
      'Employer outreach & campus drive coordination',
      'Single-point communication for Training & Placement Officers',
    ],
    ctaLabel: 'Start College Partnership Enquiry',
    to: '/enquire/college',
  },
  corporate: {
    badge: 'Corporate Partnerships',
    tone: 'pink',
    title: 'Structured Early-Career Hiring for HR Teams',
    summary:
      'Collaborate with MMCG to define role expectations, calibrate candidate assessments, and run dependable campus and internship-to-hire pipelines.',
    points: [
      'Role-calibrated screening aligned to job specifications',
      'Pre-trained graduate and internship cohorts',
      'Coordinated interview logistics and candidate communications',
      'Long-term talent feedback back to partner colleges',
    ],
    ctaLabel: 'Start Corporate Hiring Enquiry',
    to: '/enquire/corporate',
  },
};

export function IndustryConnectPage() {
  const [activeTab, setActiveTab] = useState('college');
  const active = TRACK_DETAILS[activeTab];

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="border-b border-[#E8EDF2] bg-[#F7FAFC]/70 py-16 lg:py-22">
        <Container>
          <div className="max-w-3xl">
            <Badge tone="pink">Industry Connect</Badge>
            <h1 className="text-page-title mt-4 font-bold text-[#123B45]">
              Aligning Academic Preparation With Corporate Hiring Reality.
            </h1>
            <p className="mt-5 text-[1.02rem] leading-[1.68] text-[#718096]">
              Industry Connect is our structured collaboration channel uniting college placement
              cells, faculty leadership, and corporate HR teams around shared readiness standards.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button as={Link} to="/enquire/college" variant="emerald" size="lg">
                College Partnership
              </Button>
              <Button as={Link} to="/enquire/corporate" variant="secondary" size="lg">
                Corporate Enquiry
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* Interactive Collaboration Switcher */}
      <section className="border-b border-[#E8EDF2] py-20">
        <Container>
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeader
                eyebrow="Partnership Tracks"
                title="Tailored Frameworks for Colleges & Corporates"
                description="Switch between institutional and enterprise partnership models to see how MMCG structures collaboration."
              />
              <div className="mt-6 flex flex-wrap gap-2.5" role="tablist" aria-label="Partnership tracks">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'college'}
                  onClick={() => setActiveTab('college')}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border px-4 py-2 text-[0.875rem] font-semibold transition-colors ${
                    activeTab === 'college'
                      ? 'border-[#123B45] bg-[#123B45] text-white'
                      : 'border-[#E8EDF2] bg-white text-[#293638] hover:bg-[#F7FAFC]'
                  }`}
                >
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  College Partnerships
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'corporate'}
                  onClick={() => setActiveTab('corporate')}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border px-4 py-2 text-[0.875rem] font-semibold transition-colors ${
                    activeTab === 'corporate'
                      ? 'border-[#123B45] bg-[#123B45] text-white'
                      : 'border-[#E8EDF2] bg-white text-[#293638] hover:bg-[#F7FAFC]'
                  }`}
                >
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  Corporate Partnerships
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[18px] border border-[#E8EDF2] bg-[#F7FAFC]/65 p-7 sm:p-9">
                <Badge tone={active.tone}>{active.badge}</Badge>
                <h3 className="mt-4 text-[1.45rem] font-semibold text-[#123B45]">{active.title}</h3>
                <p className="mt-3 text-[0.94rem] leading-relaxed text-[#718096]">
                  {active.summary}
                </p>
                <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {active.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 rounded-xl border border-[#E8EDF2] bg-white p-3.5 text-[0.87rem] text-[#293638]"
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          activeTab === 'college' ? 'text-[#19A987]' : 'text-[#db2777]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-7">
                  <Button as={Link} to={active.to} variant="primary" size="md">
                    {active.ctaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 4-Stage Operating Bridge */}
      <section className="bg-[#F7FAFC]/60 py-20">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Operating Model"
              title="Four-Stage Industry Connect Flow"
              align="center"
            />
          </Reveal>
          <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {INDUSTRY_WORKFLOW.map((item) => (
              <StaggerItem key={item.stage}>
                <div className="h-full rounded-[14px] border border-[#E8EDF2] bg-white p-6">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[#0F766E]">
                    {item.stage}
                  </p>
                  <h3 className="mt-2.5 text-[1.05rem] font-semibold text-[#123B45]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[0.87rem] leading-relaxed text-[#718096]">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>
    </div>
  );
}
