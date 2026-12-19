import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { BRAND } from '../data/siteData';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export function AdminPortalNoticePage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#F7FAFC] px-5 py-16">
      <div className="w-full max-w-md rounded-[18px] border border-[#E8EDF2] bg-white p-8 shadow-[0_1px_2px_rgba(18,59,69,0.04),0_12px_32px_rgba(18,59,69,0.05)] text-center">
        <Link to="/" className="inline-flex justify-center" aria-label="Return to MMCG Home">
          <img
            src={BRAND.logoHorizontal}
            alt="MMCG India Solution Private Limited"
            width="1497"
            height="331"
            className="h-9 w-auto object-contain aspect-[1497/331]"
          />
        </Link>

        <div className="mx-auto mt-6 flex h-12 w-12 items-center justify-center rounded-xl border border-[#d6e6ff] bg-[#EAF3FF] text-[#123B45]">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>

        <Badge tone="neutral" className="mt-4">
          Private Founder CRM
        </Badge>
        <h1 className="mt-3 text-[1.45rem] font-semibold text-[#123B45]">
          Admin Portal Scheduled for Phases 6–8
        </h1>
        <p className="mt-2.5 text-[0.9rem] leading-relaxed text-[#718096]">
          No public administrator registration is allowed. Authentication, JWT role-based access
          for all four founder accounts, and the Light-Theme Executive Bento CRM will be wired
          once you approve this public website phase.
        </p>

        <div className="mt-7">
          <Button as={Link} to="/" variant="primary" className="w-full">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return to Public Website
          </Button>
        </div>
      </div>
    </div>
  );
}
