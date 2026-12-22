import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { BRAND, CORE_VALUES, LEADERSHIP_ROLES } from '../data/siteData';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export function AboutPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/60 py-16 lg:py-20">
        <Container>
          <Badge tone="gold">About MMCG</Badge>
          <h1 className="text-page-title mt-4 max-w-[20ch] font-bold text-[#183B35]">
            A Focused Placement &amp; Recruitment Firm.
          </h1>
          <p className="mt-5 max-w-[65ch] text-[1.02rem] leading-relaxed text-[#5D645F]">
            {BRAND.name} exists for one clear mission: connecting capable candidates with verified
            employers. We do not sell courses, training subscriptions, or certificates. Our revenue
            comes exclusively from employer-paid recruitment services under explicit written
            agreements.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button as={Link} to="/find-jobs" variant="primary">
              Explore Open Jobs
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button as={Link} to="/for-employers" variant="secondary">
              Partner as an Employer
            </Button>
          </div>
        </Container>
      </section>

      <section className="border-b border-[#E5E1D8] py-16 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-[18px] border border-[#E5E1D8] bg-white p-8">
              <p className="text-[0.72rem] font-bold uppercase tracking-[0.1em] text-[#7C6330]">Our Vision</p>
              <h2 className="mt-2 text-[1.35rem] font-semibold text-[#183B35]">
                Trustworthy Hiring Without Friction or Hidden Fees
              </h2>
              <p className="mt-3 text-[0.94rem] leading-relaxed text-[#5D645F]">
                To build a respected recruitment practice where employers receive thoroughly
                evaluated candidates and job seekers experience complete dignity, transparency, and
                zero fees.
              </p>
            </div>
            <div className="rounded-[18px] border border-[#E5E1D8] bg-[#F7F5EF]/60 p-8">
              <p className="text-[0.72rem] font-bold uppercase tracking-[0.1em] text-[#7C6330]">Our Mission</p>
              <h2 className="mt-2 text-[1.35rem] font-semibold text-[#183B35]">
                Disciplined Execution From Mandate to Verified Joining
              </h2>
              <p className="mt-3 text-[0.94rem] leading-relaxed text-[#5D645F]">
                Operate every recruitment lifecycle on one audited system — capturing clear job
                mandates, screening thoughtfully, coordinating interviews reliably, and verifying
                every successful joining before invoicing.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/45 py-16 lg:py-20">
        <Container>
          <SectionHeader eyebrow="Core Values" title="Principles Guiding Every Hire" />
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_VALUES.map((v) => (
              <div key={v.title} className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
                <CheckCircle2 className="h-5 w-5 text-[#C6A96B]" />
                <h3 className="mt-4 text-[1.04rem] font-semibold text-[#183B35]">{v.title}</h3>
                <p className="mt-2 text-[0.86rem] leading-relaxed text-[#5D645F]">{v.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 lg:py-20">
        <Container>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <SectionHeader
              eyebrow="Leadership"
              title="Four Independent Founders — Equal Super Admin Authority"
              description="Every founder shares identical access to mandates, candidates, placements, agreements, invoices, and reports with individual activity audit logs."
            />
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C6E2DA] bg-[#E6F4F0] px-3.5 py-1.5 text-[0.76rem] font-semibold text-[#183B35]">
              <ShieldCheck className="h-4 w-4" />
              Zero Hierarchy Model
            </span>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_ROLES.map((f) => (
              <div key={f.initials} className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl text-[0.9rem] font-bold ${
                    f.tone === 'forest'
                      ? 'bg-[#183B35] text-[#C6A96B]'
                      : 'border border-[#E4D3AA] bg-[#F6F0E2] text-[#7C6330]'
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
    </div>
  );
}
export default AboutPage;
